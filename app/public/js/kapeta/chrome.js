/** Shared customer chrome: splash, theme toggle, icons, nav login state */
;(function () {
  function fillIcons(root) {
    if (!window.CxIcons && !window.Cx) return
    const icons = window.CxIcons || {}
    root.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon')
      const svg = icons[name] || (window.Cx && window.Cx.i && window.Cx.i(name))
      if (typeof svg === 'string') el.innerHTML = svg
    })
  }

  function runSplash() {
    const root = document.getElementById('ktSplash')
    if (!root) return
    let seen = false
    try {
      seen = sessionStorage.getItem('kapeta-splash-seen') === '1'
    } catch (_) {}
    if (seen) {
      root.remove()
      return
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const SPLASH_HOLD_MS = 450
    const SPLASH_MAX_MS = 3500
    const SPLASH_FADE_MS = 420
    let leaveAt = 0
    let hideAt = 0
    let done = false
    const leave = () => {
      if (done) return
      done = true
      window.clearTimeout(leaveAt)
      root.classList.add('is-leaving')
      hideAt = window.setTimeout(() => {
        try {
          sessionStorage.setItem('kapeta-splash-seen', '1')
        } catch (_) {}
        document.documentElement.classList.add('kt-splash-seen')
        root.remove()
      }, reduce ? 80 : SPLASH_FADE_MS)
    }
    const video = root.querySelector('video')
    const onEnded = () => {
      window.clearTimeout(leaveAt)
      leaveAt = window.setTimeout(leave, SPLASH_HOLD_MS)
    }
    if (reduce || !video) {
      leaveAt = window.setTimeout(leave, reduce ? 400 : 1200)
    } else if (video.ended) {
      onEnded()
    } else {
      video.addEventListener('ended', onEnded, { once: true })
      video.addEventListener('error', leave, { once: true })
      video.play().catch(() => {})
      leaveAt = window.setTimeout(leave, SPLASH_MAX_MS)
    }
  }

  function wireTheme() {
    const btn = document.getElementById('themeToggle')
    if (!btn || !window.Cx) return
    const paint = () => {
      const night = Cx.isNight && Cx.isNight()
      const iconEl = btn.querySelector('[data-theme-icon]')
      if (iconEl && window.CxIcons) {
        iconEl.innerHTML = night ? CxIcons.sun || '' : CxIcons.moon || ''
      }
      btn.setAttribute('aria-label', night ? 'Switch to light mode' : 'Switch to dark mode')
    }
    paint()
    btn.onclick = () => {
      Cx.toggleTheme()
      paint()
    }
    window.addEventListener('kapeta:theme', paint)
  }

  function wireAuthChrome() {
    const login = document.getElementById('navLogin')
    const me = document.getElementById('navMe')
    if (!login || !me || !window.Cx) return

    const show = (el, on) => {
      if (!el) return
      if (on) {
        el.removeAttribute('hidden')
        el.hidden = false
        el.style.removeProperty('display')
        el.setAttribute('aria-hidden', 'false')
      } else {
        el.setAttribute('hidden', '')
        el.hidden = true
        el.style.display = 'none'
        el.setAttribute('aria-hidden', 'true')
      }
    }

    const paint = () => {
      const role = (() => {
        try {
          return localStorage.getItem('kapeta-sync-role') || 'guest'
        } catch (_) {
          return 'guest'
        }
      })()
      const user = Cx.me && Cx.me()
      const customerRole = role === 'customer'

      if (user || customerRole) {
        show(login, false)
        show(me, true)
        const label = user
          ? KapeTa && KapeTa.customerFullName
            ? KapeTa.customerFullName(user)
            : user.firstName || 'You'
          : 'Your profile'
        const first = (user && user.firstName) || 'You'
        me.setAttribute('aria-label', label)
        me.title = label
        me.innerHTML = `
          ${Cx.avatarHtml(user || { firstName: 'Y', lastName: '' })}
          <span class="k-me-name">${Cx.esc ? Cx.esc(first) : first}</span>`
      } else {
        show(me, false)
        me.innerHTML = ''
        show(login, true)
        login.onclick = (e) => {
          e.preventDefault()
          const here =
            location.pathname.startsWith('/login') || location.pathname.startsWith('/signup')
              ? '/home'
              : location.pathname + location.search
          location.href = `/login?next=${encodeURIComponent(here)}`
        }
      }
      const hint = document.getElementById('footerAuthHint')
      if (hint) {
        hint.textContent =
          user || customerRole
            ? 'Signed in · Order ahead from any open café'
            : 'Browse without an account · Log in to order'
      }
      if (Cx.syncBadges) Cx.syncBadges()
    }

    paint()
    window.addEventListener('kapeta:sync', paint)
    window.addEventListener('kapeta:kicked', paint)
    window.addEventListener('storage', paint)
    // Re-paint after KapeTa.load finishes (sync may restore the profile).
    if (window.KapeTa && KapeTa.load) {
      Promise.resolve(KapeTa.load()).then(paint).catch(() => paint())
    }
  }

  function boot() {
    fillIcons(document)
    runSplash()
    // Wait a tick for kapeta.bundle.js deferred order
    const tryWire = () => {
      if (!window.Cx) {
        setTimeout(tryWire, 30)
        return
      }
      fillIcons(document)
      wireTheme()
      wireAuthChrome()
      if (window.Cx.applyTheme) Cx.applyTheme()
    }
    tryWire()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})()
