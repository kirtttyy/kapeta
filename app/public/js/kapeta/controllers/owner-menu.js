/** Port of app/owner/menu/page.tsx */
(function () {
let shop, category = 'all', draft = null, catMode = false
    let dragId = null
    let arrange = false // reorder and duplicate only show when asked, so the list stays calm

    // crop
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
      render()
    }

    function refreshShop() {
      shop = KapeTa.shop(shop.id)
    }

    function products() {
      return KapeTa.productsOf(shop.id)
    }

    function sizeSummary(p) {
      if (!p.sizes?.length) return p.available ? 'One size · Available' : 'One size · Off'
      const on = p.sizes.filter((s) => s.available !== false).map((s) => s.name)
      const off = p.sizes.filter((s) => s.available === false).map((s) => s.name)
      if (!p.available) return 'Selling off'
      if (!on.length) return 'All sizes off'
      return on.join(' · ') + (off.length ? ` · off: ${off.join(', ')}` : '')
    }

    function render() {
      refreshShop()
      const list = products().filter((p) => category === 'all' || p.category === category)
      const cats = shop.categories || []
      if (category !== 'all' && !cats.some((c) => c.id === category)) category = 'all'
      const catPaused = category !== 'all' && list.length > 0 && list.every((p) => !p.available)
      // Reordering needs the whole list in view; otherwise fold after 15
      const page = arrange ? { items: list, hidden: 0, canCollapse: false, key: '' } : More.take(`menu:${category}`, list, 15)

      document.getElementById('app').innerHTML = OwnerUI.shell('menu', {
        title: 'Menu',
        lead: 'These are the drinks and food customers can order. Switch an item off and it disappears for customers right away.',
        subtitle: 'Products, sizes, order & stock',
        content: `
          <div class="chips" style="margin-bottom:.85rem">
            <button type="button" class="chip ${category === 'all' ? 'active' : ''}" data-c="all">All</button>
            ${cats.map((c) => `<button type="button" class="chip ${category === c.id ? 'active' : ''}" data-c="${c.id}">${c.name}</button>`).join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:.55rem;margin-bottom:.55rem">
            <button class="btn btn-primary btn-block" type="button" id="addProduct">+ Product</button>
            <button class="btn btn-ghost btn-block" type="button" id="manageCats">Categories</button>
          </div>
          ${category !== 'all' && list.length ? `
            <button class="btn ${catPaused ? 'btn-go' : 'btn-danger'} btn-block" type="button" id="bulk86" style="margin-bottom:.85rem">
              ${catPaused ? 'Sell category again' : '86 / pause this category'}
            </button>
          ` : ''}
          <div class="pt-arrange"><button type="button" class="pt-link" id="arrangeBtn">${arrange ? 'Done' : 'Reorder or duplicate'}</button></div>
          <div id="list" class="menu-sort-list ${arrange ? 'is-arrange' : ''}">
            ${page.items.map((p, idx) => `
              <div class="menu-product" ${arrange ? 'draggable="true"' : ''} data-id="${p.id}">
                ${arrange ? `<button type="button" class="menu-drag" data-drag="${p.id}" aria-label="Drag to reorder" title="Drag to reorder">≡</button>` : ''}
                <button type="button" class="menu-product-main" data-edit="${p.id}">
                  <img src="${p.image}" alt="" />
                  <div class="meta">
                    <div class="row-between">
                      <strong>${p.name}</strong>
                      <span class="pill ${p.available ? 'pill-go' : 'pill-closed'}">${p.available ? 'Selling' : 'Off'}</span>
                    </div>
                    <div class="text-sm muted">${sizeSummary(p)}</div>
                  </div>
                </button>
                ${arrange ? `<div class="menu-product-actions">
                  <button type="button" class="btn btn-ghost btn-sm" data-up="${p.id}" ${idx === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-down="${p.id}" ${idx === list.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
                  <button type="button" class="btn btn-soft btn-sm" data-dup="${p.id}">Duplicate</button>
                </div>` : ''}
              </div>
            `).join('') || `<div class="empty-panel"><p class="font-bold" style="margin:0">No products here</p></div>`}
          </div>
          ${More.html(page, 'products')}
        `,
      })
      OwnerUI.bindShell()
      More.bind(document.getElementById('app'), render)
      document.querySelectorAll('[data-c]').forEach((c) => {
        c.onclick = () => { category = c.dataset.c; render() }
      })
      document.getElementById('arrangeBtn').onclick = () => { arrange = !arrange; render() }
      document.getElementById('addProduct').onclick = () => openEditor(null)
      document.getElementById('manageCats').onclick = () => openCategories()
      document.getElementById('bulk86')?.addEventListener('click', () => {
        try {
          const turnOn = catPaused
          const n = KapeTa.setCategoryAvailable(shop.id, category, turnOn)
          KapeTa.snack(turnOn ? `Selling ${n} item${n === 1 ? '' : 's'} again` : `Paused ${n} item${n === 1 ? '' : 's'} (86)`)
          render()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not update')
        }
      })
      document.querySelectorAll('[data-edit]').forEach((btn) => {
        btn.onclick = () => openEditor(KapeTa.product(btn.dataset.edit))
      })
      document.querySelectorAll('[data-dup]').forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation()
          try {
            const copy = KapeTa.duplicateProduct(btn.dataset.dup)
            KapeTa.snack(`Duplicated · ${copy.name}`)
            render()
            openEditor(copy)
          } catch (err) {
            KapeTa.snack(err.message || 'Could not duplicate')
          }
        }
      })
      document.querySelectorAll('[data-up]').forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation()
          moveProduct(btn.dataset.up, -1)
        }
      })
      document.querySelectorAll('[data-down]').forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation()
          moveProduct(btn.dataset.down, 1)
        }
      })
      bindDragSort()
    }

    function visibleIds() {
      return products().filter((p) => category === 'all' || p.category === category).map((p) => p.id)
    }

    function moveProduct(id, delta) {
      const ids = visibleIds()
      const i = ids.indexOf(id)
      const j = i + delta
      if (i < 0 || j < 0 || j >= ids.length) return
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
      applyReorder(ids)
    }

    function applyReorder(visibleOrderedIds) {
      const all = products().map((p) => p.id)
      if (category === 'all') {
        KapeTa.reorderProducts(shop.id, visibleOrderedIds)
      } else {
        // Splice visible category order into full list positions
        const others = all.filter((id) => !visibleOrderedIds.includes(id))
        const firstIdx = all.findIndex((id) => visibleOrderedIds.includes(id))
        const insertAt = firstIdx >= 0 ? firstIdx : others.length
        const next = [...others]
        next.splice(insertAt, 0, ...visibleOrderedIds)
        // Better: keep relative positions of non-category, replace category slots in order
        const slots = []
        for (const id of all) {
          if (visibleOrderedIds.includes(id)) slots.push('__cat__')
          else slots.push(id)
        }
        let k = 0
        const merged = slots.map((x) => (x === '__cat__' ? visibleOrderedIds[k++] : x))
        KapeTa.reorderProducts(shop.id, merged)
      }
      render()
      KapeTa.snack('Menu order saved')
    }

    function bindDragSort() {
      const rows = [...document.querySelectorAll('.menu-product[data-id]')]
      rows.forEach((row) => {
        row.addEventListener('dragstart', (e) => {
          dragId = row.dataset.id
          row.classList.add('dragging')
          e.dataTransfer.effectAllowed = 'move'
          e.dataTransfer.setData('text/plain', dragId)
        })
        row.addEventListener('dragend', () => {
          row.classList.remove('dragging')
          dragId = null
          document.querySelectorAll('.menu-product.drag-over').forEach((el) => el.classList.remove('drag-over'))
        })
        row.addEventListener('dragover', (e) => {
          e.preventDefault()
          row.classList.add('drag-over')
        })
        row.addEventListener('dragleave', () => row.classList.remove('drag-over'))
        row.addEventListener('drop', (e) => {
          e.preventDefault()
          row.classList.remove('drag-over')
          const from = e.dataTransfer.getData('text/plain') || dragId
          const to = row.dataset.id
          if (!from || !to || from === to) return
          const ids = visibleIds()
          const fi = ids.indexOf(from)
          const ti = ids.indexOf(to)
          if (fi < 0 || ti < 0) return
          ids.splice(fi, 1)
          ids.splice(ti, 0, from)
          applyReorder(ids)
        })
      })
    }

    function openCategories() {
      catMode = true
      refreshShop()
      const cats = shop.categories || []
      document.getElementById('sheet').innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-body" style="padding-top:1rem">
          <h2 class="display" style="margin:0 0 .75rem;font-size:1.35rem">Categories</h2>
          <label class="field-label" for="newCat">Add category</label>
          <div style="display:flex;gap:.5rem">
            <input class="input" id="newCat" placeholder="Category name" style="flex:1" />
            <button type="button" class="btn btn-primary" id="addCatBtn">Add</button>
          </div>
          <div style="margin-top:1rem;display:grid;gap:.55rem">
            ${cats.map((c) => {
              const items = products().filter((p) => p.category === c.id)
              const count = items.length
              const allOff = count > 0 && items.every((p) => !p.available)
              return `
              <div class="note-box">
                <div class="row-between" style="gap:.5rem;align-items:center">
                  <input class="input" data-cat-name="${c.id}" value="${KapeTa.escape(c.name)}" placeholder="Name" style="flex:1;margin:0" />
                  <span class="text-sm muted" style="white-space:nowrap">${count} item${count === 1 ? '' : 's'}</span>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.55rem">
                  <button type="button" class="btn btn-ghost btn-sm" data-save-cat="${c.id}">Save</button>
                  <button type="button" class="btn ${allOff ? 'btn-go' : 'btn-danger'} btn-sm" data-pause-cat="${c.id}">
                    ${allOff ? 'Sell again' : '86 all'}
                  </button>
                  <button type="button" class="btn btn-ghost btn-sm" data-del-cat="${c.id}" style="color:var(--danger)">Delete</button>
                </div>
              </div>`
            }).join('')}
          </div>
          <button class="btn btn-ghost btn-block mt-3" type="button" id="closeCats">Close</button>
        </div>`
      document.getElementById('backdrop').classList.add('show')
      document.getElementById('sheet').classList.add('show')

      document.getElementById('addCatBtn').onclick = () => {
        try {
          KapeTa.addCategory(shop.id, document.getElementById('newCat').value)
          KapeTa.snack('Category added')
          openCategories()
          render()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not add')
        }
      }
      document.querySelectorAll('[data-save-cat]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.saveCat
          const name = document.querySelector(`[data-cat-name="${id}"]`)?.value
          try {
            KapeTa.updateCategory(shop.id, id, name)
            KapeTa.snack('Category saved')
            openCategories()
            render()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not save')
          }
        }
      })
      document.querySelectorAll('[data-pause-cat]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.pauseCat
          const items = products().filter((p) => p.category === id)
          const allOff = items.length > 0 && items.every((p) => !p.available)
          try {
            const n = KapeTa.setCategoryAvailable(shop.id, id, allOff)
            KapeTa.snack(allOff ? `Selling ${n} again` : `86’d ${n} item${n === 1 ? '' : 's'}`)
            openCategories()
            render()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not update')
          }
        }
      })
      document.querySelectorAll('[data-del-cat]').forEach((btn) => {
        btn.onclick = () => {
          if (!confirm('Delete this category? Products move to another category.')) return
          try {
            KapeTa.removeCategory(shop.id, btn.dataset.delCat)
            KapeTa.snack('Category deleted')
            openCategories()
            render()
          } catch (err) {
            KapeTa.snack(err.message || 'Could not delete')
          }
        }
      })
      document.getElementById('closeCats').onclick = closeSheet
    }

    function openEditor(product) {
      draft = product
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
            sortOrder: (products().reduce((m, p) => Math.max(m, Number(p.sortOrder) || 0), 0) + 10),
            sizes: [
              { name: 'Small', price: 120, available: true },
              { name: 'Medium', price: 140, available: true },
              { name: 'Large', price: 160, available: true },
            ],
            price: 100,
          }
      drawEditor()
      document.getElementById('backdrop').classList.add('show')
      document.getElementById('sheet').classList.add('show')
    }

    function applyStyle(style) {
      draft.sizeStyle = style
      if (style === 'none') {
        draft.sizes = []
        if (draft.price == null) draft.price = 100
      } else if (style === 'sml' && (!draft.sizes.length || draft.sizes.some((s) => /\boz\b/i.test(s.name)))) {
        draft.sizes = [
          { name: 'Small', price: 120, available: true },
          { name: 'Medium', price: 140, available: true },
          { name: 'Large', price: 160, available: true },
        ]
      } else if (style === 'oz' && (!draft.sizes.length || !draft.sizes.some((s) => /\boz\b/i.test(s.name)))) {
        draft.sizes = [
          { name: '8 oz', price: 120, available: true },
          { name: '12 oz', price: 145, available: true },
          { name: '16 oz', price: 165, available: true },
        ]
      }
      drawEditor()
    }

    function drawEditor() {
      const cats = shop.categories || []
      const isNone = draft.sizeStyle === 'none'
      document.getElementById('sheet').innerHTML = `
        <div class="sheet-handle"></div>
        <div class="sheet-body" style="padding-top:1rem">
          <h2 class="display" style="margin:0 0 .75rem;font-size:1.35rem">${productExists(draft.id) ? 'Edit product' : 'Add product'}</h2>

          <label class="field-label">Name</label>
          <input class="input" id="pName" value="${KapeTa.escape(draft.name)}" placeholder="Product name" />

          <label class="field-label">Description</label>
          <textarea class="input textarea" id="pDesc" rows="2" placeholder="Short description">${KapeTa.escape(draft.description || '')}</textarea>

          <label class="field-label">Category</label>
          <select class="input" id="pCat">
            ${cats.map((c) => `<option value="${c.id}" ${draft.category === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>

          <label class="field-label">Photo</label>
          <div class="image-picker">
            <img id="pImgPreview" src="${draft.image || ''}" alt="" />
            <div>
              <input type="file" id="pImgFile" accept="image/*,.heic,.heif,.avif,.webp,.jpg,.jpeg,.png,.gif,.bmp" hidden />
              <button type="button" class="btn btn-ghost btn-sm" id="pImgBtn">Choose &amp; crop</button>
              <p class="muted text-sm" style="margin:.35rem 0 0">Pick a photo from your gallery.</p>
            </div>
          </div>

          <div class="switch-row">
            <span style="font-weight:700">Selling this item</span>
            <input type="checkbox" id="pSell" ${draft.available ? 'checked' : ''} />
          </div>

          <p class="field-label" style="margin-bottom:0">How sold?</p>
          <div class="segmented">
            <button type="button" class="${draft.sizeStyle === 'sml' ? 'active' : ''}" data-style="sml">S / M / L</button>
            <button type="button" class="${draft.sizeStyle === 'oz' ? 'active' : ''}" data-style="oz">By oz</button>
            <button type="button" class="${draft.sizeStyle === 'none' ? 'active' : ''}" data-style="none">One size</button>
          </div>

          ${isNone ? `
            <label class="field-label">Price</label>
            <input class="input" id="pPrice" type="number" min="1" value="${draft.price ?? 100}" />
          ` : `
            <div class="row-between">
              <span style="font-weight:700">Sizes</span>
              <button type="button" class="btn btn-ghost btn-sm" id="addSize">+ Add size</button>
            </div>
            <div class="size-editor" id="sizeEditor">
              ${draft.sizes.map((s, i) => `
                <div class="size-editor-row">
                  <input class="input" data-sn="${i}" value="${KapeTa.escape(s.name)}" placeholder="${draft.sizeStyle === 'oz' ? 'Size oz' : 'Size'}" />
                  <input class="input" data-sp="${i}" type="number" min="1" value="${s.price}" placeholder="Price" />
                  <label class="text-sm" style="display:flex;align-items:center;gap:.3rem;white-space:nowrap">
                    <input type="checkbox" data-sa="${i}" ${s.available !== false ? 'checked' : ''} /> On
                  </label>
                  <button type="button" class="btn btn-ghost btn-sm" data-sr="${i}" style="color:var(--danger)">✕</button>
                </div>
              `).join('')}
            </div>
          `}

          <button class="btn btn-primary btn-block mt-3" type="button" id="saveProduct">Save product</button>
          ${productExists(draft.id) ? `
            <button class="btn btn-soft btn-block mt-2" type="button" id="dupFromEditor">Duplicate</button>
            <button class="btn btn-ghost btn-block mt-2" type="button" id="deleteProduct" style="color:var(--danger)">Delete product</button>
          ` : ''}
          <button class="btn btn-ghost btn-block mt-2" type="button" id="closeEditor">Close</button>
        </div>`

      document.querySelectorAll('[data-style]').forEach((b) => {
        b.onclick = () => {
          readFormIntoDraft()
          applyStyle(b.dataset.style)
        }
      })
      document.getElementById('addSize')?.addEventListener('click', () => {
        readFormIntoDraft()
        if (draft.sizeStyle === 'oz') draft.sizes.push({ name: '20 oz', price: 180, available: true })
        else draft.sizes.push({ name: 'Extra Large', price: 180, available: true })
        drawEditor()
      })
      document.querySelectorAll('[data-sr]').forEach((b) => {
        b.onclick = () => {
          readFormIntoDraft()
          draft.sizes.splice(Number(b.dataset.sr), 1)
          drawEditor()
        }
      })
      document.getElementById('pImgBtn')?.addEventListener('click', () => {
        document.getElementById('pImgFile')?.click()
      })
      document.getElementById('pImgFile')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (!file) return
        try {
          const raw = await KapeTa.readImageFile(file, 1400)
          openCropper(raw, (cropped) => {
            draft.image = cropped
            const preview = document.getElementById('pImgPreview')
            if (preview) preview.src = cropped
            KapeTa.snack('Photo cropped')
          })
        } catch (err) {
          KapeTa.snack(err.message || 'Could not add photo')
        }
      })
      document.getElementById('saveProduct').onclick = saveProduct
      document.getElementById('dupFromEditor')?.addEventListener('click', () => {
        readFormIntoDraft()
        KapeTa.persistProduct(draft)
        try {
          const copy = KapeTa.duplicateProduct(draft.id)
          KapeTa.snack(`Duplicated · ${copy.name}`)
          openEditor(copy)
        } catch (err) {
          KapeTa.snack(err.message || 'Could not duplicate')
        }
      })
      document.getElementById('deleteProduct')?.addEventListener('click', () => {
        if (!confirm('Delete this product?')) return
        KapeTa.removeProduct(draft.id)
        KapeTa.snack('Product deleted')
        closeEditor()
        render()
      })
      document.getElementById('closeEditor').onclick = closeEditor
    }

    function productExists(id) {
      return !!KapeTa.product(id) && products().some((p) => p.id === id)
    }

    function readFormIntoDraft() {
      draft.name = document.getElementById('pName')?.value.trim() || draft.name
      draft.description = document.getElementById('pDesc')?.value.trim() || ''
      draft.category = document.getElementById('pCat')?.value || draft.category
      draft.available = !!document.getElementById('pSell')?.checked
      if (draft.sizeStyle === 'none') {
        draft.price = Number(document.getElementById('pPrice')?.value) || draft.price || 0
        draft.sizes = []
      } else {
        draft.sizes = draft.sizes.map((s, i) => ({
          name: document.querySelector(`[data-sn="${i}"]`)?.value.trim() || s.name,
          price: Number(document.querySelector(`[data-sp="${i}"]`)?.value) || s.price,
          available: !!document.querySelector(`[data-sa="${i}"]`)?.checked,
        }))
      }
    }

    function saveProduct() {
      readFormIntoDraft()
      if (!draft.name) {
        KapeTa.snack('Enter a product name')
        return
      }
      if (draft.sizeStyle !== 'none' && !draft.sizes.length) {
        KapeTa.snack('Add at least one size, or choose One size')
        return
      }
      KapeTa.persistProduct(draft)
      KapeTa.snack('Product saved')
      closeEditor()
      render()
    }

    function closeEditor() {
      document.getElementById('backdrop').classList.remove('show')
      document.getElementById('sheet').classList.remove('show')
      draft = null
      catMode = false
    }

    function closeSheet() {
      closeEditor()
    }
    document.getElementById('backdrop').onclick = closeSheet

    /* —— Crop (same pattern as Settings) —— */
    function openCropper(dataUrl, onDone) {
      cropSrc = dataUrl
      cropOffset = { x: 0, y: 0 }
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

    boot()
})();
