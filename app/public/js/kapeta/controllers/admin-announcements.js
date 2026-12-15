/** Port of app/admin/announcements/page.tsx */
(function () {
async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      render()
    }

    function render() {
      const shops = KapeTa.data.shops.filter((s) => KapeTa.isShopApprovedForCustomers(s.id))
      const recentAll = KapeTa.getAdminMessages().slice(0, 20)
      const page = More.take('admin-notices', recentAll, 5)
      const recent = page.items

      document.getElementById('app').innerHTML = AdminUI.shell('announcements', {
        title: 'Announcements',
        subtitle: 'One-way notices. Partners see them in Announcements. They cannot reply.',
        content: `
          <section class="cart-group">
            <div style="font-weight:800;margin-bottom:.35rem">Send notice</div>
            <p class="muted text-sm" style="margin:0 0 .75rem">The café sees this in Announcements, and as a popup if they are already signed in. They cannot reply.</p>
            <label class="field-label" for="shopId">Shop</label>
            <select class="input" id="shopId">
              <option value="__all__">All approved shops</option>
              ${shops.map((s) => `<option value="${s.id}">${KapeTa.escape(s.name)}</option>`).join('')}
            </select>
            <label class="field-label" for="title">Title</label>
            <input class="input" id="title" placeholder="e.g. System notice" maxlength="80" />
            <label class="field-label" for="body">Message</label>
            <textarea class="input textarea" id="body" rows="4" maxlength="500" placeholder="Write a short notice for the shop"></textarea>
            <button class="btn btn-warn btn-block mt-3" type="button" id="send">Send</button>
          </section>

          <section class="cart-group">
            <div style="font-weight:800;margin-bottom:.55rem">Recent notices</div>
            ${recent.length ? recent.map((m) => `
              <div style="padding:.55rem 0;border-bottom:1px solid var(--line)">
                <div class="row-between">
                  <strong>${KapeTa.escape(m.title)}</strong>
                  <span class="pill ${m.readAt ? 'pill-soft' : 'pill-warn'}">${m.readAt ? 'Read' : 'Unread'}</span>
                </div>
                <div class="text-sm muted">${KapeTa.escape(m.shopName)} · ${KapeTa.formatWhen(m.createdAt)}</div>
                <p class="text-sm" style="margin:.35rem 0 0">${KapeTa.escape(m.body)}</p>
              </div>
            `).join('') : `<p class="muted text-sm" style="margin:0">No notices yet.</p>`}
            ${More.html(page, 'notices')}
          </section>
        `,
      })
      AdminUI.bindShell()
      More.bind(document.getElementById('app'), () => {
        // keep what was typed in the form
        const keep = ['shopId', 'title', 'body'].map((id) => document.getElementById(id)?.value ?? '')
        render()
        ;['shopId', 'title', 'body'].forEach((id, i) => { const el = document.getElementById(id); if (el) el.value = keep[i] })
      })
      document.getElementById('send').onclick = () => {
        try {
          const shopId = document.getElementById('shopId').value
          const title = document.getElementById('title').value
          const body = document.getElementById('body').value
          if (shopId === '__all__') {
            const n = KapeTa.broadcastAdminMessage({ title, body }).length
            KapeTa.snack(`Sent to ${n} shop${n === 1 ? '' : 's'}`)
          } else {
            KapeTa.sendAdminMessage({ shopId, title, body })
            KapeTa.snack('Notice sent')
          }
          document.getElementById('title').value = ''
          document.getElementById('body').value = ''
          render()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not send')
        }
      }
    }

    boot()
})();
