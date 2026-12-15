/** Port of app/owner/announcements/page.tsx */
(function () {
function render() {
      const shop = KapeTa.shop(KapeTa.getOwnerShopId())
      if (!shop) return
      KapeTa.markShopMessagesRead(shop.id)
      OwnerUI.paintNotices()
      const all = KapeTa.messagesForShop(shop.id)
      const page = More.take('partner-notices', all, 8)
      const shown = page.items

      document.getElementById('app').innerHTML = OwnerUI.shell('notices', {
        title: 'Announcements',
        subtitle: KapeTa.escape(shop.name),
        lead: 'Messages from KapeTa. Read them here. There is no reply.',
        content: `
          ${shown.length ? shown.map((m) => `
            <article class="pt-panel" style="margin-bottom:.7rem">
              <div class="row-between" style="gap:.6rem">
                <strong>${KapeTa.escape(m.title)}</strong>
                <span class="pt-tag">${KapeTa.formatWhen(m.createdAt)}</span>
              </div>
              <p style="margin:.55rem 0 0;white-space:pre-wrap">${KapeTa.escape(m.body)}</p>
            </article>
          `).join('') : `
            <div class="empty-panel">
              <p class="font-bold" style="margin:0">No announcements yet</p>
              <p class="muted text-sm" style="margin:.3rem 0 0">When KapeTa sends a notice, it shows up here.</p>
            </div>`}
          ${More.html(page, 'announcements')}
        `,
      })
      OwnerUI.bindShell()
      More.bind(document.getElementById('app'), render)
    }

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireOwner()) return
      render()
      OwnerUI.live(render, ['kapeta-admin-messages'])
    }
    boot()
})();
