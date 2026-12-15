/** Port of app/owner/forgot/page.tsx */
(function () {
const KEY = 'kapeta-recovery-id' // this tab's current request
    const card = document.getElementById('card')
    let pollTimer = null
    let tickTimer = null

    function stopTimers() {
      clearInterval(pollTimer)
      clearInterval(tickTimer)
      pollTimer = null
      tickTimer = null
    }

    async function boot() {
      await KapeTa.load()
      document.getElementById('brandMark').innerHTML = KapeTa.brandLogoHtml()
      const id = sessionStorage.getItem(KEY)
      if (id && KapeTa.getRecoveryRequest(id)) showWaiting(id)
      else showStart()
    }

    function showStart() {
      stopTimers()
      sessionStorage.removeItem(KEY)
      card.innerHTML = `
        <h1>Forgot password?</h1>
        <p class="lead">Enter your Store ID. You’ll get a number to show the admin, then you can set a new password.</p>
        <form id="startForm" class="field">
          <label for="sid">Store ID</label>
          <input class="input" id="sid" name="sid" placeholder="Store ID" autocomplete="username" required maxlength="24" style="text-transform:uppercase" />
          <button class="btn btn-primary btn-block mt-3" type="submit">Get my number</button>
        </form>
        <p class="muted text-sm mt-3" style="margin-bottom:0;text-align:center">
          <a href="/owner/login" style="color:var(--primary);font-weight:700">Back to login</a>
        </p>`
      document.getElementById('startForm').onsubmit = async (e) => {
        e.preventDefault()
        try {
          const req = await Sync.recoverStart(document.getElementById('sid').value)
          sessionStorage.setItem(KEY, req.id)
          showWaiting(req.id)
        } catch (err) {
          KapeTa.snack(err.message || 'Could not get a number')
        }
      }
    }

    function showWaiting(id) {
      stopTimers()
      const req = KapeTa.getRecoveryRequest(id)
      if (!req) return showStart()
      if (req.state === 'approved') return showReset(id)
      if (req.state === 'used') return showDone()
      if (req.state === 'expired') return showExpired()

      card.innerHTML = `
        <h1>Your number</h1>
        <p class="lead">Tell the admin this number. Waiting for approval…</p>
        <div class="recovery-number">${KapeTa.escape(KapeTa.formatRecoveryNumber(req.number))}</div>
        <p class="text-sm muted" style="text-align:center;margin:.35rem 0 0">Expires in <strong id="countdown">${KapeTa.formatCountdown(KapeTa.qrRemainingMs({ expiresAt: req.expiresAt }))}</strong></p>
        <button type="button" class="btn btn-ghost btn-block mt-3" id="cancelReq">Cancel</button>`
      document.getElementById('cancelReq').onclick = showStart

      tickTimer = setInterval(() => {
        const el = document.getElementById('countdown')
        if (el) el.textContent = KapeTa.formatCountdown(KapeTa.qrRemainingMs({ expiresAt: req.expiresAt }))
      }, 1000)
      pollTimer = setInterval(() => {
        const now = KapeTa.getRecoveryRequest(id)
        if (!now) return showStart()
        if (now.state === 'approved') showReset(id)
        else if (now.state === 'expired') showExpired()
        else if (now.state === 'used') showDone()
      }, 2000)
    }

    function showReset(id) {
      stopTimers()
      card.innerHTML = `
        <h1>Set a new password</h1>
        <p class="lead">The admin approved your number. Choose a new password.</p>
        <form id="resetForm" class="field">
          <label for="np">New password</label>
          <input class="input" id="np" type="password" autocomplete="new-password" required minlength="4" />
          <label for="np2" style="display:block;margin-top:.75rem">Confirm new password</label>
          <input class="input" id="np2" type="password" autocomplete="new-password" required minlength="4" />
          <button class="btn btn-primary btn-block mt-3" type="submit">Save new password</button>
        </form>`
      document.getElementById('resetForm').onsubmit = async (e) => {
        e.preventDefault()
        try {
          const np = document.getElementById('np').value
          if (np !== document.getElementById('np2').value) throw new Error('New passwords do not match.')
          await Sync.recoverFinish(id, np)
          sessionStorage.removeItem(KEY)
          showDone()
        } catch (err) {
          KapeTa.snack(err.message || 'Could not save')
        }
      }
    }

    function showDone() {
      stopTimers()
      sessionStorage.removeItem(KEY)
      card.innerHTML = `
        <h1>Password updated</h1>
        <p class="lead">You can log in with your new password now.</p>
        <a class="btn btn-primary btn-block" href="/owner/login">Log in</a>`
    }

    function showExpired() {
      stopTimers()
      card.innerHTML = `
        <h1>Number expired</h1>
        <p class="lead">This number is no longer valid. Get a new one to try again.</p>
        <button type="button" class="btn btn-primary btn-block" id="newNumber">Get a new number</button>
        <p class="muted text-sm mt-3" style="margin-bottom:0;text-align:center">
          <a href="/owner/login" style="color:var(--primary);font-weight:700">Back to login</a>
        </p>`
      document.getElementById('newNumber').onclick = showStart
    }

    boot()
})();
