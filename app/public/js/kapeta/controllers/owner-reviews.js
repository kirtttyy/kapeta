/** Port of app/owner/reviews/page.tsx */
(function () {
let filter = 'all'

    function render() {
      const shop = KapeTa.shop(KapeTa.getOwnerShopId())
      if (!shop) return
      const all = KapeTa.reviewsOfShop(shop.id)
      const rating = KapeTa.shopRating(shop)
      const total = all.length
      const avg = total ? all.reduce((s, r) => s + (Number(r.rating) || 0), 0) / total : 0
      const dist = [5, 4, 3, 2, 1].map((n) => [n, all.filter((r) => Math.round(r.rating) === n).length])
      const matching = filter === 'all' ? all : all.filter((r) => Math.round(r.rating) === Number(filter))
      const page = More.take(`reviews:${filter}`, matching, 5)
      const shown = page.items
      const done = KapeTa.ordersForShop(shop.id).filter((o) => o.status === 'completed').length

      document.getElementById('app').innerHTML = OwnerUI.shell('reviews', {
        title: 'Reviews',
        lead: 'Ratings customers leave after pickup. The stars on your café card in the customer app come from these.',
        subtitle: KapeTa.escape(shop.name),
        content: `
          <div class="pt-rating">
            <div class="pt-rating-big" ${total ? '' : 'style="color:var(--muted)"'}>${total ? avg.toFixed(1) : '0.0'}</div>
            <div class="pt-rating-meta">
              ${Cx.starsHtml(Math.round(avg))}
              <small>${total ? `${total} review${total === 1 ? '' : 's'} from ${done} completed order${done === 1 ? '' : 's'}` : 'No reviews yet'}</small>
              ${rating.real ? `<small>Customers see ★ ${Number(rating.value).toFixed(1)} on your café card.</small>` : `<small>Customers see ★ ${Number(rating.value).toFixed(1)} until real reviews come in.</small>`}
            </div>
          </div>
          ${total ? `
            <div class="pt-panel" style="margin-bottom:1rem">
              <div class="pt-bars" style="margin-top:0">
                ${dist.map(([n, c]) => `<div class="pt-bar"><span>${n}</span><i><b style="width:${total ? Math.round((c / total) * 100) : 0}%"></b></i><span>${c}</span></div>`).join('')}
              </div>
            </div>
            <div class="chips" role="tablist" aria-label="Filter by stars">
              ${[['all', 'All'], ['5', '5★'], ['4', '4★'], ['3', '3★'], ['2', '2★'], ['1', '1★']]
                .map(([id, label]) => `<button type="button" class="chip ${filter === id ? 'active' : ''}" data-filter="${id}">${label}</button>`)
                .join('')}
            </div>` : ''}
          <div class="pt-list">
            ${shown.length
              ? shown.map((r) => {
                  const o = KapeTa.order(r.orderId)
                  const items = o ? (o.lines || []).map((l) => KapeTa.escape(l.name)).slice(0, 2).join(', ') : ''
                  return `
                    <div class="pt-review">
                      <div class="pt-review-top">${Cx.starsHtml(Math.round(r.rating))}<span>${KapeTa.formatWhen(r.at)}</span></div>
                      ${r.text ? `<p>${KapeTa.escape(r.text)}</p>` : `<p class="is-empty">No comment — just stars.</p>`}
                      <div class="pt-review-act">
                        ${r.deleteRequest?.status === 'pending'
                          ? '<span class="pt-tag is-warn">Under review by Admin</span>'
                          : r.deleteRequest?.status === 'denied'
                            ? '<span class="pt-tag">Admin kept this review</span>'
                            : `<button type="button" class="pt-link" data-remove="${KapeTa.escape(r.orderId)}">Ask to remove</button>`}
                      </div>
                      ${o ? `<div class="pt-order-foot" style="margin-top:.6rem"><span class="pt-tag">${KapeTa.escape(o.customerName || 'Customer')}</span><span class="pt-tag">${KapeTa.escape(o.code)}</span>${items ? `<span class="pt-tag">${items}</span>` : ''}</div>` : ''}
                    </div>`
                }).join('')
              : `<div class="empty-panel"><p class="font-bold" style="margin:0">${total ? 'No reviews with that rating' : 'No reviews yet'}</p><p class="muted text-sm" style="margin:.3rem 0 0">${total ? 'Try another filter.' : 'After a customer picks up an order they can rate it. Reviews appear here and update your café’s rating for everyone.'}</p></div>`}
          </div>
          ${More.html(page, 'reviews')}
        `,
      })
      OwnerUI.bindShell()
      More.bind(document.getElementById('app'), render)
      document.querySelectorAll('[data-remove]').forEach((b) => {
        b.onclick = () => OwnerUI.removeReviewSheet(b.dataset.remove, render)
      })
      document.querySelectorAll('[data-filter]').forEach((b) => {
        b.onclick = () => {
          filter = b.dataset.filter
          render()
        }
      })
    }

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireOwner()) return
      render()
      OwnerUI.live(render, ['kapeta-reviews', 'kapeta-orders', 'kapeta-shop-stats'])
    }
    boot()
})();
