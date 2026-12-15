/** Port of app/owner/page.tsx */
(function () {
function reviewsFor(shopId) {
      return KapeTa.reviewsOfShop(shopId)
    }

    function greeting() {
      const h = new Date().getHours()
      return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
    }

    function weatherTip() {
      const w = Cx.cachedWeather()
      if (!w) return ''
      let text = ''
      if (w.icon === 'rain' || w.icon === 'storm') text = 'Rainy out — hot drinks and pastries sell best. Keep them stocked.'
      else if (w.temp >= 30 && w.day) text = 'Hot day — iced drinks will move fast. Check they are in stock.'
      if (!text) return ''
      return `<div class="pt-tip" style="margin-bottom:1rem">${Cx.i(w.icon)}<span><b>${w.temp}° ${KapeTa.escape(w.label)}.</b> ${text}</span></div>`
    }

    function render() {
      const shop = KapeTa.shop(KapeTa.getOwnerShopId())
      if (!shop) return
      const account = KapeTa.getAccountByShopId(shop.id)
      const orders = KapeTa.ordersForShop(shop.id)
      const waiting = orders.filter((o) => o.status === 'placed')
      const preparing = orders.filter((o) => o.status === 'preparing').sort((a, b) => KapeTa.byQueue(a, b))
      const ready = orders.filter((o) => o.status === 'ready').sort((a, b) => KapeTa.byQueue(a, b))
      const onTheWay = orders.filter((o) => o.arrivingAt && ['placed', 'preparing', 'ready'].includes(o.status))
      const products = KapeTa.productsOf(shop.id)
      const oos = products.filter((p) => !p.available || (p.sizes?.length && !KapeTa.orderableSizes(p).length)).length
      const today = KapeTa.salesReport(shop.id, 'today')
      const reviews = reviewsFor(shop.id)
      const rating = KapeTa.shopRating(shop)
      const q = Cx.queue(shop)
      const first = account?.ownerFirstName ? `, ${KapeTa.escape(account.ownerFirstName)}` : ''
      const stars = (n) => Cx.starsHtml(Math.round(n))

      const todo = [...waiting, ...preparing, ...ready]

      document.getElementById('app').innerHTML = OwnerUI.shell('home', {
        title: 'Home',
        subtitle: shop.open ? 'Open — customers can order' : 'Closed — customers can’t order',
        lead: `${greeting()}${first}. This is your café’s live board. New orders from customers appear here by themselves.`,
        content: `
          <div class="pt-stats">
            <a class="pt-stat" href="/owner/orders"><span>To pay</span><strong>${waiting.length}</strong><small>${onTheWay.length ? `${onTheWay.length} on the way` : 'Waiting for payment'}</small></a>
            <a class="pt-stat" href="/owner/orders"><span>Preparing</span><strong>${preparing.length}</strong><small>In the kitchen</small></a>
            <a class="pt-stat" href="/owner/orders"><span>Ready</span><strong>${ready.length}</strong><small>For pickup</small></a>
            <a class="pt-stat" href="/owner/sales"><span>Sales today</span><strong>${KapeTa.peso(today.revenue || 0)}</strong><small>${today.orderCount || 0} order${today.orderCount === 1 ? '' : 's'} done</small></a>
          </div>

          <div class="pt-cols">
            <div>
              <div class="pt-section"><div><h2>Orders to handle</h2><small>Waiting for payment, being made, or ready for pickup.</small></div><a href="/owner/orders">See all</a></div>
              <div class="pt-list">
                ${todo.length
                  ? todo.slice(0, 8).map((o) => OwnerUI.orderRow(o)).join('')
                  : `<div class="empty-panel"><p class="font-bold" style="margin:0">Nothing to do right now</p><p class="muted text-sm" style="margin:.3rem 0 0">When a customer checks out at ${KapeTa.escape(shop.name)}, the order shows here.</p></div>`}
              </div>
            </div>

            <div>
              <div class="pt-section"><div><h2>What customers see</h2><small>Shown on your café card in the customer app.</small></div></div>
              <div class="pt-panel">
                <div class="pt-queue">
                  <div class="pt-queue-num">${shop.open ? q.count : '–'}</div>
                  <div class="pt-queue-text">
                    <div class="pt-hero-tags" style="margin:0 0 .35rem">${Cx.tagsHtml(shop)}</div>
                    <span>${shop.open ? `${q.count} in line · about ${q.wait} min wait` : 'Closed — customers can’t order'}</span>
                  </div>
                </div>
                <div class="pt-rush">
                  <div><strong>Rush mode</strong><span>Turn on when you are slammed. Customers see “Busy now” and a longer wait.</span></div>
                  <input type="checkbox" class="pt-switch" id="rushToggle" aria-label="Rush mode" ${shop.rush ? 'checked' : ''} />
                </div>
              </div>
              <p style="margin:.8rem 0 0"><a class="pt-link" href="/shop?id=${encodeURIComponent(shop.id)}&preview=1">See your café as a customer →</a></p>

              <div class="pt-section"><div><h2>Reviews</h2><small>From customers after pickup.</small></div>${reviews.length ? '<a href="/owner/reviews">See all</a>' : ''}</div>
              <div class="pt-panel">
                ${reviews.length ? `
                  <div style="display:flex;align-items:center;gap:.8rem">
                    <span class="pt-rating-big" style="font-size:2rem">${Number(rating.value).toFixed(1)}</span>
                    <div>${stars(rating.value)}<small class="muted">${rating.count || reviews.length} review${(rating.count || reviews.length) === 1 ? '' : 's'}</small></div>
                  </div>
                  ${reviews[0].text ? `<p style="margin:.8rem 0 0;color:var(--ink-soft)">“${KapeTa.escape(reviews[0].text)}”</p>` : ''}` : `<p style="margin:0;color:var(--muted)">No reviews yet. After a customer picks up an order, they can rate it here.</p>`}
              </div>

              ${oos ? `<p class="pt-note"><a href="/owner/menu">${oos} item${oos === 1 ? ' is' : 's are'} sold out or low — customers can’t order ${oos === 1 ? 'it' : 'them'}. Update stock</a></p>` : ''}
            </div>
          </div>

        `,
      })
      OwnerUI.bindShell()
      document.getElementById('rushToggle')?.addEventListener('change', (e) => {
        KapeTa.persistShop(shop.id, { rush: e.target.checked })
        KapeTa.snack(e.target.checked ? 'Rush mode on — customers see “Busy now”' : 'Rush mode off')
        render()
      })
    }

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireOwner()) return
      render()
      OwnerUI.live(render, ['kapeta-orders', 'kapeta-reviews', 'kapeta-store-patch', 'kapeta-shop-stats'])
      window.addEventListener('kapeta:partner-theme', render)
    }
    boot()
})();
