/** Port of app/owner/order/page.tsx */
(function () {
function render() {
      const shop = KapeTa.shop(KapeTa.getOwnerShopId())
      if (!shop) return

      const id = new URLSearchParams(location.search).get('id') || sessionStorage.getItem('kapeta-order-id') || ''
      if (id) sessionStorage.setItem('kapeta-order-id', id)
      const order = KapeTa.order(id)

      if (!order || order.shopId !== shop.id) {
        document.getElementById('app').innerHTML = OwnerUI.shell('orders', {
          title: 'Order',
          content: `<div class="empty-panel"><p class="font-bold" style="margin:0">Order not found</p><p class="muted text-sm" style="margin:.3rem 0 1rem">It may belong to another café.</p><a class="btn btn-primary btn-sm" href="/owner/orders">Back to orders</a></div>`,
        })
        OwnerUI.bindShell()
        return
      }

      const esc = (s) => KapeTa.escape(String(s ?? ''))
      const flow = ['placed', 'preparing', 'ready', 'completed']
      const closed = ['completed', 'cancelled'].includes(order.status)
      const pay = KapeTa.orderPayment(order)
      const awaiting = KapeTa.awaitingPayment(order)
      const dist = OwnerUI.distanceTag(order)
      const left = awaiting && pay.status !== 'review' ? KapeTa.qrRemainingMs(order) : 0
      const no = OwnerUI.queueNo(order)
      const ahead = OwnerUI.ahead(order)

      // The payment block: what the café has to do before it can start
      let payBlock = ''
      if (awaiting) {
        const name = KapeTa.payName(pay) || 'Payment'
        if (pay.status === 'review') {
          payBlock = `
            <div class="pt-payreview">
              <p class="pt-mini">${esc(name)} · screenshot from ${esc(order.customerName || 'the customer')}</p>
              ${pay.proof ? `<a class="pt-proof" href="${esc(pay.proof)}" target="_blank" rel="noopener" title="Open full size"><img src="${esc(pay.proof)}" alt="Payment screenshot" /></a>` : '<p class="muted text-sm">No image</p>'}
              ${pay.ref ? `<p class="text-sm" style="margin:.5rem 0 0"><span class="muted">Reference:</span> <strong>${esc(pay.ref)}</strong></p>` : ''}
              <p class="text-sm" style="margin:.3rem 0 0"><span class="muted">Amount to match:</span> <strong>${KapeTa.peso(order.subtotal)}</strong></p>
              <div class="pt-two">
                <button class="btn btn-success" type="button" id="payApprove">Approve and start</button>
                <button class="btn btn-ghost" type="button" id="payReject" style="color:var(--danger)">Turn down…</button>
              </div>
            </div>`
        } else if (pay.method === 'ewallet') {
          payBlock = `
            <div class="pt-payreview">
              <p class="pt-mini">${esc(name)} · waiting for the customer’s screenshot</p>
              ${pay.status === 'rejected' ? `<p class="text-sm" style="margin:0;color:var(--danger)">You turned this down: ${esc(pay.rejectReason || '')}</p>` : ''}
              <p class="text-sm muted" style="margin:.3rem 0 0">Cancels itself in <strong id="payLeft">${KapeTa.formatCountdown(left)}</strong> if nothing arrives.</p>
            </div>`
        } else {
          payBlock = `
            <div class="pt-payreview">
              <p class="pt-mini">${esc(name)} at the counter · ${KapeTa.peso(order.subtotal)}</p>
              <p class="text-sm muted" style="margin:0 0 .6rem">Take the payment, then press the button. The order moves to Preparing. Cancels itself in <strong id="payLeft">${KapeTa.formatCountdown(left)}</strong>.</p>
              <button class="btn btn-warn btn-block" type="button" id="payReceived">Payment received · start preparing</button>
            </div>`
        }
      }

      document.getElementById('app').innerHTML = OwnerUI.shell('orders', {
        title: no ? `${no} · ${esc(order.code)}` : esc(order.code),
        subtitle: `${esc(order.customerName || 'Customer')} · ${KapeTa.formatWhen(order.createdAt)}`,
        content: `
          <div class="owner-back-wrap">${OwnerUI.backBtn('Orders', { id: 'backOrders' })}</div>
          <section class="cart-group">
            <div class="pt-cust">
              ${OwnerUI.avatar(order)}
              <div>
                <strong>${esc(order.customerName || 'Customer')}</strong>
                <small>${order.cust?.phone ? esc(order.cust.phone) : ''}${order.cust?.phone && dist ? ' · ' : ''}${dist}</small>
              </div>
            </div>
            <div class="row-between" style="margin-top:.8rem">
              <span class="pill ${OwnerUI.statusPill(order)}">${OwnerUI.statusText(order)}</span>
              <strong style="font-size:1.15rem">${KapeTa.peso(order.subtotal)}</strong>
            </div>
            <div class="pt-order-foot" style="margin:.7rem 0 .2rem">
              ${no ? `<span class="pt-tag is-accent">Queue ${no}${order.source === 'counter' ? ' · Walk-in' : ''}</span>` : ''}
              ${ahead != null ? `<span class="pt-tag">${ahead === 0 ? 'Next in line' : `${ahead} ahead in line`}</span>` : ''}
              <span class="pt-tag">${esc(OwnerUI.payLabel(order))}</span>
              ${order.arrivingAt && !closed ? `<span class="pt-tag is-go">Customer is on the way · ${OwnerUI.ago(order.arrivingAt)}</span>` : ''}
            </div>
            ${order.note ? `<div class="note-box mt-2"><span class="text-sm muted">Note from customer</span><p style="margin:.2rem 0 0;font-weight:600">${esc(order.note)}</p></div>` : ''}
            <div style="margin-top:.5rem">
            ${order.lines.map((l) => `
              <div class="cart-line">
                <img src="${l.image}" alt="" />
                <div style="flex:1;min-width:0">
                  <div style="font-weight:700">${esc(l.name)}</div>
                  <div class="text-sm muted">${esc(l.size || 'One size')} · ×${l.qty}</div>
                </div>
                <div style="font-weight:800">${KapeTa.peso(l.unitPrice * l.qty)}</div>
              </div>
            `).join('')}
            </div>
          </section>

          ${payBlock ? `<section class="cart-group"><div style="font-weight:800;margin-bottom:.65rem">Payment</div>${payBlock}</section>` : ''}

          <section class="cart-group">
            <div style="font-weight:800;margin-bottom:.65rem">Progress</div>
            <div class="status-steps">
              ${flow.map((s) => {
                const done = flow.indexOf(order.status) >= flow.indexOf(s) && order.status !== 'cancelled'
                return `<div class="status-step ${done ? 'done' : ''}">${KapeTa.statusLabel(s)}</div>`
              }).join('')}
            </div>
            ${closed ? '' : OwnerUI.passportHtml(shop, order)}
            <div style="display:grid;gap:.55rem;margin-top:.95rem;margin-bottom:.5rem">
              ${OwnerUI.canReject(order) ? `<button class="btn btn-ghost btn-block" type="button" id="rejectOrder" style="color:var(--danger)">Reject order…</button>` : ''}
              ${order.status === 'preparing' ? `<button class="btn btn-go btn-block" type="button" id="markReady">Mark Ready</button>` : ''}
              ${order.status === 'ready' ? `<button class="btn btn-success btn-block" type="button" id="markDone">Mark Completed</button>` : ''}
              ${order.status === 'cancelled' ? `<p class="muted text-sm" style="margin:0">${order.cancelledBy === 'shop' ? `You rejected this order. Reason: ${esc(order.cancelReason || 'Not given')}` : order.cancelledBy === 'system' ? 'Cancelled automatically: not paid within 20 minutes.' : 'The customer cancelled this order.'}</p>` : ''}
            </div>
          </section>
        `,
      })
      OwnerUI.bindShell()

      document.getElementById('backOrders').onclick = () => (location.href = '/owner/orders')
      OwnerUI.bindPassport(document.getElementById('app'), shop, () => render())
      document.getElementById('rejectOrder')?.addEventListener('click', () => {
        OwnerUI.rejectSheet(KapeTa.order(order.id) || order, () => render())
      })
      const confirm = (msg) => {
        try {
          KapeTa.confirmPayment(order.id)
          KapeTa.snack(msg)
          render()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not update')
        }
      }
      document.getElementById('payReceived')?.addEventListener('click', () => confirm('Payment received. Now preparing.'))
      document.getElementById('payApprove')?.addEventListener('click', () => confirm('Payment approved. Now preparing.'))
      document.getElementById('payReject')?.addEventListener('click', () => {
        OwnerUI.paymentRejectSheet(KapeTa.order(order.id) || order, () => render())
      })
      document.getElementById('markReady')?.addEventListener('click', () => {
        KapeTa.setOrderStatus(order.id, 'ready')
        KapeTa.snack('Marked Ready')
        render()
      })
      document.getElementById('markDone')?.addEventListener('click', () => {
        KapeTa.setOrderStatus(order.id, 'completed')
        KapeTa.snack('Order completed')
        render()
      })

      clearInterval(window.__payTick)
      if (document.getElementById('payLeft')) {
        window.__payTick = setInterval(() => {
          const live = KapeTa.order(order.id)
          const el = document.getElementById('payLeft')
          if (!live || !el) return clearInterval(window.__payTick)
          el.textContent = KapeTa.formatCountdown(KapeTa.qrRemainingMs(live))
        }, 1000)
      }
    }

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireOwner()) return
      render()
      OwnerUI.live(() => render(), ['kapeta-orders'])
    }
    boot()
})();
