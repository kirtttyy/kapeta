/** Port of app/admin/page.tsx */
(function () {
async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      const s = KapeTa.adminStats()
      const pending = KapeTa.pendingStoreAccounts().slice(0, 4)
      const activity = KapeTa.getAdminActivity().slice(0, 5)

      document.getElementById('app').innerHTML = AdminUI.shell('home', {
        title: 'Home',
        subtitle: 'Watch the platform. Approve, suspend, and message cafés. Their menu and counter stay theirs.',
        content: `
          <div class="admin-stat-grid">
            <div class="admin-stat"><span class="muted text-sm">Pending</span><strong>${s.pending}</strong></div>
            <div class="admin-stat"><span class="muted text-sm">Live shops</span><strong>${s.live}</strong></div>
            <div class="admin-stat"><span class="muted text-sm">Open now</span><strong>${s.openNow}</strong></div>
            <div class="admin-stat"><span class="muted text-sm">Active orders</span><strong>${s.activeOrders}</strong></div>
          </div>

          <section class="cart-group">
            <div class="row-between" style="margin-bottom:.55rem">
              <div style="font-weight:800">Needs approval</div>
              <a class="btn btn-ghost btn-sm" href="/admin/approvals">See all</a>
            </div>
            ${pending.length ? pending.map((a) => `
              <div class="row-between" style="padding:.45rem 0;border-bottom:1px solid var(--line)">
                <div>
                  <div style="font-weight:700">${KapeTa.escape(a.shopName || a.storeId)}</div>
                  <div class="text-sm muted">${KapeTa.escape(a.area || '')} · ${KapeTa.formatWhen(a.createdAt)}</div>
                </div>
                <span class="pill pill-warn">pending</span>
              </div>
            `).join('') : `<p class="muted text-sm" style="margin:0">No pending shops. Nice and clear.</p>`}
            <a class="btn btn-primary btn-block mt-3" href="/admin/approvals">Review approvals</a>
          </section>

          <section class="cart-group">
            <div style="font-weight:800;margin-bottom:.55rem">Recent activity</div>
            ${activity.length ? activity.map((e) => `
              <div style="padding:.4rem 0;border-bottom:1px solid var(--line)">
                <div class="text-sm" style="font-weight:600">${KapeTa.escape(e.text)}</div>
                <div class="text-sm muted">${KapeTa.formatWhen(e.createdAt)}</div>
              </div>
            `).join('') : `<p class="muted text-sm" style="margin:0">Approvals and messages show up here.</p>`}
            <a class="btn btn-ghost btn-block mt-3" href="/admin/activity">Full activity</a>
          </section>

          <section class="cart-group" style="padding-bottom:1rem">
            <a class="btn btn-soft btn-block" href="/admin/announcements">Message a shop</a>
            <a class="btn btn-ghost btn-block mt-2" href="/admin/shops">Browse all shops</a>
          </section>
        `,
      })
      AdminUI.bindShell()
    }
    boot()
})();
