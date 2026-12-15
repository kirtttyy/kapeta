/** Live Map — port of app/(customer)/search/page.tsx */
;(function () {
  async function start() {
    await loadVendors(['leaflet'])
    let map,
      markers = [],
      area = 'all',
      query = ''
    let youMarker = null
    let routeLayer = null
    let routeShopId = ''
    let routeSeq = 0
    const $ = (id) => document.getElementById(id)
    const markerFor = {}

    function paintAreaChips() {
      const areas = ['all', ...new Set(KapeTa.sortedShops().map((s) => s.area))]
      if (!areas.includes(area)) area = 'all'
      $('areaChips').innerHTML = areas
        .map(
          (a) =>
            `<button type="button" class="chip ${a === area ? 'active' : ''}" data-area="${Cx.esc(a)}">${a === 'all' ? 'Nearby' : Cx.esc(a)}</button>`
        )
        .join('')

      document.querySelectorAll('#areaChips .chip').forEach((c) => {
        c.onclick = () => {
          area = c.dataset.area
          document.querySelectorAll('#areaChips .chip').forEach((x) => x.classList.toggle('active', x === c))
          refresh()
        }
      })
    }

    async function boot() {
      await KapeTa.load()
      Cx.mountNav('search')
      paintAreaChips()

      $('query').addEventListener('input', (e) => {
        query = e.target.value
        refresh()
      })

      map = L.map('map', { zoomControl: false }).setView([Cx.homePoint.lat, Cx.homePoint.lng], 14)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 18,
      }).addTo(map)
      L.control.zoom({ position: 'topright' }).addTo(map)

      $('list').addEventListener('kapeta:closed-shop', (ev) => showClosed(ev.detail?.shop))
      $('routeCard').addEventListener('kapeta:closed-shop', (ev) => showClosed(ev.detail?.shop))
      window.addEventListener('kapeta:sync', (ev) => {
        const keys = ev.detail?.keys || []
        if (keys.includes('kapeta-store-patch') || keys.includes('kapeta-reviews') || keys.includes('kapeta-shop-stats')) {
          paintAreaChips()
          refresh()
        }
      })
      refresh()
      ;[100, 300, 600].forEach((ms) => setTimeout(() => map.invalidateSize(), ms))
      window.addEventListener('resize', () => map.invalidateSize())

      const wanted = new URLSearchParams(location.search).get('route')
      if (wanted && KapeTa.shop(wanted)) {
        showRoute(wanted)
      } else {
        // Center on the customer only when they already allowed location (no surprise popup)
        Cx.locate({ ask: false }).then((you) => {
          if (!you.real) return
          placeYou(you)
          map.setView([you.lat, you.lng], 15)
        })
      }
    }

    function placeYou(you) {
      if (youMarker) map.removeLayer(youMarker)
      youMarker = L.circleMarker([you.lat, you.lng], {
        radius: 8,
        color: '#ffffff',
        fillColor: '#dc9c5c',
        fillOpacity: 1,
        weight: 3,
      })
        .addTo(map)
        .bindPopup(you.real ? 'You are here' : 'Start (demo location)')
    }

    async function showRoute(shopId) {
      const shop = KapeTa.shop(shopId)
      if (!shop || !Number.isFinite(shop.lat)) return
      const seq = ++routeSeq
      routeShopId = shopId
      history.replaceState(null, '', `/search?route=${encodeURIComponent(shopId)}`)

      const card = $('routeCard')
      card.hidden = false
      card.innerHTML = `
          <div class="k-route-head">
            <p class="k-label">Route</p>
            <button type="button" class="k-icon-btn k-route-close" id="routeClose" aria-label="Clear route">${Cx.i('close')}</button>
          </div>
          <strong class="k-route-name k-cartshop">${KapeTa.shopLogoHtml(shop, 'sm')}<span>${Cx.esc(shop.name)}</span></strong>
          <span class="k-route-sub">${Cx.esc(shop.address)}</span>
          <div class="k-route-facts is-loading"><span class="k-skel-line"></span></div>`
      $('routeClose').onclick = clearRoute
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' })

      const you = await Cx.locate({ ask: true })
      if (seq !== routeSeq) return
      placeYou(you)
      const r = await Cx.route(you, shop)
      if (seq !== routeSeq) return

      if (routeLayer) map.removeLayer(routeLayer)
      routeLayer = L.layerGroup([
        L.polyline(r.points, { color: '#ffffff', weight: 8, opacity: 0.85, lineCap: 'round', lineJoin: 'round' }),
        L.polyline(r.points, {
          color: '#dc9c5c',
          weight: 4,
          opacity: 1,
          lineCap: 'round',
          lineJoin: 'round',
          dashArray: r.road ? null : '6 10',
        }),
      ]).addTo(map)
      map.fitBounds(L.latLngBounds(r.points), { padding: [48, 48], maxZoom: 16 })
      markerFor[shop.id]?.openPopup()

      const q = Cx.queue(shop)
      card.querySelector('.k-route-facts').outerHTML = `
          <div class="k-route-facts">
            <span>${Cx.i('route')}<b>${r.km < 10 ? r.km.toFixed(1) : Math.round(r.km)} km</b></span>
            <span>${Cx.i('clock')}<b>~${r.driveMin} min</b> drive</span>
            <span>${Cx.i('users')}<b>~${r.walkMin} min</b> walk</span>
          </div>
          <p class="k-fine">${
            r.road ? 'Road route' : 'Straight-line estimate (router offline)'
          } from ${you.real ? 'your location' : 'the demo start point (allow location for a real route)'}. ${
            shop.open ? `${q.label} · ${Cx.hoursLine(shop)}.` : `Closed now · ${Cx.hoursLine(shop)}.`
          }</p>
          <div class="k-route-actions">
            ${
              shop.open
                ? `<button type="button" class="btn btn-primary" data-open-shop="${shop.id}">Order ahead${Cx.i('arrow')}</button>`
                : `<button type="button" class="btn btn-ghost" data-shop-card="${shop.id}">See café</button>`
            }
            <a class="k-text-link" href="https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}" target="_blank" rel="noopener">Turn-by-turn</a>
          </div>`
      Cx.bindShopCards(card)
    }

    function clearRoute() {
      routeSeq++
      routeShopId = ''
      if (routeLayer) map.removeLayer(routeLayer)
      routeLayer = null
      const card = $('routeCard')
      card.hidden = true
      card.innerHTML = ''
      history.replaceState(null, '', '/search')
      refresh()
    }

    function refresh() {
      const shops = KapeTa.sortedShops({ query, area })
      const filtered = query.trim() || area !== 'all'
      $('suggestLabel').textContent = filtered
        ? `${shops.length} ${shops.length === 1 ? 'café' : 'cafés'} found`
        : `Near ${KapeTa.data.userArea}`

      markers.forEach((m) => map.removeLayer(m))
      markers = []
      const bounds = []

      shops.forEach((s) => {
        const marker = L.circleMarker([s.lat, s.lng], {
          radius: 10,
          color: '#ffffff',
          fillColor: s.open ? '#2f8f58' : '#8a7b6e',
          fillOpacity: 1,
          weight: 3,
        }).addTo(map)
        marker.bindPopup(
          `<span class="k-cartshop">${KapeTa.shopLogoHtml(s, 'sm')}<strong>${Cx.esc(s.name)}</strong></span><br>${
            s.open ? Cx.queue(s).label : 'Closed'
          } · ${s.distanceKm} km<br><button type="button" class="k-popup-route" data-popup-route="${s.id}">Route here</button>`
        )
        marker.on('popupopen', (e) => {
          const btn = e.popup.getElement()?.querySelector('[data-popup-route]')
          if (btn) btn.onclick = () => showRoute(btn.dataset.popupRoute)
        })
        marker.on('click', () => marker.openPopup())
        markers.push(marker)
        markerFor[s.id] = marker
        bounds.push([s.lat, s.lng])
      })

      if (bounds.length && !routeShopId) map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 })
      setTimeout(() => map.invalidateSize(), 50)

      const list = $('list')
      if (!shops.length) {
        list.innerHTML = Cx.emptyState({
          icon: 'search',
          title: 'No cafés found',
          text: 'Try another area or clear your search.',
          cta: '',
          suggest: false,
        })
        return
      }

      list.innerHTML = shops.map((s) => Cx.shopRow(s, { route: true })).join('')
      Cx.bindShopCards(list)
      list.querySelectorAll('[data-route-shop]').forEach((btn) => {
        btn.onclick = (e) => {
          e.preventDefault()
          e.stopPropagation()
          showRoute(btn.dataset.routeShop)
        }
      })
    }

    function showClosed(shop) {
      if (!shop) return
      $('closedText').innerHTML = Cx.closedSuggest(shop)
      Cx.bindShopCards($('closedDialog'))
      $('backdrop').classList.add('show')
      $('closedDialog').classList.add('show')
    }

    function hideDialog() {
      $('backdrop').classList.remove('show')
      $('closedDialog').classList.remove('show')
    }
    $('backdrop').onclick = hideDialog
    $('closeDialogBtn').onclick = hideDialog
    document.addEventListener('keydown', (e) => e.key === 'Escape' && hideDialog())

    boot()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
