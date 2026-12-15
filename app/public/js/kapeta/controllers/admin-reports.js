/** Port of app/admin/reports/page.tsx */
(function () {
async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      const s = KapeTa.adminStats()
      const orders = KapeTa.platformOrders().filter((o) => o.status === 'completed')
      const byShop = {}
      for (const o of orders) {
        byShop[o.shopId] = byShop[o.shopId] || { name: o.shopName, total: 0, count: 0 }
        byShop[o.shopId].total += o.subtotal || 0
        byShop[o.shopId].count += 1
      }
      const rows = Object.values(byShop).sort((a, b) => b.total - a.total)
      const max = Math.max(1, ...rows.map((r) => r.total))

      document.getElementById('app').innerHTML = AdminUI.shell('reports', {
        title: 'Reports',
        subtitle: 'Simple platform snapshot',
        content: `
          <div class="admin-stat-grid">
            <div class="admin-stat"><span class="muted text-sm">Pending</span><strong>${s.pending}</strong></div>
            <div class="admin-stat"><span class="muted text-sm">Approved</span><strong>${s.approved}</strong></div>
            <div class="admin-stat"><span class="muted text-sm">Completed orders</span><strong>${orders.length}</strong></div>
            <div class="admin-stat"><span class="muted text-sm">Unread notices</span><strong>${s.unreadOut}</strong></div>
          </div>
          <section class="cart-group">
            <div style="font-weight:800;margin-bottom:.65rem">Sales by shop (completed)</div>
            ${rows.length ? rows.map((r) => `
              <div style="margin-bottom:.75rem">
                <div class="row-between">
                  <span style="font-weight:700">${KapeTa.escape(r.name)}</span>
                  <span>${KapeTa.peso(r.total)} · ${r.count}</span>
                </div>
                <div class="sales-bar mt-2"><span style="width:${Math.round((r.total / max) * 100)}%"></span></div>
              </div>
            `).join('') : `<p class="muted text-sm" style="margin:0">No completed orders yet.</p>`}
          </section>
        `,
      })
      AdminUI.bindShell()
    }
    boot()
})();
