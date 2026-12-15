/** Port of app/admin/reviews/page.tsx */
(function () {
let filter = 'pending'

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      render()
      window.addEventListener('storage', render)
      setInterval(() => {
        if (!document.hidden) render()
      }, 8000)
    }

    const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n))

    function list() {
      const all = KapeTa.reviewsOfShop(null)
      if (filter === 'pending') return all.filter((r) => r.deleteRequest?.status === 'pending')
      if (filter === 'denied') return all.filter((r) => r.deleteRequest?.status === 'denied')
      return all.filter((r) => r.deleteRequest)
    }

    function render() {
      // Keep typing/scroll when the page refreshes by itself
      if (document.activeElement?.closest?.('.admin-review')) return
      const page = More.take(`admin-reviews:${filter}`, list(), 5)
      const rows = page.items
      const pending = KapeTa.pendingReviewRemovals().length

      document.getElementById('app').innerHTML = AdminUI.shell('reviews', {
        title: 'Reviews',
        subtitle: 'Cafés can ask to remove a review. You decide.',
        content: `
          <div class="chips" style="margin-bottom:.85rem">
            <button type="button" class="chip ${filter === 'pending' ? 'active' : ''}" data-f="pending">Waiting${pending ? ` (${pending})` : ''}</button>
            <button type="button" class="chip ${filter === 'denied' ? 'active' : ''}" data-f="denied">Kept</button>
            <button type="button" class="chip ${filter === 'all' ? 'active' : ''}" data-f="all">All requests</button>
          </div>
          ${rows.length ? rows.map((r) => `
            <article class="cart-group admin-review">
              <div class="row-between">
                <div>
                  <div style="font-weight:800">${KapeTa.escape(r.shopName || 'Café')}</div>
                  <div class="text-sm muted">${KapeTa.formatWhen(r.at)} · order ${KapeTa.escape(r.orderId)}</div>
                </div>
                <span class="text-sm" style="color:var(--accent);font-weight:800;letter-spacing:.08em">${stars(r.rating)}</span>
              </div>
              <p style="margin:.6rem 0 0">${r.text ? KapeTa.escape(r.text) : '<span class="muted">No comment, just stars.</span>'}</p>
              <p class="text-sm" style="margin:.6rem 0 0"><strong>Café's reason:</strong> ${r.deleteRequest?.reason ? KapeTa.escape(r.deleteRequest.reason) : '<span class="muted">Not given</span>'}</p>
              ${r.deleteRequest?.status === 'pending' ? `
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:.55rem;margin-top:.85rem">
                  <button type="button" class="btn btn-danger" data-approve="${KapeTa.escape(r.orderId)}">Remove for good</button>
                  <button type="button" class="btn btn-soft" data-deny="${KapeTa.escape(r.orderId)}">Keep review</button>
                </div>` : `<p class="text-sm muted" style="margin:.6rem 0 0">You kept this review.</p>`}
            </article>`).join('') : `
            <div class="empty-panel">
              <p class="font-bold" style="margin:0">${filter === 'pending' ? 'No requests waiting' : 'Nothing here'}</p>
              <p class="muted text-sm" style="margin:.3rem 0 0">When a café asks to remove a review it shows up here.</p>
            </div>`}
          ${More.html(page, 'requests')}
        `,
      })
      AdminUI.bindShell()
      More.bind(document.getElementById('app'), render)

      document.querySelectorAll('[data-f]').forEach((c) => {
        c.onclick = () => {
          filter = c.dataset.f
          render()
        }
      })
      document.querySelectorAll('[data-approve]').forEach((b) => {
        b.onclick = () => {
          if (!confirm('Remove this review for good? Customers will no longer see it and it stops counting in the café rating.')) return
          try {
            KapeTa.resolveReviewRemoval(b.dataset.approve, true)
            KapeTa.snack('Review removed')
            render()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not remove')
          }
        }
      })
      document.querySelectorAll('[data-deny]').forEach((b) => {
        b.onclick = () => {
          try {
            KapeTa.resolveReviewRemoval(b.dataset.deny, false)
            KapeTa.snack('Review kept')
            render()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not update')
          }
        }
      })
    }

    boot()
})();
