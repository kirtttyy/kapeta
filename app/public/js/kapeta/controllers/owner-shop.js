/** Port of app/owner/shop/page.tsx */
(function () {
loadVendors(['leaflet']).then(() => {
    let shop
    let account
    let view = 'hub' // hub | profile | location | hours | contact | notes
    let dirty = false
    let draft = {}
    let map, marker
    let pendingSave = null
    let pendingDiscard = null

    // crop state
    let cropSrc = ''
    let cropNatural = { w: 0, h: 0 }
    let cropOffset = { x: 0, y: 0 }
    let cropScale = 1
    let cropMinScale = 1
    let cropDragging = false
    let cropLast = { x: 0, y: 0 }

    async function boot() {
      await KapeTa.load()
      shop = KapeTa.requireOwner()
      if (!shop) return
      account = KapeTa.getAccountByShopId(shop.id)
      render()
    }

    function hint(text, fallback = 'Not set') {
      const t = String(text || '').trim()
      return t || fallback
    }

    function markDirty() {
      dirty = true
    }

    function openConfirm({ onSave, onDiscard }) {
      pendingSave = onSave
      pendingDiscard = onDiscard
      document.getElementById('confirmBackdrop').classList.add('show')
      document.getElementById('confirmDialog').classList.add('show')
    }

    function closeConfirm() {
      document.getElementById('confirmBackdrop').classList.remove('show')
      document.getElementById('confirmDialog').classList.remove('show')
      pendingSave = null
      pendingDiscard = null
    }

    function leaveEditor(next = 'hub') {
      if (!dirty) {
        view = next
        draft = {}
        render()
        return
      }
      openConfirm({
        onSave: () => {
          try {
            saveCurrentSection()
            dirty = false
            view = next
            draft = {}
            closeConfirm()
            render()
            KapeTa.snack('Saved')
          } catch (err) {
            KapeTa.snack(err.message || 'Could not save')
          }
        },
        onDiscard: () => {
          dirty = false
          view = next
          draft = {}
          closeConfirm()
          render()
        },
      })
    }

    function render() {
      if (map) {
        map.remove()
        map = null
        marker = null
      }

      if (view === 'hub') return renderHub()
      if (view === 'profile') return renderProfile()
      if (view === 'location') return renderLocation()
      if (view === 'hours') return renderHours()
      if (view === 'contact') return renderContact()
      if (view === 'notes') return renderNotes()
      if (view === 'password') return renderPassword()
      if (view === 'payments') return renderPayments()
      if (view === 'prep') return renderPrep()
      if (view === 'passport') return renderPassport()
    }

    function row(go, title, text) {
      return `<button type="button" class="settings-row" data-go="${go}"><div><strong>${title}</strong><div class="hint">${KapeTa.escape(text)}</div></div><span class="chev">›</span></button>`
    }

    function renderHub() {
      shop = KapeTa.shop(shop.id)
      account = KapeTa.getAccountByShopId(shop.id)
      const pay = KapeTa.shopPayments(shop)
      const payHint = [pay.cash && 'Cash', pay.card && 'Card', pay.ewallet && `E-wallet (${pay.wallets.join(', ')})`].filter(Boolean).join(' · ')
      const pp = KapeTa.shopPassport(shop)
      const passHint = pp.on ? `Every ${pp.goal} orders · ${pp.reward}` : 'Off'
      document.getElementById('app').innerHTML = OwnerUI.shell('shop', {
        title: 'Settings',
        subtitle: 'Your café profile',
        lead: 'Your café’s details. Customers see the name, logo, hours and notes on your café page.',
        content: `
          <section class="pt-profile">
            ${KapeTa.shopLogoHtml(shop, 'xl')}
            <div class="pt-profile-text">
              <h2>${KapeTa.escape(shop.name)}</h2>
              <p>${KapeTa.escape(hint(shop.area, 'Add your area'))}</p>
              <span class="pill ${shop.open ? 'pill-open' : 'pill-soft'}">${shop.open ? 'Open for orders' : 'Closed'}</span>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="profile">Edit</button>
          </section>
          <div class="pt-section"><h2>Your café</h2></div>
          <div class="settings-list">
            ${row('profile', 'Profile', `${hint(shop.name)} · ${hint(shop.description, 'No description')}`)}
            ${row('location', 'Location', `${hint(shop.area)} · ${hint(shop.address)}`)}
            ${row('hours', 'Hours', `${shop.openTime || '07:00'} – ${shop.closeTime || '21:00'}`)}
            ${row('notes', 'Pickup notes', hint(shop.pickupNotes, 'e.g. Enter side door'))}
          </div>
          <div class="pt-section"><h2>Orders</h2></div>
          <div class="settings-list">
            ${row('payments', 'Payments', payHint)}
            ${row('prep', 'Prep time', `About ${KapeTa.shopPrepMin(shop)} min per order`)}
            ${row('passport', 'Coffee Passport', passHint)}
          </div>
          <div class="pt-section"><h2>Account</h2></div>
          <div class="settings-list">
            ${row('contact', 'Owner contact', `${hint(account?.ownerName, 'Add owner name')} · ${hint(account?.phone, 'Add phone')}`)}
            ${row('password', 'Password', account?.isDemo ? 'Demo account — shared password' : account?.passwordChangedAt ? `Changed ${KapeTa.formatWhen(account.passwordChangedAt)}` : 'Change your login password')}
          </div>
          <div class="settings-account">
            <div class="text-sm muted">Store ID</div>
            <div style="font-weight:800;margin-top:.2rem">${account?.storeId || '—'}</div>
            <p class="muted text-sm" style="margin:.45rem 0 0">Login ID is fixed. Use the Open / Closed switch at the top to take orders or pause.</p>
          </div>
          <div class="pt-logout-row">
            <button type="button" class="btn btn-ghost btn-block" data-owner-logout>Log out</button>
          </div>
        `,
      })
      OwnerUI.bindShell()
      document.querySelectorAll('[data-go]').forEach((btn) => {
        btn.onclick = () => {
          view = btn.dataset.go
          dirty = false
          draft = {}
          render()
        }
      })
    }

    function editorShell(title, bodyHtml) {
      document.getElementById('app').innerHTML = OwnerUI.shell('shop', {
        title,
        subtitle: 'Settings',
        content: `
          <div class="owner-back-wrap">${OwnerUI.backBtn('Settings', { id: 'backHub' })}</div>
          <div class="settings-edit">${bodyHtml}
            <div class="settings-edit-actions">
              <button type="button" class="btn btn-ghost" id="cancelEdit">Cancel</button>
              <button type="button" class="btn btn-primary" id="saveEdit">Save</button>
            </div>
          </div>
        `,
      })
      OwnerUI.bindShell()
      document.getElementById('backHub').onclick = () => leaveEditor('hub')
      document.getElementById('cancelEdit').onclick = () => leaveEditor('hub')
      document.getElementById('saveEdit').onclick = () => {
        try {
          saveCurrentSection()
          dirty = false
          view = 'hub'
          draft = {}
          render()
          KapeTa.snack('Saved')
        } catch (err) {
          KapeTa.snack(err.message || 'Could not save')
        }
      }
    }

    function saveCurrentSection() {
      if (view === 'profile') {
        const name = document.getElementById('name').value.trim()
        if (!name) throw new Error('Enter shop name')
        const nextImage = draft.image != null ? draft.image : shop.image
        KapeTa.persistShop(shop.id, {
          name,
          description: document.getElementById('description').value.trim(),
          image: nextImage,
          coverPlaceholder: KapeTa.isPlaceholderImage(nextImage),
          logo: draft.logo != null ? draft.logo : shop.logo || '',
        })
      } else if (view === 'location') {
        const area = document.getElementById('area').value.trim()
        const address = document.getElementById('address').value.trim()
        if (!area) throw new Error('Enter area')
        if (!address) throw new Error('Enter address')
        KapeTa.persistShop(shop.id, {
          area,
          address,
          lat: draft.lat != null ? draft.lat : Number(shop.lat),
          lng: draft.lng != null ? draft.lng : Number(shop.lng),
        })
      } else if (view === 'hours') {
        KapeTa.persistShop(shop.id, {
          openTime: document.getElementById('openTime').value || '07:00',
          closeTime: document.getElementById('closeTime').value || '21:00',
        })
      } else if (view === 'contact') {
        KapeTa.updateOwnerContact(shop.id, {
          lastName: document.getElementById('lastName').value,
          firstName: document.getElementById('firstName').value,
          mi: document.getElementById('mi').value,
          phone: document.getElementById('phone').value,
        })
      } else if (view === 'notes') {
        KapeTa.persistShop(shop.id, {
          pickupNotes: document.getElementById('pickupNotes').value.trim().slice(0, 160),
        })
      } else if (view === 'payments') {
        const cash = document.getElementById('payCash').checked
        const card = document.getElementById('payCard').checked
        const ewallet = document.getElementById('payWallet').checked
        const wallets = ewallet ? draft.wallets : []
        if (!cash && !card && !ewallet) throw new Error('Turn on at least one way to pay')
        if (ewallet && !wallets.length) throw new Error('Pick at least one e-wallet')
        // Customers need something to pay to: a QR, a number, or both
        const walletInfo = {}
        for (const w of wallets) {
          const d = draft.info?.[w] || {}
          const qr = String(d.qr || '')
          const number = String(d.number || '').trim().slice(0, 30)
          const name = String(d.name || '').trim().slice(0, 60)
          if (!qr && !number) throw new Error(`Add a QR or a number for ${w}`)
          walletInfo[w] = { qr, number, name }
        }
        KapeTa.persistShop(shop.id, { payments: { cash, card, ewallet, wallets, walletInfo } })
      } else if (view === 'prep') {
        const n = Math.round(Number(document.getElementById('prepMin').value))
        if (!(n >= 1 && n <= 60)) throw new Error('Enter minutes from 1 to 60')
        KapeTa.persistShop(shop.id, { prepMin: n })
      } else if (view === 'passport') {
        const on = document.getElementById('ppOn').checked
        const goal = Math.round(Number(document.getElementById('ppGoal').value))
        const reward = document.getElementById('ppReward').value.trim()
        if (on && !(goal >= 2 && goal <= 50)) throw new Error('Orders needed must be 2 to 50')
        if (on && !reward) throw new Error('Type the reward, e.g. Free coffee')
        KapeTa.persistShop(shop.id, { passport: { on, goal: goal >= 2 && goal <= 50 ? goal : 10, reward: reward || 'Free coffee' } })
      } else if (view === 'password') {
        KapeTa.changeStorePassword(shop.id, {
          currentPassword: document.getElementById('curPw').value,
          newPassword: document.getElementById('newPw').value,
          confirmPassword: document.getElementById('newPw2').value,
        })
      }
      shop = KapeTa.shop(shop.id)
      account = KapeTa.getAccountByShopId(shop.id)
    }

    function renderProfile() {
      draft.image = shop.image || ''
      draft.logo = shop.logo || ''
      editorShell('Profile', `
        <label class="field-label">Café logo</label>
        <div class="logo-picker">
          <span id="logoPreview">${KapeTa.shopLogoHtml({ ...shop, logo: draft.logo }, 'xl')}</span>
          <div>
            <input type="file" id="logoFile" accept="image/*" hidden />
            <button type="button" class="btn btn-ghost btn-sm" id="logoBtn">${draft.logo ? 'Change logo' : 'Upload logo'}</button>
            ${draft.logo ? `<button type="button" class="btn btn-ghost btn-sm" id="logoRemove">Remove</button>` : ''}
            <p class="muted text-sm" style="margin:.4rem 0 0">Shown as your profile and on every customer screen.</p>
          </div>
        </div>

        <label class="field-label" for="name">Shop name</label>
        <input class="input" id="name" value="${KapeTa.escape(shop.name || '')}" placeholder="Type your cafe name" />

        <label class="field-label" for="description">Description</label>
        <textarea class="input textarea" id="description" rows="3" placeholder="Short line customers will read">${KapeTa.escape(shop.description || '')}</textarea>

        <label class="field-label">Shop photo</label>
        <div class="image-picker${KapeTa.isCoverPlaceholder({ ...shop, image: draft.image }) ? ' is-placeholder' : ''}">
          <img id="shopPreview" src="${KapeTa.isPlaceholderImage(draft.image) ? '/no-photo.svg' : (draft.image || '/no-photo.svg')}" alt="" />
          <div>
            <input type="file" id="shopImgFile" accept="image/*" hidden />
            <button type="button" class="btn btn-ghost btn-sm" id="shopImgBtn">${KapeTa.isCoverPlaceholder({ ...shop, image: draft.image }) ? 'Add café photo' : 'Choose &amp; crop'}</button>
            <p class="muted text-sm" style="margin:.35rem 0 0">${KapeTa.isCoverPlaceholder({ ...shop, image: draft.image }) ? 'Placeholder until you upload — customers see this on Discover.' : 'Square crop before it saves.'}</p>
          </div>
        </div>
      `)
      ;['name', 'description'].forEach((id) => {
        document.getElementById(id).addEventListener('input', markDirty)
      })
      const paintLogo = () => {
        document.getElementById('logoPreview').innerHTML = KapeTa.shopLogoHtml(
          { ...shop, name: document.getElementById('name').value || shop.name, logo: draft.logo },
          'xl'
        )
      }
      document.getElementById('name').addEventListener('input', () => { if (!draft.logo) paintLogo() })
      document.getElementById('logoBtn').onclick = () => document.getElementById('logoFile').click()
      document.getElementById('logoRemove')?.addEventListener('click', () => {
        draft.logo = ''
        markDirty()
        paintLogo()
        document.getElementById('logoBtn').textContent = 'Upload logo'
        document.getElementById('logoRemove').remove()
      })
      document.getElementById('logoFile').onchange = async (e) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (!file) return
        try {
          const raw = await KapeTa.readImageFile(file, 1000)
          openCropper(raw, (cropped) => {
            draft.logo = cropped
            paintLogo()
            document.getElementById('logoBtn').textContent = 'Change logo'
            markDirty()
            KapeTa.snack('Logo ready — tap Save')
          }, { size: 384, fill: '#ffffff' })
        } catch (err) {
          KapeTa.snack(err.message || 'Could not add logo')
        }
      }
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
            markDirty()
            KapeTa.snack('Photo cropped')
          })
        } catch (err) {
          KapeTa.snack(err.message || 'Could not add photo')
        }
      }
    }

    function renderLocation() {
      draft.lat = Number(shop.lat) || 6.9547
      draft.lng = Number(shop.lng) || 126.2165
      editorShell('Location', `
        <label class="field-label" for="area">Area</label>
        <input class="input" id="area" value="${KapeTa.escape(shop.area || '')}" placeholder="Type your barangay or district" />

        <label class="field-label" for="address">Address</label>
        <input class="input" id="address" value="${KapeTa.escape(shop.address || '')}" placeholder="Type street, building, or landmark" />

        <label class="field-label">Pin on map</label>
        <p class="pin-map-hint" id="pinHint">Tap or drag the pin.</p>
        <div class="pin-map-wrap"><div class="pin-map" id="pinMap"></div></div>
        <button type="button" class="btn btn-soft btn-block mt-2" id="useMyLocation">Use my location</button>
      `)
      ;['area', 'address'].forEach((id) => {
        document.getElementById(id).addEventListener('input', markDirty)
      })
      initPinMap()
    }

    function renderHours() {
      editorShell('Hours', `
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
        <p class="muted text-sm" style="margin:.75rem 0 0">Use the Open / Closed switch at the top to take orders or pause.</p>
      `)
      ;['openTime', 'closeTime'].forEach((id) => {
        document.getElementById(id).addEventListener('change', markDirty)
      })
    }

    function renderContact() {
      const mi = account?.ownerMi || ''
      editorShell('Owner contact', `
        <label class="field-label" for="lastName">Last name</label>
        <input class="input" id="lastName" value="${KapeTa.escape(account?.ownerLastName || '')}" placeholder="Type last name" />

        <label class="field-label" for="firstName">First name</label>
        <input class="input" id="firstName" value="${KapeTa.escape(account?.ownerFirstName || '')}" placeholder="Type first name" />

        <label class="field-label" for="mi">MI <span class="muted text-sm">(optional)</span></label>
        <input class="input" id="mi" value="${KapeTa.escape(mi)}" placeholder="M." maxlength="2" style="text-transform:uppercase;max-width:5.5rem" />

        <label class="field-label" for="phone">Contact number</label>
        <input class="input" id="phone" type="tel" value="${KapeTa.escape(account?.phone || '')}" placeholder="09XX XXX XXXX" />
      `)
      const formatMi = (raw) => {
        const letter = String(raw || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1)
        return letter ? `${letter}.` : ''
      }
      document.getElementById('mi').addEventListener('input', (e) => {
        const next = formatMi(e.target.value)
        if (e.target.value !== next) e.target.value = next
        markDirty()
      })
      ;['lastName', 'firstName', 'phone'].forEach((id) => {
        document.getElementById(id).addEventListener('input', markDirty)
      })
    }

    function renderPassword() {
      const locked = !!account?.isDemo
      editorShell('Password', locked ? `
        <p class="muted" style="margin:0">The shared demo account keeps its password so the login screen hint stays correct. Register your own shop to set a private password.</p>
      ` : `
        <label class="field-label" for="curPw">Current password</label>
        <input class="input" id="curPw" type="password" autocomplete="current-password" placeholder="Type your current password" />

        <label class="field-label" for="newPw">New password</label>
        <input class="input" id="newPw" type="password" autocomplete="new-password" placeholder="Min. 4 characters" />

        <label class="field-label" for="newPw2">Confirm new password</label>
        <input class="input" id="newPw2" type="password" autocomplete="new-password" placeholder="Type the new password again" />
        <p class="muted text-sm" style="margin:.45rem 0 0">Keep it private. Admin can’t see or reset it.</p>
      `)
      if (locked) {
        const save = document.getElementById('saveEdit')
        if (save) save.style.display = 'none'
        return
      }
      ;['curPw', 'newPw', 'newPw2'].forEach((id) => {
        document.getElementById(id).addEventListener('input', markDirty)
      })
    }

    function renderPayments() {
      const pay = KapeTa.shopPayments(shop)
      const esc = (s) => KapeTa.escape(String(s ?? ''))
      draft.wallets = [...pay.wallets]
      draft.info = JSON.parse(JSON.stringify(pay.info || {}))
      const paint = () => {
        const on = document.getElementById('payWallet').checked
        const box = document.getElementById('walletBox')
        box.hidden = !on
        box.innerHTML = KapeTa.walletChoices.map((w) => `<button type="button" class="chip ${draft.wallets.includes(w) ? 'active' : ''}" data-wallet="${esc(w)}">${esc(w)}</button>`).join('')
        box.querySelectorAll('[data-wallet]').forEach((b) => {
          b.onclick = () => {
            const w = b.dataset.wallet
            draft.wallets = draft.wallets.includes(w) ? draft.wallets.filter((x) => x !== w) : [...draft.wallets, w]
            markDirty()
            paint()
          }
        })
        const det = document.getElementById('walletDetails')
        det.hidden = !on || !draft.wallets.length
        det.innerHTML = draft.wallets.map((w) => {
          const d = draft.info[w] || {}
          return `
            <div class="pt-walletcard">
              <strong>${esc(w)}</strong>
              <div class="pt-walletrow">
                <button type="button" class="pt-qrpick ${d.qr ? 'has-img' : ''}" data-qr="${esc(w)}" aria-label="Upload ${esc(w)} QR">${d.qr ? `<img src="${esc(d.qr)}" alt="${esc(w)} QR" />` : '<span>Upload QR</span>'}</button>
                <div class="pt-walletfields">
                  <input class="input" data-wname="${esc(w)}" maxlength="60" placeholder="Account name" value="${esc(d.name || '')}" />
                  <input class="input" data-wnum="${esc(w)}" maxlength="30" inputmode="tel" placeholder="Number" value="${esc(d.number || '')}" />
                </div>
              </div>
            </div>`
        }).join('')
        det.querySelectorAll('[data-wname]').forEach((i) => {
          i.oninput = () => { const w = i.dataset.wname; draft.info[w] = { ...(draft.info[w] || {}), name: i.value }; markDirty() }
        })
        det.querySelectorAll('[data-wnum]').forEach((i) => {
          i.oninput = () => { const w = i.dataset.wnum; draft.info[w] = { ...(draft.info[w] || {}), number: i.value }; markDirty() }
        })
        det.querySelectorAll('[data-qr]').forEach((btn) => {
          btn.onclick = () => {
            const w = btn.dataset.qr
            const input = document.createElement('input')
            input.type = 'file'
            input.accept = 'image/*'
            input.onchange = async () => {
              const file = input.files?.[0]
              if (!file) return
              try {
                const data = await KapeTa.readImageFile(file, 1000)
                draft.info[w] = { ...(draft.info[w] || {}), qr: data }
                markDirty()
                paint()
              } catch (err) {
                KapeTa.snack(err.message || 'Could not open that photo')
              }
            }
            input.click()
          }
        })
      }
      editorShell('Payments', `
        <p class="muted" style="margin:0 0 1rem">Cash and card are paid at your counter: you press Payment received. For e-wallets, customers scan your QR, pay, then send you a screenshot to check.</p>
        <label class="pt-opt"><span><strong>Cash</strong></span><input type="checkbox" class="pt-switch" id="payCash" ${pay.cash ? 'checked' : ''} /></label>
        <label class="pt-opt"><span><strong>Card</strong></span><input type="checkbox" class="pt-switch" id="payCard" ${pay.card ? 'checked' : ''} /></label>
        <label class="pt-opt"><span><strong>E-wallet</strong><small>Pick which ones you accept</small></span><input type="checkbox" class="pt-switch" id="payWallet" ${pay.ewallet ? 'checked' : ''} /></label>
        <div class="chips" id="walletBox" style="margin:.4rem 0 0;flex-wrap:wrap" hidden></div>
        <div id="walletDetails" hidden></div>
      `)
      paint()
      ;['payCash', 'payCard', 'payWallet'].forEach((id) => {
        document.getElementById(id).addEventListener('change', () => { markDirty(); paint() })
      })
    }

    function renderPrep() {
      const n = KapeTa.shopPrepMin(shop)
      editorShell('Prep time', `
        <p class="muted" style="margin:0 0 1rem">How many minutes does it usually take you to make one order? Customers see a wait time based on this and how many orders are in line.</p>
        <label class="field-label" for="prepMin">Minutes per order</label>
        <input class="input" id="prepMin" type="number" inputmode="numeric" min="1" max="60" value="${n}" style="max-width:8rem" />
        <div class="chips" style="margin:.9rem 0 0;flex-wrap:wrap">
          ${[3, 5, 8, 10, 15].map((m) => `<button type="button" class="chip ${m === n ? 'active' : ''}" data-prep="${m}">${m} min</button>`).join('')}
        </div>
      `)
      document.getElementById('prepMin').addEventListener('input', () => {
        markDirty()
        const v = Number(document.getElementById('prepMin').value)
        document.querySelectorAll('[data-prep]').forEach((b) => b.classList.toggle('active', Number(b.dataset.prep) === v))
      })
      document.querySelectorAll('[data-prep]').forEach((b) => {
        b.onclick = () => {
          document.getElementById('prepMin').value = b.dataset.prep
          document.getElementById('prepMin').dispatchEvent(new Event('input'))
        }
      })
    }

    function renderPassport() {
      const pp = KapeTa.shopPassport(shop)
      editorShell('Coffee Passport', `
        <p class="muted" style="margin:0 0 1rem">Reward your regulars. Every completed order gives the customer one stamp. When they reach the number you set, they get your reward.</p>
        <label class="pt-opt"><span><strong>Show my Coffee Passport</strong><small>Customers see your café, your logo and their progress</small></span><input type="checkbox" class="pt-switch" id="ppOn" ${pp.on ? 'checked' : ''} /></label>
        <label class="field-label" for="ppGoal">Orders needed</label>
        <input class="input" id="ppGoal" type="number" inputmode="numeric" min="2" max="50" value="${pp.goal}" style="max-width:8rem" />
        <label class="field-label" for="ppReward">Reward</label>
        <input class="input" id="ppReward" maxlength="40" value="${KapeTa.escape(pp.reward)}" placeholder="e.g. Free coffee" />
        <p class="muted text-sm" id="ppPreview" style="margin:.9rem 0 0"></p>
      `)
      const preview = () => {
        const g = document.getElementById('ppGoal').value || '10'
        const r = document.getElementById('ppReward').value.trim() || 'a reward'
        document.getElementById('ppPreview').textContent = `Customers see: every ${g} orders · ${r}. You give the reward at the Counter.`
      }
      preview()
      ;['ppOn', 'ppGoal', 'ppReward'].forEach((id) => {
        document.getElementById(id).addEventListener(id === 'ppOn' ? 'change' : 'input', () => { markDirty(); preview() })
      })
    }

    function renderNotes() {
      editorShell('Pickup notes', `
        <label class="field-label" for="pickupNotes">Note for customers</label>
        <textarea class="input textarea" id="pickupNotes" rows="4" maxlength="160" placeholder="e.g. Enter side door · Call when outside">${KapeTa.escape(shop.pickupNotes || '')}</textarea>
        <p class="muted text-sm" style="margin:.45rem 0 0">Shown on your shop page after they order.</p>
      `)
      document.getElementById('pickupNotes').addEventListener('input', markDirty)
    }

    function setPin(lat, lng) {
      draft.lat = Number(lat)
      draft.lng = Number(lng)
      markDirty()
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
      dirty = false
      map.on('click', (e) => {
        setPin(e.latlng.lat, e.latlng.lng)
        map.panTo(e.latlng)
      })
      document.getElementById('useMyLocation').onclick = () => {
        if (!navigator.geolocation) return KapeTa.snack('Location not available')
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            map.setView([pos.coords.latitude, pos.coords.longitude], 17)
            setPin(pos.coords.latitude, pos.coords.longitude)
            KapeTa.snack('Map moved to your location')
          },
          () => KapeTa.snack('Allow location access'),
          { enableHighAccuracy: true, timeout: 12000 }
        )
      }
      setTimeout(() => map.invalidateSize(), 80)
    }

    let cropOpts = {}
    function openCropper(dataUrl, onDone, opts = {}) {
      cropOpts = opts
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
        // Map stage square back to image pixels
        const dispW = cropNatural.w * cropScale
        const dispH = cropNatural.h * cropScale
        const left = (dispW - stageSize) / 2 - cropOffset.x
        const top = (dispH - stageSize) / 2 - cropOffset.y
        const x = (left / cropScale)
        const y = (top / cropScale)
        const side = stageSize / cropScale
        const cropped = await KapeTa.cropImageRect(cropSrc, {
          x: Math.max(0, x),
          y: Math.max(0, y),
          w: Math.min(side, cropNatural.w),
          h: Math.min(side, cropNatural.h),
        }, cropOpts)
        const done = window.__cropDone
        closeCrop()
        if (done) done(cropped)
      } catch (err) {
        KapeTa.snack(err.message || 'Could not crop')
      }
    }

    document.getElementById('confirmSave').onclick = () => pendingSave && pendingSave()
    document.getElementById('confirmDiscard').onclick = () => pendingDiscard && pendingDiscard()
    document.getElementById('confirmBackdrop').onclick = closeConfirm

    boot()
    })
})();
