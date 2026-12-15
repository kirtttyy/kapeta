/** Port of app/admin/shop/page.tsx */
(function () {
loadVendors(['leaflet']).then(() => {
    let shopId = ''
    let shop = null
    let account = null
    let view = 'hub' // hub | profile | location | hours | contact | notes | menu | account | message
    let draft = {}
    let productDraft = null
    let map, marker

    let cropSrc = ''
    let cropNatural = { w: 0, h: 0 }
    let cropOffset = { x: 0, y: 0 }
    let cropScale = 1
    let cropMinScale = 1
    let cropDragging = false
    let cropLast = { x: 0, y: 0 }

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      shopId = new URLSearchParams(location.search).get('id') || ''
      shop = KapeTa.shop(shopId)
      if (!shop) {
        document.getElementById('app').innerHTML = AdminUI.shell('shop', {
          title: 'Shop',
          content: `<div class="empty-panel"><p class="font-bold" style="margin:0">Shop not found</p><a class="btn btn-primary mt-3" href="/admin/shops">Back</a></div>`,
        })
        AdminUI.bindShell()
        return
      }
      refresh()
      render()
    }

    function refresh() {
      shop = KapeTa.shop(shopId)
      account = KapeTa.getAccountByShopId(shopId)
    }

    function hint(text, fallback = 'Not set') {
      const t = String(text || '').trim()
      return t || fallback
    }

    function logEdit(text) {
      KapeTa.logAdminActivity({ type: 'edit', text, shopId, storeId: account?.storeId })
    }

    function render() {
      if (map) {
        map.remove()
        map = null
        marker = null
      }
      refresh()
      if (view === 'hub') return renderHub()
      if (view === 'profile') return renderProfile()
      if (view === 'location') return renderLocation()
      if (view === 'hours') return renderHours()
      if (view === 'contact') return renderContact()
      if (view === 'notes') return renderNotes()
      if (view === 'menu') return renderMenu()
      if (view === 'account') return renderAccount()
      if (view === 'message') return renderMessage()
    }

    function go(next) {
      view = next
      draft = {}
      productDraft = null
      render()
    }

    function editorShell(title, bodyHtml, { saveLabel = 'Save' } = {}) {
      document.getElementById('app').innerHTML = AdminUI.shell('shop', {
        title,
        subtitle: shop.name,
        content: `
          <div class="owner-back-wrap">
            <button type="button" class="back-btn" id="backHub">${Icons.back}<span>Shop</span></button>
          </div>
          <div class="settings-edit">${bodyHtml}
            <div class="settings-edit-actions">
              <button type="button" class="btn btn-ghost" id="cancelEdit">Cancel</button>
              <button type="button" class="btn btn-primary" id="saveEdit">${saveLabel}</button>
            </div>
          </div>
        `,
      })
      AdminUI.bindShell()
      document.getElementById('backHub').onclick = () => go('hub')
      document.getElementById('cancelEdit').onclick = () => go('hub')
    }

    function renderHub() {
      const status = account ? KapeTa.accountStatus(account) : 'seed'
      const products = KapeTa.productsOf(shop.id)
      const selling = products.filter((p) => p.available).length

      document.getElementById('app').innerHTML = AdminUI.shell('shop', {
        title: shop.name,
        subtitle: 'View only. The café edits its own page. You can suspend the account or send a notice.',
        content: `
          <div class="owner-back-wrap">
            <a class="back-btn" href="/admin/shops" style="text-decoration:none">${Icons.back}<span>All shops</span></a>
          </div>
          <div class="row-between" style="margin-bottom:.85rem;gap:.5rem;flex-wrap:wrap">
            <span class="pill ${AdminUI.accountPill(status)}">${status}</span>
            <span class="pill ${shop.open ? 'pill-go' : 'pill-closed'}">${shop.open ? 'Open' : 'Closed'}</span>
          </div>

          <div class="settings-list">
            <div class="settings-row is-view">
              <div>
                <strong>Profile</strong>
                <div class="hint">${hint(shop.name)} · ${hint(shop.description, 'No description')}</div>
              </div>
            </div>
            <div class="settings-row is-view">
              <div>
                <strong>Location</strong>
                <div class="hint">${hint(shop.area)} · ${hint(shop.address)}</div>
              </div>
            </div>
            <div class="settings-row is-view">
              <div>
                <strong>Hours</strong>
                <div class="hint">${shop.openTime || '07:00'} – ${shop.closeTime || '21:00'} · ${shop.open ? 'Open' : 'Closed'}</div>
              </div>
            </div>
            <div class="settings-row is-view">
              <div>
                <strong>Owner contact</strong>
                <div class="hint">${hint(account?.ownerName, 'No owner yet')} · ${hint(account?.phone, 'No phone')}</div>
              </div>
            </div>
            <div class="settings-row is-view">
              <div>
                <strong>Pickup notes</strong>
                <div class="hint">${hint(shop.pickupNotes, 'None')}</div>
              </div>
            </div>
            <div class="settings-row is-view">
              <div>
                <strong>Menu</strong>
                <div class="hint">${products.length} item${products.length === 1 ? '' : 's'} · ${selling} selling</div>
              </div>
            </div>
            ${account ? `
              <button type="button" class="settings-row" data-go="account">
                <div>
                  <strong>Suspend or approve</strong>
                  <div class="hint">Store ID ${hint(account.storeId)} · ${status}</div>
                </div>
                <span class="chev">›</span>
              </button>
            ` : ''}
            <button type="button" class="settings-row" data-go="message">
              <div>
                <strong>Message Partner</strong>
                <div class="hint">Shows in their Announcements · no reply</div>
              </div>
              <span class="chev">›</span>
            </button>
          </div>
        `,
      })
      AdminUI.bindShell()
      document.querySelectorAll('[data-go]').forEach((btn) => {
        btn.onclick = () => go(btn.dataset.go)
      })
    }

    function renderProfile() {
      draft.image = shop.image || ''
      editorShell('Profile', `
        <label class="field-label" for="name">Shop name</label>
        <input class="input" id="name" value="${KapeTa.escape(shop.name || '')}" />
        <label class="field-label" for="description">Description</label>
        <textarea class="input textarea" id="description" rows="3">${KapeTa.escape(shop.description || '')}</textarea>
        <label class="field-label">Shop photo</label>
        <div class="image-picker">
          <img id="shopPreview" src="${draft.image || ''}" alt="" />
          <div>
            <input type="file" id="shopImgFile" accept="image/*" hidden />
            <button type="button" class="btn btn-ghost btn-sm" id="shopImgBtn">Choose &amp; crop</button>
            <p class="muted text-sm" style="margin:.35rem 0 0">Same square crop Partner uses.</p>
          </div>
        </div>
      `)
      document.getElementById('shopImgBtn').onclick = () => document.getElementById('shopImgFile').click()
      document.getElementById('shopImgFile').onchange = async (e) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (!file) return
        try {
          const raw = await KapeTa.readImageFile(file, 1400)
          openCropper(raw, (cropped) => {
            draft.image = cropped
            document.getElementById('shopPreview').src = cropped
            KapeTa.snack('Photo cropped')
          })
        } catch (err) {
          KapeTa.snack(err.message || 'Could not add photo')
        }
      }
      document.getElementById('saveEdit').onclick = () => {
        try {
          const name = document.getElementById('name').value.trim()
          if (!name) throw new Error('Enter shop name')
          KapeTa.persistShop(shop.id, {
            name,
            description: document.getElementById('description').value.trim(),
            image: draft.image != null ? draft.image : shop.image,
          })
          logEdit(`Edited profile · ${name}`)
          KapeTa.snack('Profile saved')
          go('hub')
        } catch (err) {
          KapeTa.snack(err.message || 'Could not save')
        }
      }
    }

    function renderLocation() {
      draft.lat = Number(shop.lat) || 6.9547
      draft.lng = Number(shop.lng) || 126.2165
      editorShell('Location', `
        <label class="field-label" for="area">Area</label>
        <input class="input" id="area" value="${KapeTa.escape(shop.area || '')}" />
        <label class="field-label" for="address">Address</label>
        <input class="input" id="address" value="${KapeTa.escape(shop.address || '')}" />
        <label class="field-label">Pin on map</label>
        <p class="pin-map-hint" id="pinHint">Tap or drag the pin.</p>
        <div class="pin-map-wrap"><div class="pin-map" id="pinMap"></div></div>
      `)
      initPinMap()
      document.getElementById('saveEdit').onclick = () => {
        try {
          const area = document.getElementById('area').value.trim()
          const address = document.getElementById('address').value.trim()
          if (!area || !address) throw new Error('Area and address required')
          KapeTa.persistShop(shop.id, {
            area,
            address,
            lat: draft.lat,
            lng: draft.lng,
          })
          logEdit(`Edited location · ${shop.name}`)
          KapeTa.snack('Location saved')
          go('hub')
        } catch (err) {
          KapeTa.snack(err.message || 'Could not save')
        }
      }
    }

    function renderHours() {
      editorShell('Hours & open', `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:.65rem">
          <div>
            <label class="field-label" for="openTime">Opens</label>
            <input class="input" id="openTime" type="time" value="${shop.openTime || '07:00'}" />
          </div>
          <div>
            <label class="field-label" for="closeTime">Closes</label>
            <input class="input" id="closeTime" type="time" value="${shop.closeTime || '21:00'}" />
          </div>
        </div>
        <div class="switch-row" style="margin-top:.85rem">
          <span style="font-weight:700">Open for customers</span>
          <input type="checkbox" id="open" ${shop.open ? 'checked' : ''} />
        </div>
        <p class="muted text-sm" style="margin:.45rem 0 0">Same Open/Closed Partner toggles in their sidebar.</p>
      `)
      document.getElementById('saveEdit').onclick = () => {
        KapeTa.persistShop(shop.id, {
          openTime: document.getElementById('openTime').value || '07:00',
          closeTime: document.getElementById('closeTime').value || '21:00',
          open: !!document.getElementById('open').checked,
        })
        logEdit(`Edited hours · ${shop.name}`)
        KapeTa.snack('Hours saved')
        go('hub')
      }
    }

    function renderContact() {
      if (!account) {
        editorShell('Owner contact', `<p class="muted" style="margin:0">No Partner account linked (seed shop).</p>`, { saveLabel: 'Back' })
        document.getElementById('saveEdit').onclick = () => go('hub')
        return
      }
      editorShell('Owner contact', `
        <label class="field-label" for="lastName">Last name</label>
        <input class="input" id="lastName" value="${KapeTa.escape(account.ownerLastName || '')}" />
        <label class="field-label" for="firstName">First name</label>
        <input class="input" id="firstName" value="${KapeTa.escape(account.ownerFirstName || '')}" />
        <label class="field-label" for="mi">MI <span class="muted text-sm">(optional)</span></label>
        <input class="input" id="mi" value="${KapeTa.escape(account.ownerMi || '')}" maxlength="2" style="text-transform:uppercase;max-width:5.5rem" />
        <label class="field-label" for="phone">Contact number</label>
        <input class="input" id="phone" type="tel" value="${KapeTa.escape(account.phone || '')}" />
        <p class="muted text-sm" style="margin:.45rem 0 0">From Partner registration / Settings → Owner contact.</p>
      `)
      const formatMi = (raw) => {
        const letter = String(raw || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1)
        return letter ? `${letter}.` : ''
      }
      document.getElementById('mi').addEventListener('input', (e) => {
        const next = formatMi(e.target.value)
        if (e.target.value !== next) e.target.value = next
      })
      document.getElementById('saveEdit').onclick = () => {
        try {
          KapeTa.updateOwnerContact(shop.id, {
            lastName: document.getElementById('lastName').value,
            firstName: document.getElementById('firstName').value,
            mi: document.getElementById('mi').value,
            phone: document.getElementById('phone').value,
          })
          logEdit(`Edited owner contact · ${shop.name}`)
          KapeTa.snack('Owner contact saved')
          go('hub')
        } catch (err) {
          KapeTa.snack(err.message || 'Could not save')
        }
      }
    }

    function renderNotes() {
      editorShell('Pickup notes', `
        <label class="field-label" for="pickupNotes">Note for customers</label>
        <textarea class="input textarea" id="pickupNotes" rows="4" maxlength="160">${KapeTa.escape(shop.pickupNotes || '')}</textarea>
      `)
      document.getElementById('saveEdit').onclick = () => {
        KapeTa.persistShop(shop.id, {
          pickupNotes: document.getElementById('pickupNotes').value.trim().slice(0, 160),
        })
        logEdit(`Edited pickup notes · ${shop.name}`)
        KapeTa.snack('Notes saved')
        go('hub')
      }
    }

    function sizeSummary(p) {
      if (!p.sizes?.length) return p.available ? `₱${p.price ?? 0}` : 'Off'
      const on = p.sizes.filter((s) => s.available !== false)
      if (!p.available) return 'Off'
      if (!on.length) return 'All sizes off'
      return on.map((s) => `${s.name} ₱${s.price}`).join(' · ')
    }

    function renderMenu() {
      const list = KapeTa.productsOf(shop.id)
      const cats = shop.categories || []
      document.getElementById('app').innerHTML = AdminUI.shell('shop', {
        title: 'Menu',
        subtitle: shop.name,
        content: `
          <div class="owner-back-wrap">
            <button type="button" class="back-btn" id="backHub">${Icons.back}<span>Shop</span></button>
          </div>
          <p class="muted text-sm" style="margin:0 0 .75rem">Same products Partner sells. Edit when needed.</p>
          <button class="btn btn-primary btn-block" type="button" id="addProduct" style="margin-bottom:.75rem">+ Product</button>
          <div id="list">
            ${list.map((p) => `
              <button type="button" class="settings-row" data-edit="${p.id}" style="margin-bottom:.55rem;width:100%;text-align:left">
                <div style="display:flex;gap:.65rem;align-items:center;min-width:0">
                  <img src="${p.image}" alt="" style="width:2.6rem;height:2.6rem;border-radius:.65rem;object-fit:cover;flex-shrink:0" />
                  <div style="min-width:0">
                    <strong>${KapeTa.escape(p.name)}</strong>
                    <div class="hint">${sizeSummary(p)} · ${KapeTa.escape(cats.find((c) => c.id === p.category)?.name || p.category || '')}</div>
                  </div>
                </div>
                <span class="pill ${p.available ? 'pill-go' : 'pill-closed'}">${p.available ? 'On' : 'Off'}</span>
              </button>
            `).join('') || `<div class="empty-panel"><p class="font-bold" style="margin:0">No products yet</p></div>`}
          </div>
        `,
      })
      AdminUI.bindShell()
      document.getElementById('backHub').onclick = () => go('hub')
      document.getElementById('addProduct').onclick = () => openProductEditor(null)
      document.querySelectorAll('[data-edit]').forEach((btn) => {
        btn.onclick = () => openProductEditor(KapeTa.product(btn.dataset.edit))
      })
    }

    function openProductEditor(product) {
      productDraft = product
        ? JSON.parse(JSON.stringify(KapeTa.normalizeProduct(product)))
        : {
            id: `p-${Date.now().toString(36)}`,
            shopId: shop.id,
            name: '',
            description: '',
            category: shop.categories?.[0]?.id || 'hot-coffee',
            image: '/no-photo.svg',
            available: true,
            sizeStyle: 'sml',
            sortOrder: (KapeTa.productsOf(shop.id).reduce((m, p) => Math.max(m, Number(p.sortOrder) || 0), 0) + 10),
            sizes: [
              { name: 'Small', price: 120, available: true },
              { name: 'Medium', price: 140, available: true },
              { name: 'Large', price: 160, available: true },
            ],
            price: 100,
          }
      drawProductSheet()
      document.getElementById('sheetBackdrop').classList.add('show')
      document.getElementById('sheet').classList.add('show')
    }

    function drawProductSheet() {
      const p = productDraft
      const cats = shop.categories || []
      const exists = !!KapeTa.product(p.id)
      const sheet = document.getElementById('sheet')
      sheet.innerHTML = `
        <div class="sheet-head row-between">
          <strong>${exists ? 'Edit product' : 'New product'}</strong>
          <button type="button" class="btn btn-ghost btn-sm" id="closeSheet">Close</button>
        </div>
        <div class="sheet-body" style="display:grid;gap:.65rem;padding:0 1rem 1.25rem">
          <label class="field-label" for="pName">Name</label>
          <input class="input" id="pName" value="${KapeTa.escape(p.name || '')}" />
          <label class="field-label" for="pDesc">Description</label>
          <textarea class="input textarea" id="pDesc" rows="2">${KapeTa.escape(p.description || '')}</textarea>
          <label class="field-label" for="pCat">Category</label>
          <select class="input" id="pCat">
            ${cats.map((c) => `<option value="${c.id}" ${p.category === c.id ? 'selected' : ''}>${KapeTa.escape(c.name)}</option>`).join('') || `<option value="hot-coffee">Hot coffee</option>`}
          </select>
          <div class="switch-row">
            <span style="font-weight:700">Selling</span>
            <input type="checkbox" id="pSell" ${p.available ? 'checked' : ''} />
          </div>
          <label class="field-label">Photo</label>
          <div class="image-picker">
            <img id="pPreview" src="${p.image || ''}" alt="" />
            <div>
              <input type="file" id="pImgFile" accept="image/*" hidden />
              <button type="button" class="btn btn-ghost btn-sm" id="pImgBtn">Choose &amp; crop</button>
            </div>
          </div>
          ${p.sizeStyle === 'none' || !p.sizes?.length ? `
            <label class="field-label" for="pPrice">Price (₱)</label>
            <input class="input" id="pPrice" type="number" min="0" step="1" value="${p.price ?? 0}" />
          ` : `
            <div style="font-weight:700;margin-top:.25rem">Sizes</div>
            ${p.sizes.map((s, i) => `
              <div style="display:grid;grid-template-columns:1fr 5rem auto;gap:.45rem;align-items:center">
                <input class="input" data-sn="${i}" value="${KapeTa.escape(s.name)}" />
                <input class="input" data-sp="${i}" type="number" min="0" value="${s.price}" />
                <label class="text-sm" style="display:flex;align-items:center;gap:.25rem"><input type="checkbox" data-sa="${i}" ${s.available !== false ? 'checked' : ''} /> On</label>
              </div>
            `).join('')}
          `}
          <button type="button" class="btn btn-primary btn-block" id="saveProduct">Save product</button>
          ${exists ? `<button type="button" class="btn btn-danger btn-block" id="deleteProduct">Delete</button>` : ''}
        </div>
      `

      document.getElementById('closeSheet').onclick = closeSheet
      document.getElementById('pImgBtn').onclick = () => document.getElementById('pImgFile').click()
      document.getElementById('pImgFile').onchange = async (e) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (!file) return
        try {
          const raw = await KapeTa.readImageFile(file, 1400)
          openCropper(raw, (cropped) => {
            productDraft.image = cropped
            document.getElementById('pPreview').src = cropped
          })
        } catch (err) {
          KapeTa.snack(err.message || 'Could not add photo')
        }
      }
      document.getElementById('saveProduct').onclick = () => {
        try {
          productDraft.name = document.getElementById('pName').value.trim()
          if (!productDraft.name) throw new Error('Enter product name')
          productDraft.description = document.getElementById('pDesc').value.trim()
          productDraft.category = document.getElementById('pCat').value
          productDraft.available = !!document.getElementById('pSell').checked
          if (!productDraft.sizes?.length || productDraft.sizeStyle === 'none') {
            productDraft.price = Number(document.getElementById('pPrice')?.value) || 0
            productDraft.sizes = []
            productDraft.sizeStyle = 'none'
          } else {
            productDraft.sizes = productDraft.sizes.map((s, i) => ({
              name: document.querySelector(`[data-sn="${i}"]`)?.value.trim() || s.name,
              price: Number(document.querySelector(`[data-sp="${i}"]`)?.value) || s.price,
              available: !!document.querySelector(`[data-sa="${i}"]`)?.checked,
            }))
          }
          KapeTa.persistProduct(productDraft)
          logEdit(`Edited menu · ${productDraft.name} · ${shop.name}`)
          KapeTa.snack('Product saved')
          closeSheet()
          renderMenu()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not save')
        }
      }
      document.getElementById('deleteProduct')?.addEventListener('click', () => {
        const target = productDraft
        openConfirm({
          title: 'Delete this product?',
          text: `“${target.name || 'Item'}” will disappear from ${shop.name}’s menu for customers.`,
          confirmLabel: 'Delete',
          onConfirm: () => {
            KapeTa.removeProduct(target.id)
            logEdit(`Deleted product · ${target.name} · ${shop.name}`)
            KapeTa.snack('Product deleted')
            closeConfirm()
            closeSheet()
            renderMenu()
          },
        })
      })
    }

    function openConfirm({ title, text, confirmLabel, onConfirm }) {
      const dialog = document.getElementById('confirmDialog')
      const backdrop = document.getElementById('confirmBackdrop')
      dialog.innerHTML = `
        <h2 class="display" style="margin:0 0 .4rem;font-size:1.35rem">${KapeTa.escape(title)}</h2>
        <p class="muted text-sm" style="margin:0 0 .85rem">${KapeTa.escape(text)}</p>
        <div class="owner-confirm-actions">
          <button type="button" class="btn btn-ghost" id="confirmNo">Keep</button>
          <button type="button" class="btn btn-danger-solid" id="confirmYes">${KapeTa.escape(confirmLabel)}</button>
        </div>`
      backdrop.classList.add('show')
      dialog.classList.add('show')
      document.getElementById('confirmNo').onclick = closeConfirm
      backdrop.onclick = closeConfirm
      document.getElementById('confirmYes').onclick = () => onConfirm?.()
    }

    function closeConfirm() {
      document.getElementById('confirmBackdrop').classList.remove('show')
      document.getElementById('confirmDialog').classList.remove('show')
    }

    function closeSheet() {
      document.getElementById('sheetBackdrop').classList.remove('show')
      document.getElementById('sheet').classList.remove('show')
      productDraft = null
    }

    function renderAccount() {
      if (!account) {
        go('hub')
        return
      }
      const status = KapeTa.accountStatus(account)
      document.getElementById('app').innerHTML = AdminUI.shell('shop', {
        title: 'Account',
        subtitle: shop.name,
        content: `
          <div class="owner-back-wrap">
            <button type="button" class="back-btn" id="backHub">${Icons.back}<span>Shop</span></button>
          </div>
          <div class="settings-edit">
            <p class="text-sm muted" style="margin:0">Store ID is fixed from registration. Password stays with the Partner.</p>
            <div style="font-weight:800;font-size:1.15rem;margin:.35rem 0 .85rem">${KapeTa.escape(account.storeId)}</div>
            <p class="text-sm muted" style="margin:0 0 .65rem">Status: <strong>${status}</strong>${account.rejectReason ? ` · ${KapeTa.escape(account.rejectReason)}` : ''}</p>
            <p class="text-sm muted" style="margin:0 0 .85rem">Registered ${KapeTa.formatWhen(account.createdAt)}</p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:.55rem">
              ${status !== 'approved' ? `<button type="button" class="btn btn-go" id="approveBtn">Approve</button>` : `<span></span>`}
              ${status !== 'rejected'
                ? `<button type="button" class="btn btn-danger" id="rejectBtn">Suspend</button>`
                : `<button type="button" class="btn btn-go" id="approveBtn">Re-approve</button>`}
            </div>
          </div>
        `,
      })
      AdminUI.bindShell()
      document.getElementById('backHub').onclick = () => go('hub')
      document.getElementById('approveBtn')?.addEventListener('click', () => {
        try {
          KapeTa.approveStore(account.storeId)
          KapeTa.snack('Approved')
          go('hub')
        } catch (err) {
          KapeTa.snack(err.message || 'Could not approve')
        }
      })
      document.getElementById('rejectBtn')?.addEventListener('click', () => {
        try {
          KapeTa.rejectStore(account.storeId, 'Suspended by admin')
          KapeTa.snack('Suspended')
          go('hub')
        } catch (err) {
          KapeTa.snack(err.message || 'Could not suspend')
        }
      })
    }

    function renderMessage() {
      editorShell('Message Partner', `
        <p class="muted text-sm" style="margin:0 0 .65rem">One-way notice. Partner sees a modal — they cannot reply.</p>
        <label class="field-label" for="msgTitle">Title</label>
        <input class="input" id="msgTitle" placeholder="e.g. Please update your map pin" maxlength="80" />
        <label class="field-label" for="msgBody">Message</label>
        <textarea class="input textarea" id="msgBody" rows="4" maxlength="500" placeholder="Write a short notice"></textarea>
      `, { saveLabel: 'Send notice' })
      document.getElementById('saveEdit').onclick = () => {
        try {
          KapeTa.sendAdminMessage({
            shopId: shop.id,
            title: document.getElementById('msgTitle').value,
            body: document.getElementById('msgBody').value,
          })
          KapeTa.snack('Notice sent')
          go('hub')
        } catch (err) {
          KapeTa.snack(err.message || 'Could not send')
        }
      }
    }

    function setPin(lat, lng) {
      draft.lat = Number(lat)
      draft.lng = Number(lng)
      if (!marker) {
        marker = L.marker([draft.lat, draft.lng], { draggable: true }).addTo(map)
        marker.on('dragend', () => {
          const p = marker.getLatLng()
          setPin(p.lat, p.lng)
        })
      } else {
        marker.setLatLng([draft.lat, draft.lng])
      }
      const hintEl = document.getElementById('pinHint')
      if (hintEl) {
        hintEl.innerHTML = `Pinned at <strong>${draft.lat.toFixed(5)}, ${draft.lng.toFixed(5)}</strong>`
      }
    }

    function initPinMap() {
      const el = document.getElementById('pinMap')
      if (!el || typeof L === 'undefined') return
      map = L.map(el, { zoomControl: false }).setView([draft.lat, draft.lng], 16)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map)
      L.control.zoom({ position: 'topright' }).addTo(map)
      setPin(draft.lat, draft.lng)
      map.on('click', (e) => {
        setPin(e.latlng.lat, e.latlng.lng)
        map.panTo(e.latlng)
      })
      setTimeout(() => map.invalidateSize(), 80)
    }

    function openCropper(dataUrl, onDone) {
      cropSrc = dataUrl
      const img = document.getElementById('cropImg')
      const stage = document.getElementById('cropStage')
      img.onload = () => {
        cropNatural = { w: img.naturalWidth, h: img.naturalHeight }
        const stageSize = stage.clientWidth
        cropMinScale = Math.max(stageSize / cropNatural.w, stageSize / cropNatural.h)
        cropScale = cropMinScale
        cropOffset = { x: 0, y: 0 }
        document.getElementById('cropZoom').min = String(cropMinScale)
        document.getElementById('cropZoom').max = String(cropMinScale * 3)
        document.getElementById('cropZoom').value = String(cropScale)
        applyCropTransform()
        document.getElementById('cropBackdrop').classList.add('show')
        document.getElementById('cropModal').classList.add('show')
      }
      img.src = dataUrl
      window.__cropDone = onDone
    }

    function applyCropTransform() {
      const img = document.getElementById('cropImg')
      const w = cropNatural.w * cropScale
      const h = cropNatural.h * cropScale
      img.style.width = `${w}px`
      img.style.height = `${h}px`
      img.style.transform = `translate(calc(-50% + ${cropOffset.x}px), calc(-50% + ${cropOffset.y}px))`
    }

    function clampCropOffset() {
      const stageSize = document.getElementById('cropStage').clientWidth
      const w = cropNatural.w * cropScale
      const h = cropNatural.h * cropScale
      const maxX = Math.max(0, (w - stageSize) / 2)
      const maxY = Math.max(0, (h - stageSize) / 2)
      cropOffset.x = Math.min(maxX, Math.max(-maxX, cropOffset.x))
      cropOffset.y = Math.min(maxY, Math.max(-maxY, cropOffset.y))
    }

    function closeCrop() {
      document.getElementById('cropBackdrop').classList.remove('show')
      document.getElementById('cropModal').classList.remove('show')
      window.__cropDone = null
    }

    document.getElementById('cropZoom').oninput = (e) => {
      cropScale = Number(e.target.value)
      clampCropOffset()
      applyCropTransform()
    }

    ;(() => {
      const stage = document.getElementById('cropStage')
      stage.addEventListener('pointerdown', (e) => {
        cropDragging = true
        cropLast = { x: e.clientX, y: e.clientY }
        stage.setPointerCapture(e.pointerId)
      })
      stage.addEventListener('pointermove', (e) => {
        if (!cropDragging) return
        cropOffset.x += e.clientX - cropLast.x
        cropOffset.y += e.clientY - cropLast.y
        cropLast = { x: e.clientX, y: e.clientY }
        clampCropOffset()
        applyCropTransform()
      })
      stage.addEventListener('pointerup', () => { cropDragging = false })
      stage.addEventListener('pointercancel', () => { cropDragging = false })
    })()

    document.getElementById('cropCancel').onclick = closeCrop
    document.getElementById('cropBackdrop').onclick = closeCrop
    document.getElementById('cropApply').onclick = async () => {
      try {
        const stageSize = document.getElementById('cropStage').clientWidth
        const dispW = cropNatural.w * cropScale
        const dispH = cropNatural.h * cropScale
        const left = (dispW - stageSize) / 2 - cropOffset.x
        const top = (dispH - stageSize) / 2 - cropOffset.y
        const x = left / cropScale
        const y = top / cropScale
        const side = stageSize / cropScale
        const cropped = await KapeTa.cropImageRect(cropSrc, {
          x: Math.max(0, x),
          y: Math.max(0, y),
          w: Math.min(side, cropNatural.w),
          h: Math.min(side, cropNatural.h),
        })
        const done = window.__cropDone
        closeCrop()
        if (done) done(cropped)
      } catch (err) {
        KapeTa.snack(err.message || 'Could not crop')
      }
    }

    document.getElementById('sheetBackdrop').onclick = closeSheet

    boot()
    })
})();
