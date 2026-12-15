/** On-demand Leaflet / Chart.js — port of lib/kapeta/vendor.ts */
;(function (global) {
  const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
  const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
  const CHART_JS = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js'
  const pending = new Map()

  function loadCss(href) {
    if (document.querySelector(`link[href="${href}"]`)) return
    const el = document.createElement('link')
    el.rel = 'stylesheet'
    el.href = href
    document.head.appendChild(el)
  }

  function loadScript(src) {
    const known = pending.get(src)
    if (known) return known
    const p = new Promise((resolve, reject) => {
      const el = document.createElement('script')
      el.src = src
      el.async = true
      el.onload = () => resolve()
      el.onerror = () => reject(new Error(`Could not load ${src}`))
      document.head.appendChild(el)
    })
    pending.set(src, p)
    return p
  }

  async function loadVendors(names) {
    const w = global
    await Promise.all(
      names.map(async (name) => {
        if (name === 'leaflet') {
          loadCss(LEAFLET_CSS)
          if (!w.L) await loadScript(LEAFLET_JS)
        } else if (name === 'chart') {
          if (!w.Chart) await loadScript(CHART_JS)
        }
      })
    )
  }

  global.loadVendors = loadVendors
})(typeof window !== 'undefined' ? window : globalThis)
