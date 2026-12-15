/** Port of app/owner/register/page.tsx */
(function () {
loadVendors(['leaflet']).then(() => {
    const DEFAULT = { lat: 6.9547, lng: 126.2165 }
    const LEADS = {
      1: 'Step 1 of 3 — About you',
      2: 'Step 2 of 3 — Your shop',
      3: 'Step 3 of 3 — Login account',
    }
    let step = 1
    let map, marker, pinned = false
    let mapReady = false
    let termsScrolled = false

    function formatMi(raw) {
      const letter = String(raw || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1)
      return letter ? `${letter}.` : ''
    }

    function showStep(n) {
      step = n
      document.querySelectorAll('.reg-slide').forEach((el) => {
        el.classList.toggle('on', Number(el.dataset.slide) === n)
      })
      document.querySelectorAll('.reg-step-dot').forEach((el) => {
        el.classList.toggle('on', Number(el.dataset.dot) <= n)
      })
      document.getElementById('stepLead').textContent = LEADS[n]
      if (n === 2) {
        setTimeout(() => {
          ensureMap()
          map?.invalidateSize()
        }, 60)
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    function setPin(lat, lng, { fromUser = false } = {}) {
      const latN = Number(lat)
      const lngN = Number(lng)
      document.getElementById('lat').value = latN.toFixed(6)
      document.getElementById('lng').value = lngN.toFixed(6)
      if (!marker) {
        marker = L.marker([latN, lngN], { draggable: true }).addTo(map)
        marker.on('dragend', () => {
          const p = marker.getLatLng()
          setPin(p.lat, p.lng, { fromUser: true })
        })
      } else {
        marker.setLatLng([latN, lngN])
      }
      if (fromUser) {
        pinned = true
        document.getElementById('pinHint').innerHTML =
          `Pinned at <strong>${latN.toFixed(5)}, ${lngN.toFixed(5)}</strong> — drag to fine-tune.`
      }
    }

    function goToMyLocation({ forcePin = true, quiet = false } = {}) {
      if (!map) return
      if (!navigator.geolocation) {
        if (!quiet) KapeTa.snack('Location not available on this device')
        document.getElementById('pinHint').textContent =
          'Location unavailable. Tap the map to drop your shop pin.'
        return
      }
      if (!quiet) {
        document.getElementById('pinHint').textContent = 'Getting your location…'
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords
          map.setView([latitude, longitude], 17)
          if (forcePin || !pinned) setPin(latitude, longitude, { fromUser: true })
          document.getElementById('pinHint').innerHTML =
            `Map centered on <strong>your location</strong>. Drag the pin if the shop is nearby.`
          if (!quiet) KapeTa.snack('Map moved to your location')
        },
        () => {
          document.getElementById('pinHint').textContent =
            'Could not get GPS. Tap the map to pin your shop, or try Use my location again.'
          if (!quiet) KapeTa.snack('Allow location access so the map can find you')
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 }
      )
    }

    function ensureMap() {
      if (mapReady || typeof L === 'undefined') return
      map = L.map('pinMap', { zoomControl: false }).setView([DEFAULT.lat, DEFAULT.lng], 15)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map)
      L.control.zoom({ position: 'topright' }).addTo(map)
      setPin(DEFAULT.lat, DEFAULT.lng)
      map.on('click', (e) => {
        setPin(e.latlng.lat, e.latlng.lng, { fromUser: true })
        map.panTo(e.latlng)
      })
      mapReady = true
      // Open map on the partner's real location when possible
      goToMyLocation({ forcePin: true, quiet: true })
    }

    function validateStep1() {
      const last = document.getElementById('lastName').value.trim()
      const first = document.getElementById('firstName').value.trim()
      const phone = document.getElementById('phone').value.trim()
      if (!last) return 'Enter your last name'
      if (!first) return 'Enter your first name'
      if (!phone || phone.replace(/\D/g, '').length < 10) return 'Enter a valid contact number'
      if (!document.getElementById('ownShop').checked) return 'Confirm that you own or manage this shop'
      if (!document.getElementById('agreeTerms').checked) return 'Open Terms & Privacy, scroll, then Agree'
      return ''
    }

    function validateStep2() {
      if (!document.getElementById('shopName').value.trim()) return 'Enter your shop name'
      if (!document.getElementById('area').value.trim()) return 'Enter your area'
      if (!document.getElementById('address').value.trim()) return 'Enter your address'
      if (!pinned) return 'Tap the map to pin your shop location'
      return ''
    }

    function openTerms() {
      termsScrolled = false
      const body = document.getElementById('termsBody')
      const agree = document.getElementById('termsAgreeBtn')
      const note = document.getElementById('termsScrollNote')
      body.scrollTop = 0
      agree.disabled = true
      note.textContent = 'Scroll to the end to enable Agree'
      document.getElementById('termsBackdrop').classList.add('show')
      document.getElementById('termsModal').classList.add('show')
      checkTermsScroll()
    }

    function closeTerms() {
      document.getElementById('termsBackdrop').classList.remove('show')
      document.getElementById('termsModal').classList.remove('show')
    }

    function checkTermsScroll() {
      const body = document.getElementById('termsBody')
      const agree = document.getElementById('termsAgreeBtn')
      const note = document.getElementById('termsScrollNote')
      const atBottom = body.scrollTop + body.clientHeight >= body.scrollHeight - 12
      if (atBottom || body.scrollHeight <= body.clientHeight + 4) {
        termsScrolled = true
        agree.disabled = false
        note.textContent = 'You reached the end — you can Agree'
      }
    }

    async function boot() {
      await KapeTa.load()
      document.getElementById('brandMark').innerHTML = KapeTa.brandLogoHtml()
      const b1 = document.getElementById('back1Icon')
      const b2 = document.getElementById('back2Icon')
      if (b1) b1.outerHTML = Icons.back
      if (b2) b2.outerHTML = Icons.back
      showStep(1)
    }

    document.getElementById('mi').addEventListener('input', (e) => {
      const cur = e.target.value
      const next = formatMi(cur)
      if (cur !== next) e.target.value = next
    })
    document.getElementById('mi').addEventListener('blur', (e) => {
      e.target.value = formatMi(e.target.value)
    })

    document.getElementById('openTerms').onclick = (e) => {
      e.preventDefault()
      openTerms()
    }
    document.getElementById('agreeTerms').addEventListener('click', (e) => {
      if (!document.getElementById('agreeTerms').checked && !termsScrolled) {
        e.preventDefault()
        openTerms()
      }
    })
    // Keep checkbox read-only unless agreed via modal
    document.getElementById('agreeTerms').addEventListener('change', (e) => {
      if (e.target.checked && !termsScrolled) {
        e.target.checked = false
        openTerms()
      }
    })

    document.getElementById('termsBody').addEventListener('scroll', checkTermsScroll)
    document.getElementById('termsAgreeBtn').onclick = () => {
      if (!termsScrolled) return
      document.getElementById('agreeTerms').checked = true
      document.getElementById('agreeTerms').disabled = false
      closeTerms()
      KapeTa.snack('Thanks — Terms & Privacy accepted')
    }
    document.getElementById('termsCloseBtn').onclick = closeTerms
    document.getElementById('termsBackdrop').onclick = closeTerms

    document.getElementById('useMyLocation').onclick = () => goToMyLocation({ forcePin: true })

    document.getElementById('toStep2').onclick = () => {
      document.getElementById('mi').value = formatMi(document.getElementById('mi').value)
      const err = validateStep1()
      if (err) return KapeTa.snack(err)
      showStep(2)
      setTimeout(() => goToMyLocation({ forcePin: !pinned, quiet: true }), 120)
    }
    document.getElementById('back1').onclick = () => showStep(1)
    document.getElementById('toStep3').onclick = () => {
      const err = validateStep2()
      if (err) return KapeTa.snack(err)
      showStep(3)
    }
    document.getElementById('back2').onclick = () => showStep(2)

    // Optional café logo: centre-square crop, shrunk to 384px
    let logoData = ''
    const paintLogo = () => {
      document.getElementById('logoPreview').innerHTML = KapeTa.shopLogoHtml(
        { name: document.getElementById('shopName').value || 'Your café', logo: logoData },
        'xl'
      )
    }
    paintLogo()
    document.getElementById('shopName').addEventListener('input', () => { if (!logoData) paintLogo() })
    document.getElementById('logoBtn').onclick = () => document.getElementById('logoFile').click()
    document.getElementById('logoFile').onchange = async (e) => {
      const file = e.target.files?.[0]
      e.target.value = ''
      if (!file) return
      try {
        const raw = await KapeTa.readImageFile(file, 1000)
        const dims = await new Promise((resolve, reject) => {
          const img = new Image()
          img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight })
          img.onerror = () => reject(new Error('Could not open that image.'))
          img.src = raw
        })
        const side = Math.min(dims.w, dims.h)
        logoData = await KapeTa.cropImageRect(
          raw,
          { x: (dims.w - side) / 2, y: (dims.h - side) / 2, w: side, h: side },
          { size: 384, fill: '#ffffff' }
        )
        paintLogo()
        document.getElementById('logoBtn').textContent = 'Change logo'
      } catch (err) {
        KapeTa.snack(err.message || 'Could not add logo')
      }
    }

    document.getElementById('registerForm').onsubmit = (e) => {
      e.preventDefault()
      const e1 = validateStep1()
      if (e1) {
        showStep(1)
        return KapeTa.snack(e1)
      }
      const e2 = validateStep2()
      if (e2) {
        showStep(2)
        return KapeTa.snack(e2)
      }
      const password = document.getElementById('password').value
      const password2 = document.getElementById('password2').value
      if (password !== password2) return KapeTa.snack('Passwords do not match')
      try {
        const account = KapeTa.registerStore({
          lastName: document.getElementById('lastName').value,
          firstName: document.getElementById('firstName').value,
          mi: document.getElementById('mi').value,
          phone: document.getElementById('phone').value,
          ownedConfirmed: document.getElementById('ownShop').checked,
          termsAccepted: document.getElementById('agreeTerms').checked,
          storeId: document.getElementById('storeId').value,
          password,
          shopName: document.getElementById('shopName').value,
          area: document.getElementById('area').value,
          address: document.getElementById('address').value,
          openTime: document.getElementById('openTime').value,
          closeTime: document.getElementById('closeTime').value,
          lat: document.getElementById('lat').value,
          lng: document.getElementById('lng').value,
          logo: logoData,
        })
        location.href = `/owner/pending?id=${encodeURIComponent(account.storeId)}`
      } catch (err) {
        KapeTa.snack(err.message || 'Could not register')
      }
    }

    boot()
    })
})();
