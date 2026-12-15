/** Port of app/admin/recovery/page.tsx */
(function () {
async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      render()
      // New numbers appear as Partners request them. Re-render only when the list changes
      // (so a tap on Approve is never lost), plus a slow refresh for the countdowns.
      let sig = listSignature()
      setInterval(() => {
        const next = listSignature()
        if (next !== sig) {
          sig = next
          render()
        }
      }, 2000)
      setInterval(render, 15000)
    }

    function listSignature() {
      return KapeTa.listPendingRecoveries().map((r) => r.id).join(',')
    }

    function minutesLeft(iso) {
      const ms = new Date(iso).getTime() - Date.now()
      return KapeTa.formatCountdown(Math.max(0, ms))
    }

    function render() {
      const list = KapeTa.listPendingRecoveries()
      const scroll = window.scrollY
      document.getElementById('app').innerHTML = AdminUI.shell('recovery', {
        title: 'Recovery',
        subtitle: 'Partners who forgot their password',
        content: `
          <div class="cart-group" style="margin-bottom:.85rem">
            <p style="margin:0;font-weight:700">How it works</p>
            <p class="muted text-sm" style="margin:.35rem 0 0">
              Ask the Partner for the number on their screen. Match the store, then tap <strong>Approve</strong>.
              They set their own new password. You never see the password.
            </p>
          </div>
          <div id="list">
            ${list.length ? list.map((r) => {
              const acc = KapeTa.getStoreAccount(r.storeId)
              return `
                <article class="cart-group" style="padding-bottom:1rem">
                  <div class="row-between">
                    <div>
                      <div style="font-weight:800">${KapeTa.escape(acc?.shopName || r.storeId)}</div>
                      <div class="text-sm muted">Store ID: ${KapeTa.escape(r.storeId)}</div>
                    </div>
                    <span class="pill pill-warn">${minutesLeft(r.expiresAt)} left</span>
                  </div>
                  <div class="recovery-number" aria-label="Recovery number">${KapeTa.formatRecoveryNumber(r.number)}</div>
                  <p class="text-sm muted" style="margin:0 0 .75rem;text-align:center">Requested ${KapeTa.formatWhen(r.createdAt)}</p>
                  <button type="button" class="btn btn-go btn-block" data-approve="${r.id}">Approve</button>
                </article>`
            }).join('') : `
              <div class="empty-panel">
                <p class="font-bold" style="margin:0">No recovery requests</p>
                <p class="muted text-sm">When a Partner taps Forgot password, their number shows up here.</p>
              </div>`}
          </div>
        `,
      })
      AdminUI.bindShell()
      window.scrollTo(0, scroll)

      document.querySelectorAll('[data-approve]').forEach((btn) => {
        btn.onclick = () => {
          try {
            const req = KapeTa.approveRecovery(btn.dataset.approve)
            const acc = KapeTa.getStoreAccount(req.storeId)
            KapeTa.snack(`Approved ${acc?.shopName || req.storeId}. Partner can set a new password now.`)
            render()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not approve')
            render()
          }
        }
      })
    }

    boot()
})();
