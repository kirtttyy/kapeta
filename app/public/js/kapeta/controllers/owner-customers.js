/** Port of app/owner/customers/page.tsx */
(function () {
let sort = 'spend'

    /** Group this café's app orders by customer (account), the way the customer's Coffee Passport counts visits. */
    function people(orders) {
      const map = new Map()
      for (const o of orders) {
        if (o.source === 'counter') continue
        const key = KapeTa.passportKey(o) || `${o.customerName || 'Customer'}`
        const p = map.get(key) || { key, name: o.customerName || 'Customer', photo: o.cust?.photo || '', orders: 0, visits: 0, spent: 0, last: '', first: o.createdAt }
        p.orders += 1
        if (o.status === 'completed') {
          p.visits += 1
          p.spent += Number(o.subtotal) || 0
        }
        if (String(o.createdAt) > String(p.last)) {
          p.last = o.createdAt
          p.name = o.customerName || p.name
          p.photo = o.cust?.photo || p.photo
        }
        if (String(o.createdAt) < String(p.first)) p.first = o.createdAt
        map.set(key, p)
      }
      return [...map.values()]
    }

    function render() {
      const shop = KapeTa.shop(KapeTa.getOwnerShopId())
      if (!shop) return
      const orders = KapeTa.ordersForShop(shop.id)
      const all = people(orders)
      const regulars = all.filter((p) => p.visits >= 3)
      const repeat = all.filter((p) => p.visits >= 2)
      const pp = KapeTa.shopPassport(shop)
      for (const p of all) p.stamps = pp.on ? KapeTa.passportStamps(shop.id, p.key).length : 0
      const ready = all.filter((p) => pp.on && p.stamps >= pp.goal)
      const walkins = orders.filter((o) => o.source === 'counter' && o.status === 'completed').length
      const weekAgo = Date.now() - 7 * 86400000
      const fresh = all.filter((p) => new Date(p.first).getTime() >= weekAgo)
      const rows = [...all].sort((a, b) =>
        sort === 'recent' ? String(b.last).localeCompare(String(a.last)) : sort === 'visits' ? b.visits - a.visits || b.spent - a.spent : b.spent - a.spent
      )
      // Someone with a reward waiting is never hidden behind "See more"
      if (pp.on) rows.sort((a, b) => Number(b.stamps >= pp.goal) - Number(a.stamps >= pp.goal))
      const page = More.take(`customers:${sort}`, rows, 10)

      document.getElementById('app').innerHTML = OwnerUI.shell('customers', {
        title: 'Customers',
        lead: pp.on
          ? `People who ordered from your café through the app. Every ${pp.goal} orders earns "${KapeTa.escape(pp.reward)}". Tap Redeem when they claim it.`
          : 'People who ordered from your café through the app. You can turn on a Coffee Passport in Settings to reward regulars.',
        subtitle: `${KapeTa.escape(shop.name)} · people who ordered ahead`,
        content: `
          <div class="pt-stats">
            <div class="pt-stat"><span>Customers</span><strong>${all.length}</strong><small>${fresh.length} new this week</small></div>
            ${pp.on
              ? `<div class="pt-stat"><span>Rewards ready</span><strong>${ready.length}</strong><small>${KapeTa.escape(pp.reward)}</small></div>`
              : `<div class="pt-stat"><span>Walk-ins</span><strong>${walkins}</strong><small>Served at the counter</small></div>`}
            <div class="pt-stat"><span>Coming back</span><strong>${repeat.length}</strong><small>2+ pickups</small></div>
            <div class="pt-stat"><span>Regulars</span><strong>${regulars.length}</strong><small>3+ pickups</small></div>
          </div>

          <div class="pt-section" style="margin-top:1.9rem">
            <div><h2>Your people</h2></div>
          </div>
          ${all.length ? `
            <div class="chips">
              ${[['spend', 'Top spenders'], ['visits', 'Most visits'], ['recent', 'Latest']]
                .map(([id, label]) => `<button type="button" class="chip ${sort === id ? 'active' : ''}" data-sort="${id}">${label}</button>`)
                .join('')}
            </div>` : ''}
          <div class="pt-list">
            ${rows.length
              ? page.items.map((p) => `
                <div class="pt-person">
                  <span class="pt-person-ava">${p.photo ? `<img src="${KapeTa.escape(p.photo)}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover" />` : KapeTa.escape((p.name || '?').trim().slice(0, 1).toUpperCase())}</span>
                  <div style="min-width:0">
                    <strong>${KapeTa.escape(p.name)} ${p.visits >= 3 ? `<span class="pt-tag is-accent" style="margin-left:.3rem">${Cx.i('award')}Regular</span>` : p.visits === 0 ? '<span class="pt-tag" style="margin-left:.3rem">First order</span>' : ''}</strong>
                    <small>${p.visits} pickup${p.visits === 1 ? '' : 's'} · last order ${OwnerUI.ago(p.last)}${pp.on ? ` · Passport ${Math.min(p.stamps, pp.goal)}/${pp.goal}` : ''}</small>
                  </div>
                  <div class="pt-person-end">
                    ${pp.on && p.stamps >= pp.goal
                      ? `<button type="button" class="btn btn-primary btn-sm" data-redeem="${KapeTa.escape(p.key)}">Redeem</button>`
                      : `<b>${KapeTa.peso(p.spent)}</b><small>spent</small>`}
                  </div>
                </div>`).join('')
              : `<div class="empty-panel"><p class="font-bold" style="margin:0">No customers yet</p><p class="muted text-sm" style="margin:.3rem 0 1rem">Share your café page so people can order ahead.</p><a class="btn btn-primary btn-sm" href="/owner/share">Get your QR</a></div>`}
          </div>
          ${More.html(page, 'people')}
          <p class="k-fine">Names and photos come from each customer’s account. Phone numbers and exact locations stay private.</p>
        `,
      })
      OwnerUI.bindShell()
      OwnerUI.bindPassport(document.getElementById('app'), shop, render)
      More.bind(document.getElementById('app'), render)
      document.querySelectorAll('[data-sort]').forEach((b) => {
        b.onclick = () => {
          sort = b.dataset.sort
          render()
        }
      })
    }

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireOwner()) return
      render()
      OwnerUI.live(render, ['kapeta-orders'])
    }
    boot()
})();
