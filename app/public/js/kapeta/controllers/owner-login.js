/** Port of app/owner/login/page.tsx */
(function () {
  const notice = document.getElementById('notice')
  const params = new URLSearchParams(location.search)

  async function boot() {
    await KapeTa.load()
    if (!params.get('busy') && KapeTa.isOwnerSignedIn()) {
      location.replace('/owner')
      return
    }
    document.getElementById('brandMark').innerHTML = KapeTa.brandLogoHtml()
    if (params.get('busy')) {
      showNotice(`
        <div class="note-box" style="border-color:var(--warn);margin-bottom:.85rem">
          <strong>Already signed in on another device.</strong>
          <p class="text-sm muted" style="margin:.25rem 0 0">Log out there first.</p>
        </div>`)
    }
  }

  function showNotice(html) {
    notice.innerHTML = html
  }

  function showBusy() {
    showNotice(`
      <div class="note-box" style="border-color:var(--warn);margin-bottom:.85rem">
        <strong>Already signed in on another device.</strong>
        <p class="text-sm muted" style="margin:.25rem 0 0">Log out there first. If that device is gone, you can log out the other device from here.</p>
        <button type="button" class="btn btn-warn btn-block mt-2" id="forceLogin">Log out the other device</button>
      </div>`)
    document.getElementById('forceLogin').onclick = () => attempt(true)
  }

  async function attempt(force) {
    try {
      await KapeTa.loginStoreRemote({
        storeId: document.getElementById('storeId').value,
        password: document.getElementById('password').value,
        force,
      })
      location.href = '/owner'
    } catch (err) {
      if (err.code === 'PENDING') {
        location.href = `/owner/pending?id=${encodeURIComponent(err.storeId || '')}`
        return
      }
      if (err.code === 'DEVICE_BUSY') {
        showBusy()
        return
      }
      KapeTa.snack(err.message || 'Could not log in')
    }
  }

  document.getElementById('loginForm').onsubmit = (e) => {
    e.preventDefault()
    attempt(false)
  }

  boot()
})()
