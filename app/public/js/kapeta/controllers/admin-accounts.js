/** Port of app/admin/accounts/page.tsx */
(function () {
async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      render()
    }

    function render() {
      const accounts = KapeTa.listStoreAccounts()
      document.getElementById('app').innerHTML = AdminUI.shell('accounts', {
        title: 'Accounts',
        subtitle: 'Store IDs and access',
        content: accounts.map((a) => {
          const status = KapeTa.accountStatus(a)
          return `
            <article class="cart-group" style="padding-bottom:1rem">
              <div class="row-between">
                <div>
                  <div style="font-weight:800">${KapeTa.escape(a.shopName || a.storeId)}</div>
                  <div class="text-sm muted">ID: ${KapeTa.escape(a.storeId)}</div>
                </div>
                <span class="pill ${AdminUI.accountPill(status)}">${status}</span>
              </div>
              <p class="text-sm muted" style="margin:.45rem 0 0">${KapeTa.escape(a.ownerName || '—')}${a.phone ? ` · ${KapeTa.escape(a.phone)}` : ''}</p>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:.55rem;margin-top:.65rem">
                ${a.shopId ? `<a class="btn btn-ghost btn-block" href="/admin/shop?id=${encodeURIComponent(a.shopId)}">Edit shop</a>` : `<span></span>`}
                ${status === 'approved'
                  ? `<button type="button" class="btn btn-danger btn-block" data-rej="${a.storeId}">Suspend</button>`
                  : `<button type="button" class="btn btn-go btn-block" data-ok="${a.storeId}">Approve</button>`}
              </div>
            </article>`
        }).join('') || `<div class="empty-panel"><p class="font-bold" style="margin:0">No accounts yet</p></div>`,
      })
      AdminUI.bindShell()
      document.querySelectorAll('[data-ok]').forEach((btn) => {
        btn.onclick = () => {
          try {
            KapeTa.approveStore(btn.dataset.ok)
            KapeTa.snack('Approved')
            render()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not approve')
          }
        }
      })
      document.querySelectorAll('[data-rej]').forEach((btn) => {
        btn.onclick = () => {
          try {
            KapeTa.rejectStore(btn.dataset.rej, 'Suspended by admin')
            KapeTa.snack('Suspended')
            render()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not suspend')
          }
        }
      })
    }

    boot()
})();
