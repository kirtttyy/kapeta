/** My Orders — port of app/(customer)/orders/page.tsx */
;(function () {
  const STEP_LABEL = { placed: 'Placed', preparing: 'Preparing', ready: 'Ready', completed: 'Picked up' }
  const $ = (id) => document.getElementById(id)
  let shown = ''

  async function boot() {
    await KapeTa.load()
    if (!Account.requireLogin('/orders')) return
    render()
    // Keep countdowns fresh; redraw only when a ticket actually changes
    const timer = setInterval(() => {
      if (signature() !== shown) return render()
      document.querySelectorAll('[data-countdown]').forEach((el) => {
        const o = KapeTa.order(el.dataset.countdown)
        if (o) el.textContent = KapeTa.formatCountdown(KapeTa.qrRemainingMs(o))
      })
    }, 1000)
    window.addEventListener('storage', render)
    window.addEventListener('kapeta:sync', render)
    window.addEventListener('kapeta:install', render)
    window.addEventListener('beforeunload', () => clearInterval(timer))
  }

  function signature() {
    return Cx.customerOrders()
      .map((o) => `${o.id}:${o.status}:${KapeTa.orderPayment(o).status}:${Cx.isActiveTicket(o) ? 1 : 0}`)
      .join('|')
  }

  function activeCard(o) {
    const ready = o.status === 'ready'
    const pay = KapeTa.orderPayment(o)
    const ps = Cx.payState(o)
    const unpaid = o.status === 'placed' && (pay.status === 'unpaid' || pay.status === 'rejected')
    const pill = o.status === 'placed' ? ps.text : STEP_LABEL[o.status] || KapeTa.statusLabel(o.status)
    const go = unpaid
      ? `${pay.method === 'ewallet' ? 'Pay now' : 'Pay at counter'} · <span data-countdown="${o.id}">${KapeTa.formatCountdown(KapeTa.qrRemainingMs(o))}</span>`
      : 'View order'
    return `
        <button type="button" class="k-tix" data-open-order="${o.id}">
          <div class="k-tix-top">
            <div class="k-tix-id">
              ${KapeTa.shopLogoHtml(KapeTa.shop(o.shopId) || { name: o.shopName }, 'sm')}
              <div>
                <strong>${Cx.esc(o.shopName)}</strong>
                <small>${KapeTa.formatWhen(o.createdAt)} · ${o.itemCount} ${o.itemCount === 1 ? 'item' : 'items'} · ${KapeTa.peso(o.subtotal)}</small>
              </div>
            </div>
            <span class="pill ${ready ? 'pill-open' : ps.tone === 'bad' ? 'pill-closed' : 'pill-soft'}">${Cx.esc(pill)}</span>
          </div>
          <div class="k-tix-bottom">
            <div>
              <p class="k-code-label">Order number</p>
              <div class="k-code">${o.code}</div>
            </div>
            <span class="k-tix-go">${go}${Cx.i('arrow')}</span>
          </div>
        </button>`
  }

  function historyRow(o) {
    const done = o.status === 'completed'
    const review = done ? Cx.getReview(o.id) : null
    const state = o.status === 'cancelled' ? (o.cancelledBy === 'system' ? 'Not paid' : 'Cancelled') : done ? 'Picked up' : 'Closed'
    return `
        <button type="button" class="k-hist" data-open-order="${o.id}">
          <span class="k-hist-main">
            <strong>${Cx.esc(o.shopName)}</strong>
            <small>${KapeTa.formatWhen(o.createdAt)} · ${o.itemCount} ${o.itemCount === 1 ? 'item' : 'items'} · ${KapeTa.peso(o.subtotal)}</small>
          </span>
          <span class="k-hist-end">
            <span class="${done ? 'is-done' : ''}">${state}</span>
            ${done ? (review ? Cx.starsHtml(review.rating) : '<span class="k-rate">Rate it</span>') : ''}
          </span>
        </button>`
  }

  function passportHtml() {
    const { cards: allCards } = Cx.passport()
    if (!allCards.length) return ''
    const pg = More.take('tickets:passport', allCards, 3)
    const cards = pg.items
    return `
        <section class="k-block">
          <div class="k-block-head">
            <h2>Coffee Passport</h2>
            <span>${allCards.length} ${allCards.length === 1 ? 'café' : 'cafés'}</span>
          </div>
          <div class="k-panel k-pp">
            ${cards
              .map((c) => {
                const pct = Math.min(100, Math.round((c.stamps / c.goal) * 100))
                return `
                <button type="button" class="k-pp-row ${c.ready ? 'is-ready' : ''}" data-open-shop="${c.shop.id}">
                  ${KapeTa.shopLogoHtml(c.shop, 'sm')}
                  <span class="k-pp-main">
                    <strong>${Cx.esc(c.shop.name)}</strong>
                    <small>${c.ready ? `${Cx.esc(c.reward)} is ready. Show this at the counter.` : `${c.stamps} of ${c.goal} orders · ${Cx.esc(c.reward)}`}</small>
                    <span class="k-passport-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${c.goal}" aria-valuenow="${Math.min(c.stamps, c.goal)}"><span style="width:${pct}%"></span></span>
                  </span>
                  <span class="k-pp-count">${c.ready ? Cx.i('award') : `${c.stamps}/${c.goal}`}</span>
                </button>`
              })
              .join('')}
          </div>
          ${More.html(pg, 'cafés')}
          <p class="k-fine">Every completed order is a stamp. The café gives your reward at the counter.</p>
        </section>`
  }

  function deviceHtml() {
    const me = Cx.me()
    const installRow = Cx.isStandalone()
      ? ''
      : `
          <div class="k-setting">
            <div class="k-setting-main">
              <strong>Install KapeTa</strong>
              <small>${Cx.canInstall() ? 'Open it from your home screen like an app.' : 'In your browser menu, choose “Add to Home screen” or “Install app”.'}</small>
            </div>
            ${Cx.canInstall() ? `<button type="button" class="btn btn-ghost btn-sm" id="installBtn">${Cx.i('download')}Install</button>` : ''}
          </div>`
    return `
        <section class="k-block">
          <div class="k-block-head"><h2>Account</h2></div>
          <div class="k-panel">
            <div class="k-setting">
              <div class="k-setting-main k-setting-me">
                ${Cx.avatarHtml(me)}
                <span><strong>${Cx.esc(KapeTa.customerFullName(me))}</strong><small>${Cx.esc(me?.email || '')}</small></span>
              </div>
              <a class="btn btn-ghost btn-sm" href="/profile">${Cx.i('user')}Profile</a>
            </div>
            <div class="k-setting">
              <div class="k-setting-main">
                <strong>Stay signed in</strong>
                <small>You stay logged in on this phone until you log out.</small>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" id="logoutBtn">${Cx.i('logout')}Log out</button>
            </div>
            ${installRow}
          </div>
        </section>`
  }

  function render() {
    const orders = Cx.customerOrders()
    const root = $('root')
    shown = signature()
    Cx.mountNav('orders')

    const active = orders.filter((o) => Cx.isActiveTicket(o))
    const history = orders.filter((o) => !Cx.isActiveTicket(o))

    const activeHtml = active.length
      ? `<section class="k-block">
            <div class="k-block-head"><h2>Active</h2><span>${active.length} ${active.length === 1 ? 'order' : 'orders'}</span></div>
            <div class="k-stack">${active.map(activeCard).join('')}</div>
          </section>`
      : Cx.emptyState({
          icon: 'ticket',
          title: 'No active orders',
          text: 'Order from a café and it shows up here.',
          cta: 'Explore cafés',
          suggest: !history.length,
        })

    const hist = More.take('tickets:history', history, 5)
    const historyHtml = history.length
      ? `<section class="k-block">
            <div class="k-block-head"><h2>History</h2><span>${history.length}</span></div>
            <div class="k-panel" style="padding-top:.35rem;padding-bottom:.35rem">${hist.items.map(historyRow).join('')}</div>
            ${More.html(hist)}
          </section>`
      : ''

    root.innerHTML = activeHtml + historyHtml + passportHtml() + deviceHtml()

    Cx.bindShopCards(root)
    More.bind(root, render)
    root.querySelectorAll('[data-open-order]').forEach((btn) => {
      btn.onclick = () => KapeTa.openOrder(btn.dataset.openOrder)
    })
    $('logoutBtn').onclick = async () => {
      await Sync.logout()
      location.href = '/home'
    }
    const installBtn = $('installBtn')
    if (installBtn) {
      installBtn.onclick = async () => {
        const ok = await Cx.install()
        if (ok) KapeTa.snack('KapeTa installed')
        render()
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})()
