/** Port of app/owner/orders/page.tsx */
(function () {
const FILTERS = [
  ['active', 'Active', (o) => ['placed', 'preparing', 'ready'].includes(o.status)],
  ['placed', 'To pay', (o) => o.status === 'placed'],
  ['preparing', 'Preparing', (o) => o.status === 'preparing'],
  ['ready', 'Ready', (o) => o.status === 'ready'],
  ['history', 'History', (o) => ['completed', 'cancelled'].includes(o.status)],
]


    let filter = sessionStorage.getItem('kapeta-orders-filter') || 'active'

    function render() {
      const shop = KapeTa.shop(KapeTa.getOwnerShopId())
      if (!shop) return
      const orders = KapeTa.ordersForShop(shop.id)
      const current = FILTERS.find((f) => f[0] === filter) || FILTERS[0]
      let all = orders.filter(current[2])
      // Drinks being made and orders ready are listed in queue order, so the next number to call is on top
      if (current[0] === 'preparing' || current[0] === 'ready') all = [...all].sort((a, b) => KapeTa.byQueue(a, b))
      // Waiting / preparing / ready must always be fully visible; only the long ones are folded
      const page = More.take(`orders:${current[0]}`, all, current[0] === 'history' ? 10 : 1000)
      const shown = page.items
      const empty = {
        active: ['Nothing active right now', 'New orders from customers show up here automatically.'],
        placed: ['No orders waiting', 'New orders wait here until the payment is confirmed. Cash and card: press Payment received. E-wallet: check the screenshot.'],
        preparing: ['Nothing is being prepared', 'Orders move here once the payment is confirmed.'],
        ready: ['Nothing is waiting for pickup', 'Mark an order Ready when the drink is done.'],
        history: ['No past orders yet', 'Completed and cancelled orders are kept here.'],
      }[current[0]]

      document.getElementById('app').innerHTML = OwnerUI.shell('orders', {
        title: 'Orders',
        lead: 'Orders your customers placed from the app. Open one to confirm the payment, then prepare it. The customer’s order updates by itself.',
        subtitle: KapeTa.escape(shop.name),
        content: `
          <div class="chips" role="tablist" aria-label="Order filter">
            ${FILTERS.map(([id, label, fn]) => {
              const n = orders.filter(fn).length
              return `<button type="button" role="tab" class="chip ${id === current[0] ? 'active' : ''}" data-filter="${id}" aria-selected="${id === current[0]}">${label}${n ? `<span class="count">${n}</span>` : ''}</button>`
            }).join('')}
          </div>
          <div class="pt-list">
            ${shown.length
              ? shown.map((o) => OwnerUI.orderRow(o)).join('')
              : `<div class="empty-panel"><p class="font-bold" style="margin:0">${empty[0]}</p><p class="muted text-sm" style="margin:.3rem 0 1rem">${empty[1]}</p><a class="btn btn-primary btn-sm" href="/owner/counter">Open counter</a></div>`}
          </div>
          ${More.html(page, 'orders')}
        `,
      })
      OwnerUI.bindShell()
      More.bind(document.getElementById('app'), render)
      document.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.onclick = () => {
          filter = btn.dataset.filter
          sessionStorage.setItem('kapeta-orders-filter', filter)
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
