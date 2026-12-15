/** Port of app/admin/map/page.tsx */
(function () {
loadVendors(['leaflet']).then(() => {
    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      const shops = KapeTa.data.shops.filter((s) => Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng)))

      document.getElementById('app').innerHTML = AdminUI.shell('map', {
        title: 'Map',
        subtitle: 'All shop pins',
        content: `
          <div class="admin-map" id="map"></div>
          <p class="muted text-sm" style="margin:.75rem 0 0">Tap a pin to open / edit that shop.</p>
        `,
      })
      AdminUI.bindShell()

      const map = L.map('map').setView([6.9547, 126.2165], 13)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 18,
      }).addTo(map)
      const bounds = []
      shops.forEach((s) => {
        const m = L.marker([s.lat, s.lng]).addTo(map)
        m.bindPopup(`<strong>${KapeTa.escape(s.name)}</strong><br><a href="/admin/shop?id=${encodeURIComponent(s.id)}">Edit shop</a>`)
        bounds.push([s.lat, s.lng])
      })
      if (bounds.length) map.fitBounds(bounds, { padding: [28, 28] })
      setTimeout(() => map.invalidateSize(), 100)
    }
    boot()
    })
})();
