/** Shop menu — port of app/(customer)/shop/page.tsx */
;(function () {
  let shop,
    category = 'all',
    selected = null,
    sizeIndex = 0,
    qty = 1
  const $ = (id) => document.getElementById(id)
  // Partner preview (?preview=1): the page exactly as customers see it, but view only.
  const preview = new URLSearchParams(location.search).get('preview') === '1'

  function mountPreviewBar() {
    document.documentElement.classList.add('kt-preview')
    $('previewBar').innerHTML = `
        <div class="k-previewbar-inner">
          <a class="btn btn-sm k-previewbar-back" href="/owner">${Cx.i('back')}Back to partner</a>
          <span class="k-previewbar-text">${Cx.i('eye')}<span><strong>Preview</strong> · this is what customers see. View only.</span></span>
        </div>`
  }

  async function boot() {
    if (preview) mountPreviewBar()
    await KapeTa.load()
    const id = KapeTa.readShopId()
    shop = KapeTa.shop(id)
    if (!preview) Cx.mountNav('home')

    if (!shop) {
      $('root').innerHTML = Cx.emptyState({
        icon: 'cup',
        title: 'Café not found',
        text: 'This café may have moved or is no longer listed.',
        cta: 'Explore cafés',
      })
      Cx.bindShopCards($('root'))
      return
    }
    document.title = `${shop.name} · KapeTa`

    if (!shop.open) {
      const phClosed = KapeTa.isCoverPlaceholder(shop)
      $('root').innerHTML = `
          <div class="k-cover is-closed${phClosed ? ' is-placeholder' : ''}">
            <img src="${phClosed ? '/no-photo.svg' : shop.image}" alt="" />
            <button class="k-cover-back" type="button" id="backBtn">${Cx.i('back')}Back</button>
            <div class="k-cover-info">
              <div class="k-card-tags">${Cx.tagsHtml(shop)}</div>
              <div class="k-cover-brand">${KapeTa.shopLogoHtml(shop)}<h1>${Cx.esc(shop.name)}</h1></div>
              <p>${Cx.esc(shop.address)}</p>
            </div>
          </div>
          <div class="k-narrow" style="margin-top:1.5rem">
            <div class="k-panel">
              <h2 class="k-panel-title">Closed right now</h2>
              ${
                preview
                  ? '<p class="muted" style="margin:0">Your café is closed, so customers see this page. Turn on Open in the partner app to take orders.</p>'
                  : `${Cx.closedSuggest(shop)}
              <a class="btn btn-ghost btn-block" href="/home" style="margin-top:1rem">Back to Discover</a>`
              }
            </div>
          </div>`
      bindBack()
      Cx.bindShopCards($('root'))
      return
    }

    render()
    if (!preview) applyPendingAdd()

    window.addEventListener('kapeta:sync', (ev) => {
      const keys = ev.detail?.keys || []
      if (!keys.includes('kapeta-store-patch') && !keys.includes('kapeta-reviews')) return
      const fresh = KapeTa.shop(id)
      if (!fresh) return
      shop = fresh
      if (!selected && shop.open) render()
    })

    // Deep link from Ask: open that item right away
    const itemId = new URLSearchParams(location.search).get('item')
    const item = itemId && KapeTa.productsOf(shop.id).find((p) => p.id === itemId)
    if (item) openProduct(item)
  }

  function bindBack() {
    const backBtn = $('backBtn')
    if (backBtn) backBtn.onclick = () => (history.length > 1 ? history.back() : (location.href = '/home'))
  }

  function refreshBag({ pulse = false } = {}) {
    if (preview) return
    $('cartPill').innerHTML = Cx.bagBar(shop.id)
    $('root').classList.toggle('k-has-bagbar', !!$('cartPill').firstElementChild)
    if (pulse) {
      const bar = document.querySelector('.k-bagbar')
      if (bar) {
        bar.classList.remove('is-pulse')
        void bar.offsetWidth
        bar.classList.add('is-pulse')
      }
    }
    Cx.syncBadges()
  }

  function render() {
    const products = KapeTa.productsOf(shop.id)
    const cats = shop.categories.filter((c) => products.some((p) => p.category === c.id))
    const q = Cx.queue(shop)
    const pay = KapeTa.shopPayments(shop)
    const payText = [pay.cash && 'Cash', pay.card && 'Card', pay.ewallet && pay.wallets.join(', ')].filter(Boolean).join(' · ')
    const pp = KapeTa.shopPassport(shop)

    const phCover = KapeTa.isCoverPlaceholder(shop)
    $('root').innerHTML = `
        <div class="k-cover${phCover ? ' is-placeholder' : ''}">
          <img src="${phCover ? '/no-photo.svg' : shop.image}" alt="" />
          <button class="k-cover-back" type="button" id="backBtn">${Cx.i('back')}Back</button>
          <div class="k-cover-info">
            <div class="k-card-tags">${Cx.tagsHtml(shop)}</div>
            <div class="k-cover-brand">${KapeTa.shopLogoHtml(shop)}<h1>${Cx.esc(shop.name)}</h1></div>
            <p>${Cx.esc(shop.address)} · ${shop.distanceKm} km</p>
          </div>
        </div>
        <div class="k-facts">
          <span>${Cx.i('users')}${q.count ? `${q.count} in line · about ${q.wait} min` : `No queue · about ${q.wait} min`}</span>
          <span>${Cx.i('clock')}${Cx.hoursLine(shop)}</span>
          <span>${Cx.i('cash')}${Cx.esc(payText)}</span>
          ${pp.on ? `<span>${Cx.i('award')}Passport: every ${pp.goal} orders · ${Cx.esc(pp.reward)}</span>` : ''}
          <span>${Cx.icons.star}${Number(KapeTa.shopRating(shop).value || 0).toFixed(1)}${KapeTa.shopRating(shop).count ? ` (${KapeTa.shopRating(shop).count})` : ''}</span>
        </div>
        ${shop.description ? `<p class="k-shop-desc">${Cx.esc(shop.description)}</p>` : ''}
        ${shop.pickupNotes ? `<p class="k-shop-note">${Cx.esc(shop.pickupNotes)}</p>` : ''}
        <div class="k-tabs" id="chips" role="tablist" aria-label="Menu categories">
          <button type="button" class="chip" data-c="all">All</button>
          ${cats.map((c) => `<button type="button" class="chip" data-c="${c.id}">${Cx.esc(c.name)}</button>`).join('')}
        </div>
        <div class="k-prods" id="products"></div>
      `

    bindBack()
    document.querySelectorAll('#chips .chip').forEach((c) => {
      c.onclick = () => {
        category = c.dataset.c
        drawProducts()
      }
    })
    drawProducts()
    refreshBag()
  }

  function drawProducts() {
    const products = KapeTa.productsOf(shop.id)
    const visible = products.filter((p) => category === 'all' || p.category === category)
    document.querySelectorAll('#chips .chip').forEach((c) => {
      const on = c.dataset.c === category
      c.classList.toggle('active', on)
      c.setAttribute('aria-selected', String(on))
    })
    $('products').innerHTML =
      visible
        .map((p) => {
          const canOrder = KapeTa.orderableSizes(p).length > 0
          return `
              <button type="button" class="k-prod ${canOrder ? '' : 'is-out'}" data-id="${p.id}">
                <span class="k-prod-main">
                  <h3>${Cx.esc(p.name)}</h3>
                  <p>${Cx.esc(p.description || '')}</p>
                  <span class="k-prod-price">${KapeTa.fromPrice(p)}${canOrder ? '' : '<span class="k-out">Sold out</span>'}</span>
                </span>
                <span class="k-prod-pic">
                  <img src="${p.image}" alt="" loading="lazy" />
                  ${canOrder ? `<span class="k-prod-add">${Cx.i('plus')}</span>` : ''}
                </span>
              </button>`
        })
        .join('') ||
      Cx.emptyState({ icon: 'cup', title: 'Nothing here yet', text: 'No items in this category.', cta: '', suggest: false })

    document.querySelectorAll('#products .k-prod').forEach((card) => {
      card.onclick = () => openProduct(KapeTa.product(card.dataset.id))
    })
  }

  function openProduct(product) {
    if (!product) return
    selected = KapeTa.normalizeProduct(product)
    const firstOk = selected.sizes?.findIndex((s) => s.available !== false)
    sizeIndex = firstOk >= 0 ? firstOk : 0
    qty = 1
    drawSheet()
    $('backdrop').classList.add('show')
    $('sheet').classList.add('show')
  }

  function drawSheet() {
    const p = selected
    const hasSizes = p.sizes?.length > 0
    const orderable = KapeTa.orderableSizes(p)
    const canOrder = orderable.length > 0
    if (hasSizes && p.sizes[sizeIndex]?.available === false) {
      const next = p.sizes.findIndex((s) => s.available !== false)
      if (next >= 0) sizeIndex = next
    }
    const activeSize = hasSizes ? p.sizes[sizeIndex] : null
    const sizeOk = !hasSizes || (activeSize && activeSize.available !== false)
    const price = hasSizes ? (activeSize?.price ?? 0) : (p.price ?? 0)

    $('sheet').innerHTML = `
        <div class="sheet-handle"></div>
        <div class="k-sheet-pic"><img src="${p.image}" alt="" /></div>
        <div class="k-sheet-body">
          <div class="k-sheet-title">
            <h2>${Cx.esc(p.name)}</h2>
            <button type="button" class="k-icon-btn" id="sheetClose" aria-label="Close">${Cx.i('close')}</button>
          </div>
          <p class="k-sheet-desc">${Cx.esc(p.description || '')}</p>
          ${
            hasSizes
              ? `
            <p class="k-label" style="margin-top:1.25rem">Size</p>
            <div class="k-opts">
              ${p.sizes
                .map((s, n) => {
                  const ok = s.available !== false
                  return `
                <button type="button" class="k-opt ${n === sizeIndex ? 'active' : ''}" data-i="${n}" ${ok ? '' : 'disabled'} aria-pressed="${n === sizeIndex}">
                  <span class="k-radio"></span>
                  <span class="k-opt-main">${Cx.esc(s.name)}${ok ? '' : ' · unavailable'}</span>
                  <span class="k-opt-end">${KapeTa.peso(s.price)}</span>
                </button>`
                })
                .join('')}
            </div>
          `
              : ''
          }
          ${
            preview
              ? `
          <p class="k-preview-note">${Cx.i('eye')}<span>View only. Customers add this to their bag here.</span></p>
          <button class="btn btn-ghost btn-block btn-lg" id="sheetAction" type="button">Close</button>
          `
              : `
          <div class="k-qty-row">
            <span>Quantity</span>
            <div class="k-qty">
              <button type="button" id="qtyMinus" aria-label="Less">${Cx.i('minus')}</button>
              <strong id="qtyVal" aria-live="polite">${qty}</strong>
              <button type="button" id="qtyPlus" aria-label="More">${Cx.i('plus')}</button>
            </div>
          </div>
          <button class="btn btn-primary btn-block btn-lg" id="sheetAction" type="button" ${canOrder && sizeOk ? '' : 'disabled'}>
            ${canOrder && sizeOk ? `Add to bag · ${KapeTa.peso(price * qty)}` : 'Sold out'}
          </button>
          `
          }
        </div>`

    document.querySelectorAll('#sheet .k-opt:not([disabled])').forEach((btn) => {
      btn.onclick = () => {
        sizeIndex = Number(btn.dataset.i)
        drawSheet()
      }
    })
    $('sheetClose').onclick = closeSheet
    if (preview) {
      $('sheetAction').onclick = closeSheet
      return
    }
    $('qtyMinus').onclick = () => {
      qty = Math.max(1, qty - 1)
      drawSheet()
    }
    $('qtyPlus').onclick = () => {
      qty = Math.min(99, qty + 1)
      drawSheet()
    }
    $('sheetAction').onclick = () => {
      if (!canOrder || !sizeOk) return
      // Browsing is free. An account is only needed from here on.
      if (!(KapeTa.isCustomerIn() && KapeTa.customer())) {
        try {
          sessionStorage.setItem(
            'kt-pending-add',
            JSON.stringify({ shopId: shop.id, productId: p.id, sizeName: hasSizes ? p.sizes[sizeIndex].name : '', qty })
          )
        } catch (_) {}
        KapeTa.snack('Log in to add this to your bag')
        setTimeout(() => Account.requireLogin(location.pathname + location.search), 600)
        return
      }
      try {
        const sizeName = hasSizes ? p.sizes[sizeIndex].name : ''
        KapeTa.addToCart({ shopId: shop.id, product: p, sizeName, qty })
        KapeTa.snack(`Added ${qty}× ${p.name}${sizeName ? ` (${sizeName})` : ''}`)
        closeSheet()
        refreshBag({ pulse: true })
        const bagTab = document.querySelector('.k-tabbar a[href="/cart"]')
        if (bagTab) {
          bagTab.classList.add('is-nudge')
          setTimeout(() => bagTab.classList.remove('is-nudge'), 420)
        }
      } catch (err) {
        KapeTa.snack(err.message || 'Could not add item')
      }
    }
  }

  /** The customer tapped Add to bag before logging in: finish it for them once they are back. */
  function applyPendingAdd() {
    try {
      const raw = sessionStorage.getItem('kt-pending-add')
      if (!raw) return
      sessionStorage.removeItem('kt-pending-add')
      const a = JSON.parse(raw)
      if (a.shopId !== shop.id || !KapeTa.isCustomerIn()) return
      const prod = KapeTa.productsOf(shop.id).find((x) => x.id === a.productId)
      if (!prod) return
      KapeTa.addToCart({ shopId: shop.id, product: prod, sizeName: a.sizeName || '', qty: a.qty || 1 })
      KapeTa.snack(`Added ${a.qty || 1}× ${prod.name}`)
      refreshBag({ pulse: true })
    } catch (_) {}
  }

  function closeSheet() {
    $('backdrop').classList.remove('show')
    $('sheet').classList.remove('show')
    selected = null
  }

  function start() {
    $('backdrop').onclick = closeSheet
    document.addEventListener('keydown', (e) => e.key === 'Escape' && closeSheet())
    boot()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
