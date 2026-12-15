/** Controller — customer login (+ Google UI at bottom) */
;(async function () {
  await KapeTa.load()
  Cx.mountNav('')
  if (KapeTa.isCustomerIn() && KapeTa.customer()) {
    location.replace(Account.nextUrl())
    return
  }
  Account.renderLogin(document.getElementById('root'))
  enhanceLoginWithGoogle(document.getElementById('root'))
})()

function googleSvg() {
  return `<svg class="k-google-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>`
}

async function enhanceLoginWithGoogle(root) {
  if (!root || !window.KapetaMvc || !KapetaMvc.GoogleAuth) return
  const G = KapetaMvc.GoogleAuth
  const form = root.querySelector('#loginForm')
  if (!form) return

  const clientId = await G.loadConfig()

  const box = document.createElement('div')
  box.className = 'k-google-auth is-bottom'
  box.innerHTML = `
    <div class="k-google-divider" aria-hidden="true"><span>or</span></div>
    <button type="button" class="k-google-btn" id="googleLoginBtn">
      ${googleSvg()}
      <span>Continue with Google</span>
    </button>
    <div class="k-google-btn-wrap" id="googleLoginGis" hidden></div>
    <p class="k-google-hint" id="googleLoginHint" hidden></p>
  `
  form.appendChild(box)

  const hint = box.querySelector('#googleLoginHint')
  const btn = box.querySelector('#googleLoginBtn')
  const gisHost = box.querySelector('#googleLoginGis')

  async function onCred(credential) {
    const errEl = root.querySelector('#formErr')
    try {
      if (errEl) {
        errEl.hidden = true
        errEl.textContent = ''
      }
      hint.hidden = false
      hint.textContent = 'Signing in with Google…'
      btn.disabled = true
      await G.customerGoogleLogin(credential)
      G.clearPending()
      location.href = Account.nextUrl()
    } catch (ex) {
      btn.disabled = false
      if (ex.code === 'NEED_SIGNUP') {
        G.setPending(credential)
        const q = new URLSearchParams(location.search)
        q.set('google', '1')
        location.href = '/signup?' + q.toString()
        return
      }
      hint.hidden = true
      if (errEl) {
        errEl.textContent = ex.message || 'Google sign-in failed.'
        errEl.hidden = false
      }
    }
  }

  if (!clientId) {
    hint.hidden = false
    hint.textContent = 'Add GOOGLE_CLIENT_ID in app/.env to enable Google login.'
    btn.addEventListener('click', () => {
      hint.textContent =
        'Set GOOGLE_CLIENT_ID in app/.env (OAuth Web client, origin http://localhost:8080), then restart the server.'
      hint.hidden = false
    })
    return
  }

  try {
    await G.loadGis()
    btn.hidden = true
    gisHost.hidden = false
    google.accounts.id.initialize({
      client_id: clientId,
      ux_mode: 'popup',
      callback: function (resp) {
        if (resp && resp.credential) onCred(resp.credential)
      },
    })
    const w = Math.min(400, Math.max(280, form.clientWidth || 320))
    google.accounts.id.renderButton(gisHost, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      width: w,
      logo_alignment: 'left',
    })
  } catch (e) {
    btn.hidden = false
    gisHost.hidden = true
    hint.hidden = false
    hint.textContent = e.message || 'Google Sign-In failed to load.'
  }
}
