/** Port of app/admin/approvals/page.tsx */
(function () {
let filter = 'pending'

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      render()
    }

    function openConfirm({ title, text, confirmLabel, danger, onConfirm }) {
      const dialog = document.getElementById('confirmDialog')
      const backdrop = document.getElementById('confirmBackdrop')
      dialog.innerHTML = `
        <h2 class="display" style="margin:0 0 .4rem;font-size:1.35rem">${title}</h2>
        <p class="muted text-sm" style="margin:0 0 .85rem">${text}</p>
        <label class="field-label" for="rejectReason">Reason <span class="muted">(optional)</span></label>
        <input class="input" id="rejectReason" placeholder="Short note for the record" maxlength="200" />
        <div class="owner-confirm-actions">
          <button type="button" class="btn btn-ghost" id="confirmNo">Back</button>
          <button type="button" class="btn ${danger ? 'btn-danger-solid' : 'btn-go'}" id="confirmYes">${confirmLabel}</button>
        </div>`
      backdrop.classList.add('show')
      dialog.classList.add('show')
      document.getElementById('confirmNo').onclick = closeConfirm
      backdrop.onclick = closeConfirm
      document.getElementById('confirmYes').onclick = () => {
        const reason = document.getElementById('rejectReason')?.value || ''
        onConfirm?.(reason)
      }
    }

    function closeConfirm() {
      document.getElementById('confirmBackdrop').classList.remove('show')
      document.getElementById('confirmDialog').classList.remove('show')
    }

    function render() {
      const accounts = KapeTa.listStoreAccounts().filter((a) => {
        const s = KapeTa.accountStatus(a)
        if (filter === 'all') return true
        return s === filter
      })

      document.getElementById('app').innerHTML = AdminUI.shell('approvals', {
        title: 'Approvals',
        subtitle: 'Who may sell on KapeTa',
        content: `
          <div class="chips" style="margin-bottom:.85rem">
            <button type="button" class="chip ${filter === 'pending' ? 'active' : ''}" data-f="pending">Pending</button>
            <button type="button" class="chip ${filter === 'all' ? 'active' : ''}" data-f="all">All</button>
            <button type="button" class="chip ${filter === 'approved' ? 'active' : ''}" data-f="approved">Approved</button>
            <button type="button" class="chip ${filter === 'rejected' ? 'active' : ''}" data-f="rejected">Rejected</button>
          </div>
          <div id="list"></div>
        `,
      })
      AdminUI.bindShell()

      document.querySelectorAll('[data-f]').forEach((c) => {
        c.onclick = () => { filter = c.dataset.f; render() }
      })

      const box = document.getElementById('list')
      if (!accounts.length) {
        box.innerHTML = `<div class="empty-panel"><p class="font-bold" style="margin:0">Nothing here</p><p class="muted text-sm">No ${filter} shops.</p></div>`
        return
      }

      box.innerHTML = accounts.map((a) => {
        const status = KapeTa.accountStatus(a)
        const shop = KapeTa.shop(a.shopId)
        return `
          <article class="cart-group" style="padding-bottom:1rem">
            <div class="row-between">
              <div>
                <div style="font-weight:800">${KapeTa.escape(a.shopName || a.storeId)}</div>
                <div class="text-sm muted">Store ID: ${KapeTa.escape(a.storeId)}</div>
              </div>
              <span class="pill ${AdminUI.accountPill(status)}">${status}</span>
            </div>
            <p class="text-sm muted" style="margin:.55rem 0 0">
              ${a.ownerName ? `Owner: ${KapeTa.escape(a.ownerName)}` : ''}${a.phone ? ` · ${KapeTa.escape(a.phone)}` : ''}
            </p>
            <p class="text-sm muted" style="margin:.25rem 0 0">
              ${KapeTa.escape(a.area || shop?.area || '')}${a.address || shop?.address ? ` · ${KapeTa.escape(a.address || shop?.address || '')}` : ''}
            </p>
            ${a.rejectReason ? `<p class="text-sm" style="margin:.45rem 0 0;color:var(--danger)">Reason: ${KapeTa.escape(a.rejectReason)}</p>` : ''}
            <p class="text-sm muted" style="margin:.25rem 0 0">Registered ${KapeTa.formatWhen(a.createdAt)}</p>
            <div style="display:grid;gap:.55rem;margin-top:.85rem">
              ${a.shopId ? `<a class="btn btn-soft btn-block" href="/admin/shop?id=${encodeURIComponent(a.shopId)}">Open / edit shop</a>` : ''}
              ${status === 'pending' ? `
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:.55rem">
                  <button type="button" class="btn btn-go" data-approve="${a.storeId}">Approve</button>
                  <button type="button" class="btn btn-danger" data-reject="${a.storeId}">Reject</button>
                </div>
              ` : status === 'rejected' ? `
                <button type="button" class="btn btn-go btn-block" data-approve="${a.storeId}">Approve anyway</button>
              ` : `
                <button type="button" class="btn btn-danger btn-block" data-reject="${a.storeId}">Suspend</button>
              `}
            </div>
          </article>`
      }).join('')

      box.querySelectorAll('[data-approve]').forEach((btn) => {
        btn.onclick = () => {
          try {
            KapeTa.approveStore(btn.dataset.approve)
            KapeTa.snack('Shop approved')
            render()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not approve')
          }
        }
      })
      box.querySelectorAll('[data-reject]').forEach((btn) => {
        btn.onclick = () => {
          openConfirm({
            title: 'Suspend this shop?',
            text: 'Partner login blocked and shop closed for customers.',
            confirmLabel: 'Yes, suspend',
            danger: true,
            onConfirm: (reason) => {
              try {
                KapeTa.rejectStore(btn.dataset.reject, reason)
                KapeTa.snack('Shop suspended')
                closeConfirm()
                render()
              } catch (err) {
                KapeTa.snack(err.message || 'Could not suspend')
              }
            },
          })
        }
      })
    }

    boot()
})();
