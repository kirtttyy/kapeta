/** Discover page — port of app/(customer)/home/page.tsx */
(function () {
  let filter = 'top'
  const $ = (id) => document.getElementById(id)

  function suggestRow(p) {
    const resolve = window.resolvePick || (window.Ask && window.Ask.resolvePick)
    if (!resolve) return ''
    const r = resolve(p)
    if (!r) return ''
    const { shop, product, price } = r
    return `<a class="k-row" href="/shop?id=${encodeURIComponent(shop.id)}&item=${encodeURIComponent(product.id)}"><img src="${Cx.esc(product.image)}" alt="" loading="lazy" /><span class="k-row-main"><strong>${Cx.esc(product.name)}</strong><span class="k-row-sub"><span class="k-row-price">${KapeTa.peso(price)}</span> · ${Cx.esc(shop.name)}</span></span></a>`
  }

  function paintGreeting() {
    const me = Cx.me()
    $('greeting').textContent = Cx.greeting()
    $('greetAva').innerHTML = me ? Cx.avatarHtml(me, 'is-md') : ''
  }

  function paintWeather(w) {
    const el = $('wxCard')
    if (!el || !w) return
    const feels = Number.isFinite(w.feels) ? w.feels : w.temp
    const cond = w.day ? w.label : `${w.label} Night`
    const place = w.place === 'Mati City' ? 'Mati · PH' : 'Near you · PH'
    const when = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
      .format(new Date())
      .replace(/(\d+), /, '$1 ')
    el.innerHTML = `
      <div class="k-wx-row">
        <span class="k-wx-icon">${Cx.i(w.icon)}</span>
        <div class="k-wx-top">
          <strong>${w.temp}°C</strong>
          <span class="k-wx-cond">${Cx.esc(cond)}</span>
          <span class="k-wx-feels">Feels ${feels}°</span>
        </div>
      </div>
      <p class="k-wx-hint">${Cx.esc(Cx.weatherHint(w))}</p>
      <div class="k-wx-chips">
        <span class="k-wx-chip">${Cx.i('pin')}${Cx.esc(place)}</span>
        <span class="k-wx-chip">${Cx.i('drop')}${w.humidity}%</span>
        <span class="k-wx-chip">${Cx.i('wind')}${w.wind ?? 0} km/h</span>
        <span class="k-wx-chip">${Cx.i('clock')}${Cx.esc(when)} PHT</span>
      </div>`
    el.hidden = false
  }

  function paintStats() {
    const el = $('heroStats')
    if (!el) return
    const shops = KapeTa.sortedShops()
    const openShops = shops.filter((s) => s.open)
    const preps = openShops.map((s) => KapeTa.shopPrepMin(s)).filter(Number.isFinite)
    const avg = preps.length ? Math.round(preps.reduce((a, b) => a + b, 0) / preps.length) : null
    const items = [
      [shops.length, 'Partner cafés', ''],
      [avg, 'Avg prep', ' min'],
    ]
    el.innerHTML = items
      .map(
        ([v, l, unit]) =>
          `<div class="k-hs-item"><strong data-to="${v == null ? '' : v}" data-unit="${unit}">${v == null ? '—' : `0${unit}`}</strong><span>${l}</span></div>`
      )
      .join('')

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.querySelectorAll('strong[data-to]').forEach((node, idx) => {
      const to = Number(node.dataset.to)
      const unit = node.dataset.unit
      if (!Number.isFinite(to) || node.dataset.to === '') return
      if (reduce || to === 0) {
        node.textContent = `${to}${unit}`
        return
      }
      const dur = 900
      const delay = idx * 120
      const start = performance.now() + delay
      const tick = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / dur))
        const eased = 1 - Math.pow(1 - t, 3)
        node.textContent = `${Math.round(to * eased)}${unit}`
        if (t < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
  }

  function render() {
    const tabs = [
      ['top', 'Top picks'],
      ['open', 'Open now'],
      ['all', 'All cafés'],
    ]
    $('chips').innerHTML = tabs
      .map(([id, label]) => `<button type="button" class="chip ${filter === id ? 'active' : ''}" data-f="${id}" aria-pressed="${filter === id}">${label}</button>`)
      .join('')
    document.querySelectorAll('#chips .chip').forEach((c) => {
      c.onclick = () => {
        filter = c.dataset.f
        render()
      }
    })

    const all = KapeTa.sortedShops()
    const openCount = all.filter((s) => s.open).length
    let shops = filter === 'open' ? all.filter((s) => s.open) : all
    if (filter === 'top') shops = shops.slice(0, 6)

    $('listTitle').textContent = filter === 'open' ? 'Open now' : filter === 'all' ? 'All cafés' : 'Cafés near you'
    $('listSub').textContent = all.length
      ? `${openCount} of ${all.length} open now · ${KapeTa.data.userArea || 'Mati City'}`
      : ''

    const list = $('list')
    if (!shops.length) {
      list.innerHTML = Cx.emptyState({
        icon: 'cup',
        title: filter === 'open' ? 'No cafés open right now' : 'No cafés yet',
        text: filter === 'open' ? 'Check All cafés to see when each one opens.' : 'Partner cafés will show up here.',
        cta: '',
        suggest: false,
      })
      return
    }
    list.innerHTML = shops.map((s) => Cx.shopCard(s)).join('')
    Cx.bindShopCards(list)
  }

  function showClosed(shop) {
    if (!shop) return
    $('closedText').innerHTML = Cx.closedSuggest(shop)
    Cx.bindShopCards($('closedDialog'))
    $('backdrop').classList.add('show')
    $('closedDialog').classList.add('show')
  }

  async function paintSuggest() {
    const el = $('suggest')
    if (!el) return
    let saved = null
    try {
      saved = JSON.parse(sessionStorage.getItem('kapeta-suggest') || 'null')
    } catch (_) {
      saved = null
    }
    if (!saved || Date.now() - saved.at > 30 * 60 * 1000) {
      try {
        const res = await fetch('/api/suggest', { cache: 'no-store' })
        const j = await res.json()
        if (j.fallback || !j.text) return
        saved = { at: Date.now(), text: j.text, picks: j.picks || [] }
        sessionStorage.setItem('kapeta-suggest', JSON.stringify(saved))
      } catch (_) {
        return
      }
    }
    const rows = (saved.picks || []).map(suggestRow).filter(Boolean)
    if (!rows.length) return
    el.innerHTML = `<p class="k-suggest-text">${Cx.esc(saved.text)}</p><div class="k-suggest-picks">${rows.join('')}</div>`
    el.hidden = false
  }

  function closeAll() {
    $('backdrop').classList.remove('show')
    $('closedDialog').classList.remove('show')
  }

  async function boot() {
    await KapeTa.load()
    paintGreeting()
    window.addEventListener('kapeta:sync', (ev) => {
      paintGreeting()
      const keys = (ev.detail && ev.detail.keys) || []
      if (keys.includes('kapeta-store-patch') || keys.includes('kapeta-reviews') || keys.includes('kapeta-shop-stats')) {
        render()
        paintStats()
      }
    })
    Cx.mountNav('home')
    render()
    paintWeather(Cx.cachedWeather())
    Cx.weather().then(paintWeather).catch(() => {})
    paintStats()
    paintSuggest()
    $('list').addEventListener('kapeta:closed-shop', (ev) => showClosed(ev.detail && ev.detail.shop))
    $('backdrop').onclick = closeAll
    $('closeDialogBtn').onclick = closeAll
    document.addEventListener('keydown', (e) => e.key === 'Escape' && closeAll())
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
