/** Port of app/owner/counter/page.tsx */
(function () {
let shop
    let pendingOrder = null
    let query = ''

    // Walk-in draft (same item shape as customer cart lines)
    let draftLines = []
    let draftName = 'Walk-in'
    let sheetMode = null // 'browse' | 'product' | 'review'
    let selected = null
    let sizeIndex = 0
    let qty = 1
    let browseQuery = ''
    // Payment step for walk-in orders
    let payState = { method: null, received: '', provider: '' }
    const QUICK_BILLS = [100, 200, 500, 1000]

    async function boot() {
      await KapeTa.load()
      shop = KapeTa.requireOwner()
      if (!shop) return
      renderPage()
      OwnerUI.live(() => renderLists(), ['kapeta-orders'])
      // The café opened or closed (this device, another device, or the server): the walk-in card follows
      window.addEventListener('kapeta:shop-open', paintWalkin)
      window.addEventListener('storage', (e) => {
        if (e.key === 'kapeta-store-patch') paintWalkin()
      })
      setInterval(() => {
        if (!document.querySelector('.dialog.show, .sheet.show, .pt-reject')) renderLists()
      }, 1500)
    }

    /** Walk-ins share the café's line, so they can only be added while the café is Open. */
    function paintWalkin() {
      const card = document.getElementById('walkinCard')
      if (!card || !shop) return
      const open = !!(KapeTa.shop(shop.id) || shop).open
      card.innerHTML = `
        <div style="font-weight:800;margin-bottom:.35rem">Walk-in customer</div>
        <p class="muted text-sm" style="margin:0 0 .65rem">${open
          ? 'No app order? Add their items and take payment. They get the next queue number, in the same line as app orders.'
          : 'The café is Closed. Turn on Open (top right) to add walk-ins. The queue starts when you open.'}</p>
        <button class="btn btn-soft btn-block" type="button" id="addOrderBtn" ${open ? '' : 'disabled'}>Add order</button>`
      document.getElementById('addOrderBtn').onclick = () => {
        if (!(KapeTa.shop(shop.id) || shop).open) return KapeTa.snack('Open the café first to add a walk-in.')
        openBrowseSheet()
      }
    }

    function renderPage() {
      document.getElementById('app').innerHTML = OwnerUI.shell('counter', {
        title: 'Counter',
        lead: 'Confirm payments here. Cash and card orders start when you press Payment received. E-wallet screenshots show up under Payment to check. Once paid, an order gets its queue number and joins the line below, together with walk-ins.',
        subtitle: shop.name,
        content: `
          <section class="cart-group">
            <label class="field-label" for="findInput">Find an order</label>
            <input class="input" id="findInput" placeholder="Customer name or order number" maxlength="40" autocomplete="off" value="${KapeTa.escape(query)}" />
          </section>

          <div id="counterLists"></div>

          <section class="cart-group" id="walkinCard"></section>
        `,
      })
      OwnerUI.bindShell()
      paintWalkin()

      document.getElementById('findInput').oninput = (e) => {
        query = e.target.value
        renderLists()
      }
      document.getElementById('orderBackdrop').onclick = () => closeModal()
      document.getElementById('sheetBackdrop').onclick = () => {
        if (sheetMode === 'product') openBrowseSheet()
        else if (sheetMode === 'review') openBrowseSheet()
        else if (sheetMode === 'payment') openReviewSheet()
        else closeSheet()
      }
      renderLists()
    }

    /**
     * The café's line, top to bottom: payments to check, people who still have to pay,
     * then the drinks being made and the orders ready, both in queue-number order.
     */
    function renderLists() {
      const box = document.getElementById('counterLists')
      if (!box || !shop) return
      const esc = (s) => KapeTa.escape(String(s ?? ''))
      const q = query.trim().toLowerCase().replace(/^#/, '')
      const hit = (o) => !q || [o.customerName, o.code, o.id, KapeTa.queueNo(o) || ''].some((v) => String(v || '').toLowerCase().includes(q))
      const byNo = (a, b) => KapeTa.byQueue(a, b)
      const all = KapeTa.ordersForShop(shop.id).filter((o) => hit(o))
      const waiting = all.filter((o) => o.status === 'placed')
      const toCheck = waiting.filter((o) => KapeTa.orderPayment(o).status === 'review')
      const toPay = waiting.filter((o) => KapeTa.orderPayment(o).status !== 'review')
      const making = all.filter((o) => o.status === 'preparing').sort(byNo)
      const ready = all.filter((o) => o.status === 'ready').sort(byNo)

      const row = (o) => {
        const pay = KapeTa.orderPayment(o)
        const dist = OwnerUI.distanceTag(o)
        const no = OwnerUI.queueNo(o)
        const cashLike = pay.method !== 'ewallet' && o.status === 'placed' && pay.status !== 'review'
        const left = o.status === 'placed' && pay.status !== 'review' ? KapeTa.formatCountdown(KapeTa.qrRemainingMs(o)) : ''
        const action = cashLike
          ? `<button type="button" class="btn btn-warn btn-sm" data-recv="${esc(o.id)}">Payment received</button>`
          : o.status === 'placed' && pay.status === 'review'
            ? `<button type="button" class="btn btn-go btn-sm" data-open="${esc(o.id)}">Check</button>`
            : o.status === 'preparing'
              ? `<button type="button" class="btn btn-go btn-sm" data-ready="${esc(o.id)}">Mark Ready</button>`
              : o.status === 'ready'
                ? `<button type="button" class="btn btn-success btn-sm" data-done="${esc(o.id)}">Completed</button>`
                : ''
        return `
          <div class="pt-qrow">
            <button type="button" class="pt-qrow-main" data-open="${esc(o.id)}">
              ${no ? `<b class="pt-qno">${no}</b>` : ''}
              ${OwnerUI.avatar(o)}
              <span>
                <strong>${esc(o.customerName || 'Customer')} <em>${esc(o.code)}</em></strong>
                <small>${o.source === 'counter' ? 'Walk-in · ' : ''}${esc(OwnerUI.payLabel(o))} · ${KapeTa.peso(o.subtotal)}${left ? ` · ${left} left` : ''}</small>
                ${dist ? `<small>${dist}</small>` : ''}
              </span>
              ${pay.status === 'review' && pay.proof ? `<img class="pt-qrow-proof" src="${esc(pay.proof)}" alt="" />` : ''}
            </button>
            ${action}
          </div>`
      }

      const group = (title, list, empty) => `
        <section class="cart-group">
          <div class="row-between" style="margin-bottom:.5rem"><div style="font-weight:800">${title}</div><span class="pt-tag">${list.length}</span></div>
          ${list.length ? list.map(row).join('') : `<p class="muted text-sm" style="margin:0">${empty}</p>`}
        </section>`

      box.innerHTML =
        group('Payment to check', toCheck, q ? 'Nothing matches.' : 'No screenshots waiting.') +
        group('Waiting to pay', toPay, q ? 'Nothing matches.' : 'Nobody is waiting to pay.') +
        group('Being prepared', making, q ? 'Nothing matches.' : 'Nothing is being prepared.') +
        group('Ready for pickup', ready, q ? 'Nothing matches.' : 'Nothing is waiting for pickup.')

      box.querySelectorAll('[data-open]').forEach((b) => {
        b.onclick = () => {
          const o = KapeTa.order(b.dataset.open)
          if (o) openOrderModal(o)
        }
      })
      box.querySelectorAll('[data-recv]').forEach((b) => {
        b.onclick = () => {
          try {
            KapeTa.confirmPayment(b.dataset.recv)
            KapeTa.snack('Payment received. Now preparing.')
            renderLists()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not update')
          }
        }
      })
      const move = (attr, status, msg) =>
        box.querySelectorAll(`[${attr}]`).forEach((b) => {
          b.onclick = () => {
            try {
              KapeTa.setOrderStatus(b.getAttribute(attr), status)
              KapeTa.snack(msg)
              renderLists()
            } catch (err) {
              KapeTa.snack(err.message || 'Could not update')
            }
          }
        })
      move('data-ready', 'ready', 'Marked Ready')
      move('data-done', 'completed', 'Order completed')
    }

    function openOrderModal(order) {
      pendingOrder = order
      const modal = document.getElementById('orderModal')
      const backdrop = document.getElementById('orderBackdrop')
      const esc = (s) => KapeTa.escape(String(s ?? ''))
      const source = order.source === 'counter' ? ' · Counter' : ''
      const waitTag = OwnerUI.queueNo(order) ? ` · Queue ${OwnerUI.queueNo(order)}` : ''
      const pay = KapeTa.orderPayment(order)
      const awaiting = KapeTa.awaitingPayment(order)
      const closed = ['completed', 'cancelled'].includes(order.status)
      const dist = OwnerUI.distanceTag(order)
      modal.innerHTML = `
        <div class="row-between" style="align-items:flex-start;gap:1rem;margin-bottom:.35rem">
          <div style="min-width:0">
            <h2 class="display" style="margin:0">Order ${esc(order.code)}</h2>
            <p class="muted text-sm" style="margin:.35rem 0 0">${esc(order.customerName)}${source}${waitTag}</p>
            <p class="muted text-sm" style="margin:.2rem 0 0">${esc(order.source === 'counter' ? paymentLabel(order.payment) : OwnerUI.payLabel(order))}</p>
            ${dist && !closed ? `<p class="muted text-sm" style="margin:.2rem 0 0">${dist}</p>` : ''}
            ${order.status === 'cancelled' && order.cancelReason ? `<p class="muted text-sm" style="margin:.2rem 0 0">Reason: ${esc(order.cancelReason)}</p>` : ''}
            ${order.arrivingAt && ['placed', 'preparing', 'ready'].includes(order.status) ? `<p style="margin:.4rem 0 0"><span class="pt-tag is-go">On the way · ${OwnerUI.ago(order.arrivingAt)}</span></p>` : ''}
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div style="font-weight:800;font-size:1.25rem">${KapeTa.peso(order.subtotal)}</div>
            <span class="pill ${OwnerUI.statusPill(order)}" style="margin-top:.35rem;display:inline-flex">${OwnerUI.statusText(order)}</span>
          </div>
        </div>
        ${order.note ? `<div class="note-box" style="margin:.85rem 0"><span class="text-sm muted">Note</span><p style="margin:.2rem 0 0;font-weight:600">${esc(order.note)}</p></div>` : ''}
        <div class="scan-order-items" style="margin-top:.85rem">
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
        ${awaiting && pay.status === 'review' ? `
          <div class="pt-payreview">
            <p class="pt-mini">Screenshot from ${esc(order.customerName)}</p>
            ${pay.proof ? `<a class="pt-proof" href="${esc(pay.proof)}" target="_blank" rel="noopener"><img src="${esc(pay.proof)}" alt="Payment screenshot" /></a>` : ''}
            ${pay.ref ? `<p class="text-sm" style="margin:.5rem 0 0"><span class="muted">Reference:</span> <strong>${esc(pay.ref)}</strong></p>` : ''}
            <p class="text-sm" style="margin:.3rem 0 0"><span class="muted">Amount to match:</span> <strong>${KapeTa.peso(order.subtotal)}</strong></p>
          </div>` : ''}
        ${closed ? '' : OwnerUI.passportHtml(shop, order)}
        <div class="owner-order-actions">
          ${awaiting && pay.status === 'review' ? `<button class="btn btn-success btn-block" type="button" id="modalApprove">Approve and start preparing</button><button class="btn btn-ghost btn-block" type="button" id="modalTurnDown" style="color:var(--danger)">Turn down payment…</button>` : ''}
          ${awaiting && pay.status !== 'review' && pay.method !== 'ewallet' ? `<button class="btn btn-warn btn-block" type="button" id="modalPaid">Payment received · start preparing</button>` : ''}
          ${order.status === 'preparing' ? `<button class="btn btn-go btn-block" type="button" id="modalReady">Mark Ready</button>` : ''}
          ${order.status === 'ready' ? `<button class="btn btn-success btn-block" type="button" id="modalDone">Mark Completed</button>` : ''}
          ${['placed', 'preparing', 'ready'].includes(order.status) ? `<a class="btn btn-soft btn-block" href="/owner/order?id=${encodeURIComponent(order.id)}">Open order</a>` : ''}
          ${OwnerUI.canReject(order) ? `<button class="btn btn-ghost btn-block" type="button" id="modalCancel" style="color:var(--danger)">Reject order…</button>` : ''}
          <button class="btn btn-ghost btn-block" type="button" id="modalClose">Close</button>
        </div>
      `
      backdrop.classList.add('show')
      modal.classList.add('show')

      const refresh = () => {
        const fresh = KapeTa.order(order.id)
        if (fresh) openOrderModal(fresh)
        renderLists()
      }
      OwnerUI.bindPassport(modal, shop, refresh)

      const pay2 = (msg) => {
        try {
          KapeTa.confirmPayment(order.id)
          KapeTa.snack(msg)
          refresh()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not update')
        }
      }
      document.getElementById('modalPaid')?.addEventListener('click', () => pay2('Payment received. Now preparing.'))
      document.getElementById('modalApprove')?.addEventListener('click', () => pay2('Payment approved. Now preparing.'))
      document.getElementById('modalTurnDown')?.addEventListener('click', () => {
        OwnerUI.paymentRejectSheet(KapeTa.order(order.id) || order, () => {
          closeModal()
          renderLists()
        })
      })
      document.getElementById('modalReady')?.addEventListener('click', () => {
        try {
          KapeTa.setOrderStatus(order.id, 'ready')
          KapeTa.snack('Marked Ready')
          refresh()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not update')
        }
      })
      document.getElementById('modalDone')?.addEventListener('click', () => {
        try {
          KapeTa.setOrderStatus(order.id, 'completed')
          KapeTa.snack('Order completed')
          refresh()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not complete')
        }
      })
      document.getElementById('modalCancel')?.addEventListener('click', () => {
        const fresh = KapeTa.order(pendingOrder.id) || pendingOrder
        if (!OwnerUI.canReject(fresh)) {
          KapeTa.snack('This order is already paid, so it can no longer be rejected')
          return
        }
        OwnerUI.rejectSheet(fresh, () => {
          closeModal()
          renderLists()
        })
      })
      document.getElementById('modalClose').onclick = () => closeModal()
    }

    function closeModal() {
      pendingOrder = null
      document.getElementById('orderBackdrop').classList.remove('show')
      document.getElementById('orderModal').classList.remove('show')
    }

    function openConfirmDialog({ title, text, confirmLabel = 'Confirm', danger = false, onConfirm }) {
      const dialog = document.getElementById('confirmDialog')
      const backdrop = document.getElementById('confirmBackdrop')
      dialog.innerHTML = `
        <h2 class="display" style="margin:0 0 .4rem;font-size:1.35rem">${title}</h2>
        <p class="muted text-sm" style="margin:0">${text}</p>
        <div class="owner-confirm-actions">
          <button type="button" class="btn btn-ghost" id="confirmNo">Keep order</button>
          <button type="button" class="btn ${danger ? 'btn-danger-solid' : 'btn-primary'}" id="confirmYes">${confirmLabel}</button>
        </div>
      `
      backdrop.classList.add('show')
      dialog.classList.add('show')
      document.getElementById('confirmNo').onclick = closeConfirmDialog
      backdrop.onclick = closeConfirmDialog
      document.getElementById('confirmYes').onclick = () => onConfirm?.()
    }

    function closeConfirmDialog() {
      document.getElementById('confirmBackdrop').classList.remove('show')
      document.getElementById('confirmDialog').classList.remove('show')
    }

    /* —— Add order sheets (browse → product size/qty → review) —— */

    function openBrowseSheet() {
      sheetMode = 'browse'
      selected = null
      drawBrowseSheet()
      document.getElementById('sheetBackdrop').classList.add('show')
      document.getElementById('sheet').classList.add('show')
    }

    function sellableProducts() {
      const q = browseQuery.trim().toLowerCase()
      return KapeTa.productsOf(shop.id).filter((p) => {
        if (!KapeTa.orderableSizes(p).length) return false
        if (!q) return true
        return [p.name, p.description, p.category].some((v) => String(v || '').toLowerCase().includes(q))
      })
    }

    function draftCount() {
      return draftLines.reduce((s, l) => s + l.qty, 0)
    }

    function draftTotal() {
      return draftLines.reduce((s, l) => s + l.unitPrice * l.qty, 0)
    }

    function drawBrowseSheet() {
      const list = sellableProducts()
      const cats = shop.categories || []
      document.getElementById('sheet').innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-body" style="padding-top:1rem;max-height:78vh;overflow:auto">
          <div class="row-between" style="align-items:flex-start;gap:.75rem">
            <div>
              <h2 class="display" style="margin:0;font-size:1.35rem">Add order</h2>
              <p class="muted text-sm" style="margin:.25rem 0 0">Find a product · same size &amp; qty as customer</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="sheetCloseBrowse">Close</button>
          </div>

          <label class="field-label" for="browseQ">Search</label>
          <input class="input" id="browseQ" value="${KapeTa.escape(browseQuery)}" placeholder="Search menu" autocomplete="off" />

          <div class="product-list" style="margin-top:.85rem">
            ${list.map((p) => `
              <button type="button" class="product-card" data-pid="${p.id}">
                <img src="${p.image}" alt="" />
                <div style="min-width:0;flex:1;text-align:left">
                  <div style="font-weight:800">${p.name}</div>
                  <div class="text-sm muted">${KapeTa.fromPrice(p)}</div>
                </div>
              </button>
            `).join('') || `<div class="empty-panel"><p class="font-bold" style="margin:0">No matching products</p></div>`}
          </div>

          ${draftLines.length ? `
            <button class="btn btn-primary btn-block mt-3" type="button" id="reviewDraft">
              Review order · ${draftCount()} item${draftCount() === 1 ? '' : 's'} · ${KapeTa.peso(draftTotal())}
            </button>
          ` : ''}
        </div>`

      document.getElementById('browseQ').oninput = (e) => {
        browseQuery = e.target.value
        drawBrowseSheet()
        const input = document.getElementById('browseQ')
        if (input) {
          input.focus()
          const len = input.value.length
          input.setSelectionRange(len, len)
        }
      }
      document.querySelectorAll('[data-pid]').forEach((btn) => {
        btn.onclick = () => openProductSheet(KapeTa.product(btn.dataset.pid))
      })
      document.getElementById('sheetCloseBrowse').onclick = closeSheet
      document.getElementById('reviewDraft')?.addEventListener('click', openReviewSheet)
    }

    function openProductSheet(product) {
      if (!product) return
      selected = product
      sheetMode = 'product'
      const firstOk = product.sizes?.findIndex((s) => s.available !== false)
      sizeIndex = firstOk >= 0 ? firstOk : 0
      qty = 1
      drawProductSheet()
    }

    function drawProductSheet() {
      const p = selected
      const hasSizes = p.sizes?.length > 0
      const orderable = KapeTa.orderableSizes(p)
      const canOrder = hasSizes ? orderable.length > 0 : !!p.available
      if (hasSizes && p.sizes[sizeIndex]?.available === false) {
        const next = p.sizes.findIndex((s) => s.available !== false)
        if (next >= 0) sizeIndex = next
      }
      const activeSize = hasSizes ? p.sizes[sizeIndex] : null
      const sizeOk = !hasSizes || (activeSize && activeSize.available !== false)
      const price = hasSizes ? (activeSize?.price ?? 0) : (p.price ?? 0)

      document.getElementById('sheet').innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-hero"><img src="${p.image}" alt="${p.name}" /></div>
        <div class="sheet-body">
          <div class="row-between">
            <h2 class="display" style="margin:0;font-size:1.55rem">${p.name}</h2>
            <span class="pill ${canOrder ? 'pill-open' : 'pill-closed'}">${canOrder ? 'Available' : 'Out of stock'}</span>
          </div>
          <p class="muted text-sm mt-2">${p.description || ''}</p>
          ${hasSizes ? `
            <p class="mt-3" style="margin-bottom:0;font-weight:700">Size</p>
            <div class="size-grid">
              ${p.sizes.map((s, i) => {
                const ok = s.available !== false
                return `
                <button type="button" class="size-opt ${i === sizeIndex ? 'active' : ''} ${ok ? '' : 'oos'}" data-i="${i}" ${ok ? '' : 'disabled'}>
                  <span>${s.name}${ok ? '' : ' · N/A'}</span>
                  <span>${KapeTa.peso(s.price)}</span>
                </button>`
              }).join('')}
            </div>
          ` : `
            <p class="mt-3" style="font-size:1.25rem;font-weight:800;color:var(--primary);margin:0.75rem 0 0">${KapeTa.peso(price)}</p>
            <p class="muted text-sm">One size only</p>
          `}
          <div class="row-between mt-3">
            <span style="font-weight:700">Quantity</span>
            <div class="qty">
              <button type="button" id="qtyMinus">−</button>
              <strong id="qtyVal">${qty}</strong>
              <button type="button" id="qtyPlus">+</button>
            </div>
          </div>
          <button class="btn btn-primary btn-block mt-3" id="sheetAddLine" type="button" ${canOrder && sizeOk ? '' : 'disabled'}>
            ${canOrder && sizeOk ? `Add to order · ${KapeTa.peso(price * qty)}` : 'Out of stock'}
          </button>
          <button class="btn btn-ghost btn-block mt-2" id="sheetBackBrowse" type="button">Back to menu</button>
        </div>`

      document.querySelectorAll('.size-opt:not([disabled])').forEach((btn) => {
        btn.onclick = () => { sizeIndex = Number(btn.dataset.i); drawProductSheet() }
      })
      document.getElementById('qtyMinus').onclick = () => { qty = Math.max(1, qty - 1); drawProductSheet() }
      document.getElementById('qtyPlus').onclick = () => { qty = Math.min(99, qty + 1); drawProductSheet() }
      document.getElementById('sheetBackBrowse').onclick = () => openBrowseSheet()
      document.getElementById('sheetAddLine').onclick = () => {
        if (!canOrder || !sizeOk) return
        const sizeName = hasSizes ? p.sizes[sizeIndex].name : ''
        const unitPrice = price
        const key = `${p.id}::${sizeName}`
        const existing = draftLines.find((l) => `${l.productId}::${l.size || ''}` === key)
        if (existing) existing.qty = Math.min(99, existing.qty + qty)
        else {
          draftLines.push({
            productId: p.id,
            name: p.name,
            image: p.image,
            size: sizeName,
            unitPrice,
            qty,
          })
        }
        KapeTa.snack(`Added ${qty}× ${p.name}${sizeName ? ` (${sizeName})` : ''}`)
        openBrowseSheet()
      }
    }

    function openReviewSheet() {
      sheetMode = 'review'
      document.getElementById('sheet').innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-body" style="padding-top:1rem;max-height:78vh;overflow:auto">
          <h2 class="display" style="margin:0 0 .75rem;font-size:1.35rem">Review order</h2>
          <label class="field-label" for="walkName">Customer name</label>
          <input class="input" id="walkName" value="${KapeTa.escape(draftName)}" placeholder="Walk-in" maxlength="40" />

          <div style="margin-top:.85rem">
            ${draftLines.map((l, i) => `
              <div class="cart-line">
                <img src="${l.image}" alt="" />
                <div style="flex:1;min-width:0">
                  <div style="font-weight:700">${l.name}</div>
                  <div class="text-sm muted">${l.size || 'One size'} · ${KapeTa.peso(l.unitPrice)}</div>
                  <div class="qty mt-2">
                    <button type="button" data-dq="${i}">−</button>
                    <strong>${l.qty}</strong>
                    <button type="button" data-iq="${i}">+</button>
                  </div>
                </div>
                <div>
                  <div style="font-weight:800">${KapeTa.peso(l.unitPrice * l.qty)}</div>
                  <button type="button" class="btn btn-ghost btn-sm" data-rm="${i}" style="color:var(--danger);margin-top:.35rem">Remove</button>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="row-between mt-3" style="font-weight:800">
            <span>Total</span>
            <span>${KapeTa.peso(draftTotal())}</span>
          </div>

          <button class="btn btn-primary btn-block mt-3" type="button" id="placeCounter">Continue to payment</button>
          <button class="btn btn-ghost btn-block mt-2" type="button" id="backToBrowse">Add more</button>
          <button class="btn btn-ghost btn-block mt-2" type="button" id="cancelDraft" style="color:var(--danger)">Clear &amp; close</button>
        </div>`

      document.getElementById('walkName').oninput = (e) => { draftName = e.target.value }
      document.querySelectorAll('[data-dq]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.dq)
          draftLines[i].qty = Math.max(1, draftLines[i].qty - 1)
          openReviewSheet()
        }
      })
      document.querySelectorAll('[data-iq]').forEach((btn) => {
        btn.onclick = () => {
          const i = Number(btn.dataset.iq)
          draftLines[i].qty = Math.min(99, draftLines[i].qty + 1)
          openReviewSheet()
        }
      })
      document.querySelectorAll('[data-rm]').forEach((btn) => {
        btn.onclick = () => {
          draftLines.splice(Number(btn.dataset.rm), 1)
          if (!draftLines.length) openBrowseSheet()
          else openReviewSheet()
        }
      })
      document.getElementById('backToBrowse').onclick = () => openBrowseSheet()
      document.getElementById('cancelDraft').onclick = () => {
        draftLines = []
        draftName = 'Walk-in'
        closeSheet()
      }
      document.getElementById('placeCounter').onclick = () => {
        draftName = document.getElementById('walkName')?.value.trim() || 'Walk-in'
        openPaymentSheet()
      }
    }

    /* —— Payment (Cash / E-wallet) → Prepare → wait number —— */

    function paymentLabel(p) {
      if (!p) return ''
      if (p.method === 'cash' && p.received != null) return `Cash · received ${KapeTa.peso(p.received)} · change ${KapeTa.peso(p.change)}`
      return KapeTa.payName(p)
    }

    function openPaymentSheet() {
      if (!draftLines.length) return openBrowseSheet()
      sheetMode = 'payment'
      const accepted = KapeTa.shopPayments(shop)
      payState = { method: null, received: '', provider: '' }
      // Only one way to pay? Preselect it
      const only = [accepted.cash && 'cash', accepted.card && 'card', accepted.ewallet && 'ewallet'].filter(Boolean)
      if (only.length === 1) payState.method = only[0]
      if (payState.method === 'ewallet' && accepted.wallets.length === 1) payState.provider = accepted.wallets[0]
      drawPaymentSheet()
      document.getElementById('sheetBackdrop').classList.add('show')
      document.getElementById('sheet').classList.add('show')
    }

    /** Live check: what the cashier can Prepare right now */
    function paymentCheck() {
      const total = draftTotal()
      if (payState.method === 'cash') {
        const got = Math.round(Number(payState.received) || 0)
        if (!got) return { ok: false, msg: 'Enter the amount the customer gave' }
        if (got < total) return { ok: false, msg: `Short by ${KapeTa.peso(total - got)}` }
        return { ok: true, msg: `Change <strong>${KapeTa.peso(got - total)}</strong>`, change: got - total }
      }
      if (payState.method === 'card') return { ok: true, msg: 'Paid by <strong>Card</strong>' }
      if (payState.method === 'ewallet') {
        if (!payState.provider) return { ok: false, msg: 'Pick the e-wallet type' }
        return { ok: true, msg: `Paid via <strong>${KapeTa.escape(payState.provider)}</strong>` }
      }
      return { ok: false, msg: 'Choose how the customer paid' }
    }

    function drawPaymentSheet() {
      const total = draftTotal()
      const check = paymentCheck()
      const { method, received, provider } = payState
      const acc = KapeTa.shopPayments(shop)
      document.getElementById('sheet').innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-body" style="padding-top:1rem;max-height:82vh;overflow:auto">
          <p class="muted text-sm" style="margin:0;text-align:center">Total to pay</p>
          <div class="pay-total">${KapeTa.peso(total)}</div>

          <div class="pay-methods">
            ${acc.cash ? `<button type="button" class="pay-method ${method === 'cash' ? 'active' : ''}" data-method="cash">Cash</button>` : ''}
            ${acc.card ? `<button type="button" class="pay-method ${method === 'card' ? 'active' : ''}" data-method="card">Card</button>` : ''}
            ${acc.ewallet ? `<button type="button" class="pay-method ${method === 'ewallet' ? 'active' : ''}" data-method="ewallet">E-wallet</button>` : ''}
          </div>

          ${method === 'cash' ? `
            <label class="field-label" for="received">Amount received</label>
            <input class="input pay-input" id="received" type="number" inputmode="numeric" min="0" step="1" placeholder="e.g. 300" value="${received}" />
            <div class="pay-quick">
              <button type="button" data-quick="exact">Exact</button>
              ${QUICK_BILLS.map((b) => `<button type="button" data-quick="${b}">₱${b}</button>`).join('')}
            </div>
          ` : ''}

          ${method === 'ewallet' ? `
            <label class="field-label">E-wallet</label>
            <div class="pay-providers">
              ${acc.wallets.map((p) => `<button type="button" class="pay-chip ${provider === p ? 'active' : ''}" data-provider="${KapeTa.escape(p)}">${KapeTa.escape(p)}</button>`).join('')}
            </div>
          ` : ''}

          ${method ? `<div class="pay-change ${check.ok ? 'ok' : 'bad'}" id="payCheck">${check.msg}</div>` : `<p class="muted text-sm" style="margin:.75rem 0 0;text-align:center">Choose how the customer paid.</p>`}

          <button class="btn btn-primary btn-block mt-3" type="button" id="preparePay" ${check.ok ? '' : 'disabled'}>Prepare order</button>
          <button class="btn btn-ghost btn-block mt-2" type="button" id="backToReview">Back</button>
          <button class="btn btn-ghost btn-block mt-2" type="button" id="cancelPay" style="color:var(--danger)">Cancel order</button>
        </div>`

      document.querySelectorAll('[data-method]').forEach((btn) => {
        btn.onclick = () => {
          payState.method = btn.dataset.method
          if (payState.method === 'ewallet' && !payState.provider && acc.wallets.length === 1) payState.provider = acc.wallets[0]
          drawPaymentSheet()
          if (payState.method === 'cash') document.getElementById('received')?.focus()
        }
      })
      document.getElementById('received')?.addEventListener('input', (e) => {
        payState.received = e.target.value
        refreshPaymentUi()
      })
      document.querySelectorAll('[data-quick]').forEach((btn) => {
        btn.onclick = () => {
          payState.received = btn.dataset.quick === 'exact' ? String(total) : btn.dataset.quick
          drawPaymentSheet()
        }
      })
      document.querySelectorAll('[data-provider]').forEach((btn) => {
        btn.onclick = () => {
          payState.provider = btn.dataset.provider
          drawPaymentSheet()
        }
      })
      document.getElementById('preparePay').onclick = () => preparePayment()
      document.getElementById('backToReview').onclick = () => openReviewSheet()
      document.getElementById('cancelPay').onclick = () => {
        openConfirmDialog({
          title: 'Cancel this order?',
          text: 'Nothing is saved and no wait number is given.',
          confirmLabel: 'Yes, cancel',
          danger: true,
          onConfirm: () => {
            draftLines = []
            draftName = 'Walk-in'
            closeConfirmDialog()
            closeSheet()
          },
        })
      }
    }

    /** Update only the change line and Prepare button (keeps typing focus) */
    function refreshPaymentUi() {
      const check = paymentCheck()
      const box = document.getElementById('payCheck')
      if (box) {
        box.className = `pay-change ${check.ok ? 'ok' : 'bad'}`
        box.innerHTML = check.msg
      }
      const prepare = document.getElementById('preparePay')
      if (prepare) prepare.disabled = !check.ok
    }

    let placing = false

    /** The server gives the walk-in the next number in the line, so this waits for it. */
    async function preparePayment() {
      const check = paymentCheck()
      if (!check.ok || placing) return
      placing = true
      const btn = document.getElementById('preparePay')
      if (btn) {
        btn.disabled = true
        btn.textContent = 'Saving…'
      }
      try {
        const payment = payState.method === 'cash'
          ? { method: 'cash', received: payState.received }
          : payState.method === 'card'
            ? { method: 'card' }
            : { method: 'ewallet', provider: payState.provider }
        const order = await KapeTa.placeWalkIn({
          shopId: shop.id,
          customerName: draftName,
          lines: draftLines,
          payment,
        })
        draftLines = []
        draftName = 'Walk-in'
        openDoneSheet(order)
        renderLists()
      } catch (err) {
        KapeTa.snack(err.message || 'Could not place order')
        if (sheetMode === 'payment') drawPaymentSheet()
      } finally {
        placing = false
      }
    }

    function openDoneSheet(order) {
      sheetMode = 'done'
      const no = KapeTa.queueNo(order)
      document.getElementById('sheet').innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-body" style="padding-top:1rem;text-align:center">
          <p class="pill pill-success" style="display:inline-flex;margin:0">Paid · Preparing</p>
          <p class="wait-label">Queue number</p>
          <div class="wait-number">#${no}</div>
          <p class="muted" style="margin:.35rem 0 .25rem">Please wait for <strong>#${no}</strong>. We’ll call you when it’s ready.</p>
          <p class="muted text-sm" style="margin:0 0 1rem">${KapeTa.peso(order.subtotal)} · ${KapeTa.escape(paymentLabel(order.payment))}</p>
          <button class="btn btn-primary btn-block" type="button" id="doneNew">New order</button>
          <button class="btn btn-ghost btn-block mt-2" type="button" id="doneClose">Close</button>
        </div>`
      KapeTa.snack(`Queue #${no} · Preparing`)
      document.getElementById('doneNew').onclick = () => {
        closeSheet()
        openBrowseSheet()
      }
      document.getElementById('doneClose').onclick = () => closeSheet()
    }

    function closeSheet() {
      sheetMode = null
      selected = null
      document.getElementById('sheetBackdrop').classList.remove('show')
      document.getElementById('sheet').classList.remove('show')
    }

    boot()
})();
