/** Port of app/admin/activity/page.tsx */
(function () {
function render() {
      const list = KapeTa.getAdminActivity()
      const page = More.take('admin-activity', list, 10)
      document.getElementById('app').innerHTML = AdminUI.shell('activity', {
        title: 'Activity',
        subtitle: 'Approvals, edits, and messages',
        content: list.length ? `${page.items.map((e) => `
          <div class="cart-group" style="padding:.85rem 1rem">
            <div style="font-weight:700">${KapeTa.escape(e.text)}</div>
            <div class="text-sm muted">${KapeTa.escape(e.type)} · ${KapeTa.formatWhen(e.createdAt)}</div>
          </div>
        `).join('')}${More.html(page, 'entries')}` : `<div class="empty-panel"><p class="font-bold" style="margin:0">No activity yet</p><p class="muted text-sm">Approve a shop or send a message to start the log.</p></div>`,
      })
      AdminUI.bindShell()
      More.bind(document.getElementById('app'), render)
    }

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      render()
    }
    boot()
})();
