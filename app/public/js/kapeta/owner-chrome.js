/** Partner theme tick — port of components/kapeta/PartnerTheme.tsx */
;(function () {
  function boot() {
    if (!window.Cx) return
    const root = document.documentElement
    root.classList.add('kt-p')
    Cx.applyTheme()
    if (typeof Cx.initInstall === 'function') Cx.initInstall()
    window.setInterval(() => Cx.applyTheme(), 60_000)
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }
})()
