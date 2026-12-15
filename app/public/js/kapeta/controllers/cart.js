/** Pickup Bag — port of app/(customer)/cart/page.tsx */
;(function () {
  const $ = (id) => document.getElementById(id)

  // What the customer typed survives re-renders (changing a quantity redraws the page)
  let activeShopId = new URLSearchParams(location.search).get('shop') || ''
  let payMethod = ''
  let payProvider = ''
  const notes = {}

  async function boot() {
    await KapeTa.load()
    render()
  }

  function checkout(shopId) {
    // Browsing is free; an account is needed to order.
    if (!Account.requireLogin('/cart?shop=' + encodeURIComponent(shopId))) return
    try {
      const order = KapeTa.placeOrderForShop(shopId, { note: (notes[shopId] || '').trim(), method: payMethod, provider: payProvider })
      Cx.savePayChoice(payMethod, payProvider)
      KapeTa.snack(payMethod === 'ewallet' ? 'Order placed. Pay now to start it.' : 'Order placed. Pay at the counter to start it.')
      KapeTa.openOrder(order.id)
    } catch (err) {
      KapeTa.snack(err.message || 'Could not place order')
    }
  }

  function render() {
    const groups = KapeTa.cartByShop().filter((g) => g.shop)
    const root = $('root')
    Cx.mountNav('cart')

    if (!groups.length) {
      $('lead').textContent = 'Your bag is empty.'
      root.innerHTML = Cx.emptyState({
        icon: 'bag',
        title: 'Nothing in your bag yet',
        text: 'Add drinks from a café menu, then place your order here.',
        cta: 'Explore cafés',
      })
      Cx.bindShopCards(root)
      return
    }

    const group = groups.find((g) => g.shop.id === activeShopId) || groups[0]
    activeShopId = group.shop.id
    const { shop, lines, subtotal } = group
    const itemCount = lines.reduce((s, l) => s + l.qty, 0)
    // Only the ways this café accepts
    const payOpts = Cx.payOptions(shop)
    if (!payOpts.some((o) => o.id === payMethod)) {
      const pc = Cx.getPayChoice(shop)
      payMethod = pc.method
      payProvider = pc.provider
    }
    const wallets = payOpts.find((o) => o.id === 'ewallet')?.wallets || []
    if (payMethod === 'ewallet' && !wallets.includes(payProvider)) payProvider = wallets[0] || ''
    $('lead').textContent =
      groups.length > 1
        ? 'One order per café. Check out one café at a time; the rest stay in your bag.'
        : 'Check your order, choose how to pay, and place it.'

    root.innerHTML = `
        ${
          groups.length > 1
            ? `
          <div class="k-bag-shops" role="tablist" aria-label="Cafés in your bag">
            ${groups
              .map(
                (g) =>
                  `<button type="button" class="chip ${g.shop.id === shop.id ? 'active' : ''}" data-pick-shop="${g.shop.id}" role="tab" aria-selected="${g.shop.id === shop.id}">${Cx.esc(g.shop.name)} · ${g.lines.reduce((s, l) => s + l.qty, 0)}</button>`
              )
              .join('')}
          </div>`
            : ''
        }
        <div class="k-bag is-split">
          <section class="k-panel">
            <h2 class="k-panel-title">
              <span class="k-cartshop">${KapeTa.shopLogoHtml(shop, 'sm')}<span>${Cx.esc(shop.name)} <small>· ${itemCount} ${itemCount === 1 ? 'item' : 'items'}</small></span></span>
              <button type="button" class="k-text-link is-danger" data-clear-shop="${shop.id}" style="min-height:2rem;font-size:.84rem">Clear</button>
            </h2>
            ${lines
              .map(
                (l) => `
              <div class="k-line">
                <img src="${l.image}" alt="" />
                <div class="k-line-main">
                  <strong>${Cx.esc(l.name)}</strong>
                  <small>${Cx.esc(l.size || 'One size')} · ${KapeTa.peso(l.unitPrice)}</small>
                  <div>
                    <div class="k-qty is-sm">
                      <button type="button" data-qty="${l.id}" data-n="${l.qty - 1}" aria-label="Less">${Cx.i(l.qty === 1 ? 'trash' : 'minus')}</button>
                      <strong>${l.qty}</strong>
                      <button type="button" data-qty="${l.id}" data-n="${l.qty + 1}" aria-label="More">${Cx.i('plus')}</button>
                    </div>
                  </div>
                </div>
                <div class="k-line-end"><strong>${KapeTa.peso(l.unitPrice * l.qty)}</strong></div>
              </div>
            `
              )
              .join('')}
            <div class="k-field" style="margin-top:1rem">
              <label class="field-label" for="note">Note for the café <span class="muted" style="font-weight:500">(optional)</span></label>
              <textarea class="input textarea" id="note" maxlength="160" rows="2" placeholder="e.g. less ice, extra hot">${Cx.esc(notes[shop.id] || '')}</textarea>
            </div>
            <a class="k-text-link" href="/shop?id=${encodeURIComponent(shop.id)}" style="margin-top:.5rem">${Cx.i('plus')}Add more items</a>
          </section>

          <section class="k-panel k-bag-side">
            ${(() => {
              const me = Cx.me()
              return me
                ? `<div class="k-asme">${Cx.avatarHtml(me)}<span><small>Picking up as</small><strong>${Cx.esc(KapeTa.customerFullName(me))}</strong></span><a class="k-text-link" href="/profile" style="min-height:2rem;font-size:.84rem">Edit</a></div>`
                : `<div class="k-asme is-guest">${Cx.i('user')}<span><small>Not logged in</small><strong>Log in to place your order</strong></span></div>`
            })()}
            <div class="k-field">
              <p class="field-label" id="payLabel">How will you pay?</p>
              <div class="k-opts" role="radiogroup" aria-labelledby="payLabel">
                ${payOpts
                  .map(
                    (m) => `
                  <button type="button" class="k-opt ${payMethod === m.id ? 'active' : ''}" data-pay="${m.id}" role="radio" aria-checked="${payMethod === m.id}">
                    ${Cx.i(m.icon)}
                    <span class="k-opt-main">${m.label}<small>${Cx.esc(m.hint)}</small></span>
                    <span class="k-radio"></span>
                  </button>`
                  )
                  .join('')}
              </div>
              ${
                payMethod === 'ewallet' && wallets.length > 1
                  ? `
                <div class="chips" style="margin:.7rem 0 0;flex-wrap:wrap" role="radiogroup" aria-label="Which e-wallet">
                  ${wallets
                    .map(
                      (w) =>
                        `<button type="button" class="chip ${payProvider === w ? 'active' : ''}" data-wallet="${Cx.esc(w)}" role="radio" aria-checked="${payProvider === w}">${Cx.esc(w)}</button>`
                    )
                    .join('')}
                </div>`
                  : ''
              }
            </div>
            <div class="k-total"><span>Total</span><strong>${KapeTa.peso(subtotal)}</strong></div>
            <button class="btn btn-primary btn-block btn-lg" type="button" data-checkout-shop="${shop.id}">
              ${Cx.i(Cx.me() ? 'check' : 'user')}${Cx.me() ? 'Place order' : 'Log in to order'}
            </button>
            <p class="k-fine is-center">${
              payMethod === 'ewallet'
                ? 'Next, you pay with the café’s QR and send a screenshot. The café checks it, then starts your order.'
                : 'You pay at the counter. The café starts your order once it has your payment.'
            } Unpaid orders cancel after 20 minutes.</p>
          </section>
        </div>`

    $('note').oninput = (e) => {
      notes[shop.id] = e.target.value
    }
    root.querySelectorAll('[data-wallet]').forEach((b) => {
      b.onclick = () => {
        payProvider = b.dataset.wallet
        render()
      }
    })

    root.querySelectorAll('[data-pick-shop]').forEach((b) => {
      b.onclick = () => {
        activeShopId = b.dataset.pickShop
        render()
      }
    })
    root.querySelectorAll('[data-pay]').forEach((b) => {
      b.onclick = () => {
        payMethod = b.dataset.pay
        render()
        root.querySelector(`[data-pay="${payMethod}"]`)?.focus()
      }
    })
    root.querySelectorAll('[data-qty]').forEach((b) => {
      b.onclick = () => {
        const n = Number(b.dataset.n)
        KapeTa.setCartQty(b.dataset.qty, n)
        if (n <= 0) KapeTa.snack('Item removed')
        render()
      }
    })
    root.querySelectorAll('[data-clear-shop]').forEach((b) => {
      b.onclick = () => {
        KapeTa.clearShopFromCart(b.dataset.clearShop)
        KapeTa.snack('Café cleared from your bag')
        render()
      }
    })
    root.querySelectorAll('[data-checkout-shop]').forEach((b) => {
      b.onclick = () => checkout(b.dataset.checkoutShop)
    })
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})()
