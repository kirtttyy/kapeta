/** Order ticket — port of app/(customer)/order/page.tsx */
;(function () {
  const STEPS = ['Placed', 'Paid', 'Preparing', 'Ready', 'Picked up']
  const STEP_LABEL = { placed: 'Placed', preparing: 'Preparing', ready: 'Ready', completed: 'Picked up' }

  /** Where the order is on the timeline (0 to 4). */
  function stepOf(order, pay) {
    if (order.status === 'completed') return 4
    if (order.status === 'ready') return 3
    if (order.status === 'preparing') return 2
    return pay.status === 'paid' ? 1 : 0
  }

  let tickTimer = null
  let draftRating = 0
  let draftText = ''
  // The screenshot survives re-renders (a status refresh must not throw it away)
  let proofData = ''
  let proofRef = ''
  // Queue number and place in line, asked from the server while the order is paid
  let queue = null
  let queueTimer = null
  let shownKey = ''
  const $ = (id) => document.getElementById(id)
  const liveKey = (o) => (o ? `${o.status}|${KapeTa.orderPayment(o).status}` : '')

  async function boot() {
    await KapeTa.load()
    if (!Account.requireLogin(location.pathname + location.search)) return
    render()
    pullQueue()
    queueTimer = setInterval(pullQueue, 1500)
  }

  function stopTick() {
    if (tickTimer) {
      clearInterval(tickTimer)
      tickTimer = null
    }
  }

  /** Queue number and place in line. Shown once the café has the payment. */
  function queueBlock(order) {
    if (!queue || !queue.orderNo) return ''
    if (order.status === 'ready') {
      return `<div class="k-qnum"><span>Your number</span><strong>#${queue.orderNo}</strong><p>Ready now. Show this number at the counter.</p></div>`
    }
    if (!queue.inLine) return ''
    const ahead = queue.ahead
    const msg = ahead === 0 ? 'You are next in line' : `${ahead} ${ahead === 1 ? 'order' : 'orders'} ahead of you`
    return `<div class="k-qnum"><span>Your number</span><strong>#${queue.orderNo}</strong><p>${msg} · ${queue.total} in line</p></div>`
  }

  /** Ask the server for the queue spot. Only paid, unfinished orders have one. */
  async function pullQueue() {
    const o = KapeTa.order(KapeTa.readOrderId())
    const paid = !!o && KapeTa.orderPayment(o).status === 'paid' && !['cancelled', 'completed'].includes(o.status)
    if (!paid) {
      if (queue) {
        queue = null
        render()
      }
      return
    }
    try {
      const q = await Sync.queueFor(o.id)
      if (!q || !q.ok) return
      const changed = JSON.stringify(q) !== JSON.stringify(queue)
      queue = q
      if (changed) render()
    } catch (_) {
      /* offline: keep what we showed last */
    }
  }

  function statePanel(kind, icon, title, text) {
    return `
        <div class="k-ticket-state is-${kind}">
          <div class="k-empty-icon">${Cx.i(icon)}</div>
          <strong>${title}</strong>
          <span>${text}</span>
        </div>`
  }

  /** The part of the ticket that changes with the payment. */
  function payPanel(order, pay, shop) {
    const wallet = pay.provider || 'E-wallet'
    const timer = `<div class="k-timer">${Cx.i('clock')}Pay within <strong id="countdown">${KapeTa.formatCountdown(KapeTa.qrRemainingMs(order))}</strong></div>`

    if (pay.status === 'review') {
      return `
          ${statePanel('wait', 'clock', 'Payment under review', `The café is checking your ${Cx.esc(wallet)} screenshot. This usually takes a minute.`)}
          ${pay.proof ? `<a class="k-proof-thumb" href="${Cx.esc(pay.proof)}" target="_blank" rel="noopener"><img src="${Cx.esc(pay.proof)}" alt="Your payment screenshot" /></a>` : ''}`
    }

    if (pay.method !== 'ewallet') {
      return `
          ${statePanel('warn', pay.method === 'card' ? 'card' : 'cash', pay.method === 'card' ? 'Pay by card at the counter' : 'Pay cash at the counter', `Tell the café your name or order number <strong>${Cx.esc(order.code)}</strong>. They start your order once they have your payment.`)}
          <div class="k-center">${timer}</div>`
    }

    const d = KapeTa.walletDetails(shop, pay.provider)
    return `
        ${pay.status === 'rejected' ? `<div class="k-reject">${Cx.i('close')}<span><strong>Payment not accepted</strong>${Cx.esc(pay.rejectReason || 'Please send a clearer screenshot.')}. Send another one below.</span></div>` : ''}
        <div class="k-paybox">
          <p class="k-label">Pay with ${Cx.esc(wallet)}</p>
          <div class="k-wallet">
            ${d.qr ? `<a class="k-wallet-qr" href="${Cx.esc(d.qr)}" download="${Cx.esc(wallet)}-QR" title="Tap to save this QR"><img src="${Cx.esc(d.qr)}" alt="${Cx.esc(wallet)} QR code" /></a>` : ''}
            <dl class="k-kv is-flat">
              ${d.name ? `<div><dt>Account name</dt><dd>${Cx.esc(d.name)}</dd></div>` : ''}
              ${d.number ? `<div><dt>Number</dt><dd>${Cx.esc(d.number)} <button type="button" class="k-copy" data-copy="${Cx.esc(d.number)}" aria-label="Copy number">${Cx.i('copy')}</button></dd></div>` : ''}
              <div><dt>Amount</dt><dd>${KapeTa.peso(order.subtotal)}</dd></div>
            </dl>
          </div>
          <p class="k-label" style="margin-top:1.1rem">Then send your receipt</p>
          <input type="file" id="proofFile" accept="image/*" hidden />
          <button type="button" class="k-drop ${proofData ? 'has-img' : ''}" id="proofPick">
            ${proofData ? `<img src="${proofData}" alt="Your screenshot" />` : `${Cx.i('upload')}<span>Choose a screenshot from your gallery</span>`}
          </button>
          <input class="input" id="proofRef" maxlength="40" placeholder="Reference number (optional)" value="${Cx.esc(proofRef)}" style="margin-top:.7rem" />
          <button type="button" class="btn btn-primary btn-block" id="proofSend" ${proofData ? '' : 'disabled'} style="margin-top:.7rem">${Cx.i('check')}Send for review</button>
        </div>
        <div class="k-center">${timer}</div>`
  }

  function render() {
    stopTick()
    const id = KapeTa.readOrderId()
    const order = KapeTa.order(id)
    const me = Cx.me()
    const root = $('root')
    Cx.mountNav('orders')

    if (!order || (me && order.customerId && order.customerId !== me.id)) {
      root.innerHTML = Cx.emptyState({
        icon: 'ticket',
        title: 'Order not found',
        text: 'This order is not on your account.',
        cta: 'My Orders',
        href: '/orders',
        suggest: false,
      })
      return
    }

    const shop = KapeTa.shop(order.shopId)
    const pay = KapeTa.orderPayment(order)
    const cancelled = order.status === 'cancelled'
    const awaiting = KapeTa.awaitingPayment(order)
    const canCancel = KapeTa.canCancel(order)
    const done = order.status === 'completed'
    const step = stepOf(order, pay)
    const review = Cx.getReview(order.id)
    const ps = Cx.payState(order)

    const pillClass = cancelled ? 'pill-closed' : done || order.status === 'ready' ? 'pill-open' : 'pill-soft'
    const pillText = cancelled
      ? 'Cancelled'
      : awaiting
        ? ps.text.startsWith('Pay')
          ? 'Waiting for payment'
          : ps.text
        : STEP_LABEL[order.status] || KapeTa.statusLabel(order.status)

    const cancelledText =
      order.cancelledBy === 'shop'
        ? statePanel('off', 'close', 'The café cancelled this order', `Reason: ${Cx.esc(order.cancelReason || 'Not given')}. You were not charged.`)
        : order.cancelledBy === 'system'
          ? statePanel('off', 'clock', 'Not paid in time', 'Orders are held for 20 minutes. Please order again.')
          : statePanel('off', 'close', 'Order cancelled', 'You cancelled this order.')

    const body = cancelled
      ? cancelledText
      : awaiting
        ? payPanel(order, pay, shop)
        : done
          ? statePanel('ok', 'check', 'Picked up. Salamat!', 'Enjoy your order.')
          : statePanel(
              'ok',
              'check',
              order.status === 'ready' ? 'Ready for pickup' : 'The café is preparing it',
              order.status === 'ready'
                ? `Show your name or order number <strong>${Cx.esc(order.code)}</strong> at the counter.`
                : 'Payment confirmed. We will tell you when it is ready.'
            )

    root.innerHTML = `
        <button type="button" class="k-back" id="backBtn">${Cx.i('back')}My Orders</button>

        <article class="k-ticket">
          <div class="k-ticket-top">
            <div class="k-ticket-shop">
              <div class="k-ticket-id">
                ${KapeTa.shopLogoHtml(shop || { name: order.shopName }, 'lg')}
                <div>
                  <h1>${Cx.esc(order.shopName)}</h1>
                  <p>${KapeTa.formatWhen(order.createdAt)} · ${order.itemCount} ${order.itemCount === 1 ? 'item' : 'items'}</p>
                </div>
              </div>
              <span class="pill ${pillClass}">${pillText}</span>
            </div>
            ${body}
            ${queueBlock(order)}
          </div>

          <div class="k-ticket-cut"></div>

          <div class="k-ticket-bottom">
            <p class="k-code-label">Order number</p>
            <div class="k-code ${cancelled ? 'is-off' : ''}">${order.code}</div>
            <p class="k-order-id">${order.id}</p>
            <dl class="k-kv">
              <div><dt>Name</dt><dd>${Cx.esc(order.customerName)}</dd></div>
              <div><dt>Payment</dt><dd>${Cx.esc(Cx.payLabel(order))} · <span class="k-paystate is-${ps.tone}">${Cx.esc(ps.text)}</span></dd></div>
              <div><dt>Total</dt><dd>${KapeTa.peso(order.subtotal)}</dd></div>
            </dl>

            ${
              !cancelled && !done
                ? `
              <div class="k-ticket-actions">
                ${
                  order.arrivingAt
                    ? `<div class="k-onway">${Cx.i('check')}On my way · marked ${new Date(order.arrivingAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div>`
                    : `<button class="btn btn-ghost btn-block" type="button" id="arriveBtn">${Cx.i('route')}I’m 5 mins away</button>`
                }
              </div>`
                : ''
            }

            ${
              canCancel
                ? `
              <div class="k-center"><button class="k-text-link is-danger" type="button" id="cancelOrder">Cancel order</button></div>
              <p class="k-fine is-center" style="margin-top:0">You can cancel until the café confirms your payment.</p>
            `
                : !cancelled && !done
                  ? `
              <p class="k-fine is-center">The café has your payment, so it can no longer be cancelled.</p>
            `
                  : ''
            }
          </div>
        </article>

        ${
          !cancelled
            ? `
          <section class="k-panel" style="margin-top:1rem">
            <h2 class="k-panel-title">Status
              ${done ? '' : `<button type="button" class="k-text-link" id="refreshStatus" style="min-height:2rem;font-size:.84rem">${Cx.i('refresh')}Refresh</button>`}
            </h2>
            <ol class="k-steps">
              ${STEPS.map(
                (label, n) => `
                <li class="${n <= step ? 'is-done' : ''} ${n === step && !done ? 'is-now' : ''}" ${n === step ? 'aria-current="step"' : ''}>
                  <span class="k-step-dot">${Cx.i('check')}</span>${label}
                </li>`
              ).join('')}
            </ol>
          </section>
        `
            : ''
        }

        ${
          done
            ? `
          <section class="k-panel">
            <h2 class="k-panel-title">${review ? 'Your review' : `How was ${Cx.esc(order.shopName)}?`}</h2>
            ${
              review
                ? `
              ${Cx.starsHtml(review.rating)}
              ${review.text ? `<p class="k-review-text">${Cx.esc(review.text)}</p>` : ''}
            `
                : `
              ${Cx.starsHtml(draftRating, { interactive: true })}
              <textarea class="input textarea" id="reviewText" maxlength="240" rows="2" placeholder="Anything to share? (optional)" style="margin-top:.75rem">${Cx.esc(draftText)}</textarea>
              <button class="btn btn-primary btn-block" type="button" id="saveReview" style="margin-top:.75rem" ${draftRating ? '' : 'disabled'}>Save review</button>
            `
            }
          </section>
        `
            : ''
        }

        <section class="k-panel">
          <h2 class="k-panel-title">Your order</h2>
          ${order.lines
            .map(
              (l) => `
            <div class="k-line">
              <img src="${l.image}" alt="" />
              <div class="k-line-main">
                <strong>${Cx.esc(l.name)}</strong>
                <small>${Cx.esc(l.size || 'One size')} · ×${l.qty}</small>
              </div>
              <div class="k-line-end"><strong>${KapeTa.peso(l.unitPrice * l.qty)}</strong></div>
            </div>
          `
            )
            .join('')}
          ${order.note ? `<p class="k-shop-note"><strong>Note:</strong> ${Cx.esc(order.note)}</p>` : ''}
          <div class="k-total" style="margin-bottom:0"><span>Total</span><strong>${KapeTa.peso(order.subtotal)}</strong></div>
        </section>

        ${cancelled || done ? `<a class="btn btn-ghost btn-block" href="/shop?id=${encodeURIComponent(order.shopId)}" style="margin-top:1rem">Order again</a>` : ''}
      `

    $('backBtn').onclick = () => {
      location.href = '/orders'
    }
    $('refreshStatus')?.addEventListener('click', () => {
      Sync.now().then(render)
      KapeTa.snack('Status refreshed')
    })

    $('arriveBtn')?.addEventListener('click', () => {
      try {
        Cx.markArriving(order.id)
        KapeTa.snack('Marked as on the way')
        render()
      } catch (err) {
        KapeTa.snack(err.message || 'Could not update')
      }
    })

    $('cancelOrder')?.addEventListener('click', () => {
      $('backdrop').classList.add('show')
      $('cancelDialog').classList.add('show')
    })

    root.querySelectorAll('[data-copy]').forEach((b) => {
      b.onclick = async () => KapeTa.snack((await Cx.copy(b.dataset.copy)) ? 'Number copied' : 'Could not copy')
    })

    // E-wallet: pick the screenshot, add an optional reference, send it
    if ($('proofPick')) {
      $('proofPick').onclick = () => $('proofFile').click()
      $('proofFile').onchange = async () => {
        const file = $('proofFile').files?.[0]
        if (!file) return
        try {
          proofData = await KapeTa.readImageFile(file, 1200)
          proofRef = $('proofRef')?.value || proofRef
          render()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not open that photo')
        }
      }
      $('proofRef').oninput = (e) => {
        proofRef = e.target.value
      }
      $('proofSend').onclick = () => {
        try {
          KapeTa.submitPaymentProof(order.id, { image: proofData, ref: proofRef })
          proofData = ''
          proofRef = ''
          KapeTa.snack('Sent. The café will check it.')
          render()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not send')
        }
      }
    }

    if (done && !review) {
      document.querySelectorAll('#root [data-star]').forEach((b) => {
        b.onclick = () => {
          draftText = $('reviewText')?.value || ''
          draftRating = Number(b.dataset.star)
          render()
        }
      })
      $('saveReview').onclick = () => {
        try {
          Cx.saveReview(order.id, { rating: draftRating, text: $('reviewText').value })
          KapeTa.snack('Thanks for the review')
          render()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not save review')
        }
      }
    }

    // Pay-within countdown. At zero the server cancels the order; we ask for it right away.
    if (awaiting && pay.status !== 'review') {
      tickTimer = setInterval(() => {
        const live = KapeTa.order(order.id)
        if (!live || !KapeTa.awaitingPayment(live) || KapeTa.orderPayment(live).status === 'review') {
          render()
          return
        }
        const left = KapeTa.qrRemainingMs(live)
        const el = $('countdown')
        if (el) el.textContent = KapeTa.formatCountdown(left)
        if (left <= 0) {
          stopTick()
          Sync.now().then(render)
        }
      }, 1000)
    }

    shownKey = liveKey(order)
  }

  function hideDialog() {
    $('backdrop').classList.remove('show')
    $('cancelDialog').classList.remove('show')
  }

  function start() {
    $('backdrop').onclick = hideDialog
    $('keepOrder').onclick = hideDialog
    $('confirmCancel').onclick = () => {
      hideDialog()
      try {
        KapeTa.cancelOrder(KapeTa.readOrderId())
        KapeTa.snack('Order cancelled')
        render()
      } catch (err) {
        KapeTa.snack(err.message || 'Could not cancel')
        render()
      }
    }

    // Follow the café: re-render when it moves the order or answers the payment
    function checkLive() {
      const live = KapeTa.order(KapeTa.readOrderId())
      if (!live) return
      // Always refresh queue spot (ahead/total) even when status text is unchanged
      pullQueue()
      if (liveKey(live) === shownKey || !shownKey) return
      const was = shownKey
      render()
      const pay = KapeTa.orderPayment(live)
      if (live.status === 'cancelled') KapeTa.snack('Order cancelled')
      else if (pay.status === 'rejected' && !was.endsWith('rejected')) KapeTa.snack('The café could not accept your payment')
      else KapeTa.snack(`Status: ${STEP_LABEL[live.status] || KapeTa.statusLabel(live.status)}`)
    }
    window.addEventListener('storage', checkLive)
    window.addEventListener('kapeta:sync', checkLive)
    const liveTimer = setInterval(checkLive, 1000)

    window.addEventListener('beforeunload', () => {
      stopTick()
      clearInterval(liveTimer)
      clearInterval(queueTimer)
    })
    boot()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
