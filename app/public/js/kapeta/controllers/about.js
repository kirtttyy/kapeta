/** About — port of app/(customer)/about/page.tsx */
;(function () {
  async function boot() {
    await KapeTa.load()
    Cx.mountNav('about')
    const shops = KapeTa.sortedShops()
    const areas = new Set(shops.map((s) => s.area)).size
    const stats = document.getElementById('stats')
    if (stats) {
      stats.innerHTML = [
        [shops.length, shops.length === 1 ? 'café listed' : 'cafés listed'],
        [areas, areas === 1 ? 'area in Mati City' : 'areas in Mati City'],
        ['20 min', 'to pay an order'],
        ['₱0', 'fees for customers'],
      ]
        .map(([n, l]) => `<div><strong>${n}</strong><span>${l}</span></div>`)
        .join('')
    }
    const strip = document.getElementById('photoStrip')
    if (strip) {
      strip.innerHTML = shops
        .slice(0, 4)
        .map((s) => `<img src="${s.image}" alt="${Cx.esc(s.name)}" loading="lazy" />`)
        .join('')
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})()
