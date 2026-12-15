/** Port of app/admin/orders/page.tsx */
(function () {
let filter = 'all'

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      render()
    }

    function render() {
      let orders = KapeTa.platformOrders()
      if (filter !== 'all') orders = orders.filter((o) => o.status === filter)
      const page = More.take(`admin-orders:${filter}`, orders, 10)

      document.getElementById('app').innerHTML = AdminUI.shell('orders', {
        title: 'Orders',
        subtitle: 'Platform view (read-focused)',
        content: `
          <div class="chips" style="margin-bottom:.85rem">
            ${['all', 'placed', 'preparing', 'ready', 'completed', 'cancelled'].map((f) =>
              `<button type="button" class="chip ${filter === f ? 'active' : ''}" data-f="${f}">${f === 'all' ? 'All' : KapeTa.statusLabel(f)}</button>`
            ).join('')}
          </div>
          ${page.items.map((o) => `
            <article class="cart-group" style="padding:.9rem 1rem">
              <div class="row-between">
                <div>
                  <div style="font-weight:800">${KapeTa.escape(o.shopName)} · ${KapeTa.escape(o.code)}</div>
                  <div class="text-sm muted">${KapeTa.escape(o.customerName)} · ${KapeTa.formatWhen(o.createdAt)}${o.source === 'counter' ? ' · Counter' : ''}</div>
                </div>
                <span class="pill ${
                  o.status === 'cancelled' ? 'pill-danger'
                  : o.status === 'completed' ? 'pill-success'
                  : o.status === 'ready' ? 'pill-go'
                  : o.status === 'preparing' ? 'pill-warn'
                  : 'pill-soft'
                }">${KapeTa.statusLabel(o.status)}</span>
              </div>
              <div class="row-between mt-2">
                <span class="text-sm muted">${o.itemCount} item${o.itemCount === 1 ? '' : 's'}</span>
                <strong>${KapeTa.peso(o.subtotal)}</strong>
              </div>
            </article>
          `).join('') || `<div class="empty-panel"><p class="font-bold" style="margin:0">No orders</p></div>`}
          ${More.html(page, 'orders')}
        `,
      })
      AdminUI.bindShell()
      More.bind(document.getElementById('app'), render)
      document.querySelectorAll('[data-f]').forEach((c) => {
        c.onclick = () => { filter = c.dataset.f; render() }
      })
    }

    boot()
})();
