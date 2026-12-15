/** Port of app/admin/shops/page.tsx */
(function () {
let query = ''
    let filter = 'all'

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      render()
    }

    function render() {
      const q = query.trim().toLowerCase()
      let shops = [...KapeTa.data.shops]
      if (filter === 'open') shops = shops.filter((s) => s.open)
      if (filter === 'closed') shops = shops.filter((s) => !s.open)
      if (filter === 'approved') shops = shops.filter((s) => KapeTa.isShopApprovedForCustomers(s.id))
      if (q) {
        shops = shops.filter((s) =>
          [s.name, s.area, s.address, s.description].some((v) => String(v || '').toLowerCase().includes(q))
        )
      }
      shops.sort((a, b) => a.name.localeCompare(b.name))

      document.getElementById('app').innerHTML = AdminUI.shell('shops', {
        title: 'All shops',
        subtitle: 'Search, open, and edit',
        content: `
          <input class="input" id="q" value="${KapeTa.escape(query)}" placeholder="Search shops" autocomplete="off" />
          <div class="chips" style="margin:.75rem 0">
            <button type="button" class="chip ${filter === 'all' ? 'active' : ''}" data-f="all">All</button>
            <button type="button" class="chip ${filter === 'approved' ? 'active' : ''}" data-f="approved">Approved</button>
            <button type="button" class="chip ${filter === 'open' ? 'active' : ''}" data-f="open">Open</button>
            <button type="button" class="chip ${filter === 'closed' ? 'active' : ''}" data-f="closed">Closed</button>
          </div>
          <div id="list">
            ${shops.map((s) => {
              const acc = KapeTa.listStoreAccounts().find((a) => a.shopId === s.id)
              const st = acc ? KapeTa.accountStatus(acc) : 'seed'
              return `
                <a class="settings-row" href="/admin/shop?id=${encodeURIComponent(s.id)}" style="text-decoration:none;margin-bottom:.55rem">
                  <div>
                    <strong>${KapeTa.escape(s.name)}</strong>
                    <div class="hint">${KapeTa.escape(s.area)} · ${s.open ? 'Open' : 'Closed'} · ${st}</div>
                  </div>
                  <span class="chev">›</span>
                </a>`
            }).join('') || `<div class="empty-panel"><p class="font-bold" style="margin:0">No shops match</p></div>`}
          </div>
        `,
      })
      AdminUI.bindShell()
      document.getElementById('q').oninput = (e) => {
        query = e.target.value
        render()
        const input = document.getElementById('q')
        if (input) {
          input.focus()
          const len = input.value.length
          input.setSelectionRange(len, len)
        }
      }
      document.querySelectorAll('[data-f]').forEach((c) => {
        c.onclick = () => { filter = c.dataset.f; render() }
      })
    }

    boot()
})();
