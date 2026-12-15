/** Port of app/owner/sales/page.tsx */
(function () {
    let range = 'week'
    let revenueChart = null
    let productChart = null

    async function boot() {
      // Charts are optional — never leave Sales blank if CDN is slow/offline.
      try {
        if (typeof loadVendors === 'function') await loadVendors(['chart'])
      } catch (_) {}
      await KapeTa.load()
      const shop = KapeTa.requireOwner()
      if (!shop) return
      // Viewing Sales never changes orders — it only reads completed ones.
      render(shop)
      window.addEventListener('kapeta:theme', () => render(KapeTa.shop(KapeTa.getOwnerShopId()) || shop))
    }

    function destroyCharts() {
      if (revenueChart) {
        revenueChart.destroy()
        revenueChart = null
      }
      if (productChart) {
        productChart.destroy()
        productChart = null
      }
    }

    function render(shop) {
      destroyCharts()
      const report = KapeTa.salesReport(shop.id, range)
      const rangeLabel = range === 'today' ? 'Today' : range === 'week' ? 'Last 7 days' : 'All time'
      const topPage = More.take('sales:top', report.topProducts.slice(0, 5), 3)
      const recentPage = More.take('sales:recent', report.recent, 3)

      document.getElementById('app').innerHTML = OwnerUI.shell('sales', {
        title: 'Sales',
        lead: 'Money from completed orders only. Orders that are still waiting or cancelled are not counted.',
        subtitle: rangeLabel,
        content: `
          <div class="chips" style="margin-bottom:.85rem">
            <button type="button" class="chip ${range === 'today' ? 'active' : ''}" data-r="today">Today</button>
            <button type="button" class="chip ${range === 'week' ? 'active' : ''}" data-r="week">7 days</button>
            <button type="button" class="chip ${range === 'all' ? 'active' : ''}" data-r="all">All time</button>
          </div>

          <div class="sales-hero">
            <div>
              <div class="text-sm muted">Total revenue</div>
              <div class="sales-hero-value">${KapeTa.peso(report.revenue)}</div>
              <div class="text-sm muted">${report.orderCount} order${report.orderCount === 1 ? '' : 's'} · ${report.itemCount} items</div>
            </div>
          </div>

          <div class="pt-stats" style="margin-bottom:1rem">
            <div class="pt-stat"><span>Orders</span><strong>${report.orderCount}</strong><small>Completed</small></div>
            <div class="pt-stat"><span>Items sold</span><strong>${report.itemCount}</strong><small>Cups and bites</small></div>
            <div class="pt-stat"><span>Avg ticket</span><strong>${KapeTa.peso(Math.round(report.avgTicket))}</strong><small>Per order</small></div>
            <div class="pt-stat"><span>Best seller</span><strong style="font-size:1.05rem;line-height:1.25">${report.topProducts[0] ? KapeTa.escape(report.topProducts[0].name) : '–'}</strong><small>${report.topProducts[0] ? report.topProducts[0].qty + ' sold' : 'No sales yet'}</small></div>
          </div>

          <section class="cart-group">
            <div class="row-between" style="margin-bottom:.4rem">
              <div style="font-weight:800">How customers paid</div>
              <span class="text-sm muted">${rangeLabel}</span>
            </div>
            ${report.byPayment.length ? `
              <div class="sales-product-list">
                ${report.byPayment.map((p) => `
                  <div class="row-between sales-product-row">
                    <div>
                      <div style="font-weight:700">${KapeTa.escape(p.label)}</div>
                      <div class="text-sm muted">${p.orders} order${p.orders === 1 ? '' : 's'}</div>
                    </div>
                    <strong>${KapeTa.peso(p.sales)}</strong>
                  </div>`).join('')}
              </div>` : `<p class="muted text-sm" style="margin:0">Nothing paid yet in this period.</p>`}
          </section>

          <section class="cart-group sales-chart-card">
            <div class="row-between" style="margin-bottom:.75rem">
              <div style="font-weight:800">Revenue trend</div>
              <span class="text-sm muted">${rangeLabel}</span>
            </div>
            <div class="sales-chart-wrap">
              <canvas id="revenueChart"></canvas>
            </div>
            ${report.orderCount ? '' : `<p class="muted text-sm text-center" style="margin:.75rem 0 0">No completed sales yet. Mark orders Completed to see them here.</p>`}
          </section>

          <section class="cart-group sales-chart-card">
            <div class="row-between" style="margin-bottom:.75rem">
              <div style="font-weight:800">Top products</div>
              <span class="text-sm muted">by sales</span>
            </div>
            <div class="sales-chart-wrap sales-chart-wrap-sm">
              <canvas id="productChart"></canvas>
            </div>
            ${report.topProducts.length ? `
              <div class="sales-product-list">
                ${topPage.items.map((p, i) => `
                  <div class="row-between sales-product-row">
                    <div>
                      <div style="font-weight:700">${i + 1}. ${p.name}</div>
                      <div class="text-sm muted">${p.qty} sold</div>
                    </div>
                    <strong>${KapeTa.peso(p.sales)}</strong>
                  </div>
                `).join('')}
              </div>
              ${More.html(topPage)}
            ` : `<p class="muted text-sm">No product sales yet.</p>`}
          </section>

          <section class="cart-group">
            <div style="font-weight:800;margin-bottom:.55rem">Recent completed</div>
            ${report.recent.length ? recentPage.items.map((o) => `
              <a href="/owner/order?id=${encodeURIComponent(o.id)}" class="order-card" style="text-decoration:none;display:block;margin-bottom:.55rem">
                <div class="row-between">
                  <div>
                    <div style="font-weight:800">${o.customerName}</div>
                    <div class="text-sm muted">${o.code} · ${KapeTa.formatWhen(o.createdAt)}</div>
                  </div>
                  <strong style="color:var(--accent)">${KapeTa.peso(o.subtotal)}</strong>
                </div>
              </a>
            `).join('') : `<p class="muted text-sm">Complete an order to list it here.</p>`}
            ${More.html(recentPage)}
          </section>
        `,
      })
      OwnerUI.bindShell()
      More.bind(document.getElementById('app'), () => render(shop))
      document.querySelectorAll('[data-r]').forEach((btn) => {
        btn.onclick = () => {
          range = btn.dataset.r
          render(shop)
        }
      })

      fitSalesText()
      drawCharts(report)
    }

    function fitSalesText() {
      document.querySelectorAll('[data-fit]').forEach((el) => {
        const box = el.parentElement
        if (!box) return
        const boxStyle = getComputedStyle(box)
        const pad =
          (parseFloat(boxStyle.paddingLeft) || 0) +
          (parseFloat(boxStyle.paddingRight) || 0)
        const available = Math.max(40, box.clientWidth - pad - 2)
        const max = parseFloat(getComputedStyle(el).fontSize) || 22
        const min = el.classList.contains('sales-hero-value') ? 13 : 11
        let size = max
        el.style.fontSize = `${size}px`
        el.style.whiteSpace = 'nowrap'
        let guard = 48
        while (guard-- > 0 && el.scrollWidth > available && size > min) {
          size -= 0.5
          el.style.fontSize = `${size}px`
        }
      })
    }

    window.addEventListener('resize', () => {
      // Re-fit after layout changes (mobile rotate / sidebar)
      clearTimeout(window.__salesFitTimer)
      window.__salesFitTimer = setTimeout(fitSalesText, 120)
    })

    function drawCharts(report) {
      if (typeof Chart === 'undefined') return
      const labels = report.byDay.map((d) => d.label)
      const sales = report.byDay.map((d) => d.sales)
      const orders = report.byDay.map((d) => d.orders)

      const css = getComputedStyle(document.documentElement)
      const tok = (n, d) => css.getPropertyValue(n).trim() || d
      const accent = tok('--accent', '#c4956a')
      const ink = tok('--ink', '#4a3426')
      const mutedC = tok('--muted', '#7a6a5a')
      const lineC = tok('--line', 'rgba(74,52,38,0.12)')
      const surfaceC = tok('--surface', '#fff')
      const alpha = (c, a) => {
        const m = /^#([0-9a-f]{6})$/i.exec(c)
        if (!m) return c
        const n = parseInt(m[1], 16)
        return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`
      }

      const revenueCtx = document.getElementById('revenueChart')
      if (revenueCtx) {
        revenueChart = new Chart(revenueCtx, {
          type: 'line',
          data: {
            labels,
            datasets: [
              {
                label: 'Revenue',
                data: sales,
                borderColor: accent,
                backgroundColor: (ctx) => {
                  const { chart } = ctx
                  const { ctx: c, chartArea } = chart
                  if (!chartArea) return alpha(accent, 0.25)
                  const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
                  g.addColorStop(0, alpha(accent, 0.45))
                  g.addColorStop(1, alpha(accent, 0.02))
                  return g
                },
                fill: true,
                tension: 0.35,
                pointRadius: 4,
                pointBackgroundColor: accent,
                pointBorderColor: surfaceC,
                pointBorderWidth: 2,
                borderWidth: 2.5,
              },
              {
                label: 'Orders',
                data: orders,
                borderColor: alpha(mutedC, 0.7),
                backgroundColor: 'transparent',
                tension: 0.35,
                pointRadius: 0,
                borderWidth: 1.5,
                borderDash: [5, 5],
                yAxisID: 'y1',
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: {
                display: true,
                position: 'bottom',
                labels: { boxWidth: 10, usePointStyle: true, color: mutedC, font: { size: 11 } },
              },
              tooltip: {
                callbacks: {
                  label: (ctx) => {
                    if (ctx.dataset.label === 'Revenue') return ` Revenue: ${KapeTa.peso(ctx.parsed.y)}`
                    return ` Orders: ${ctx.parsed.y}`
                  },
                },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { color: mutedC, font: { size: 11 } },
              },
              y: {
                beginAtZero: true,
                grid: { color: lineC },
                ticks: {
                  color: mutedC,
                  font: { size: 11 },
                  callback: (v) => `₱${v}`,
                },
              },
              y1: {
                beginAtZero: true,
                position: 'right',
                grid: { drawOnChartArea: false },
                ticks: { color: mutedC, font: { size: 11 }, stepSize: 1 },
              },
            },
          },
        })
      }

      const productCtx = document.getElementById('productChart')
      if (productCtx && report.topProducts.length) {
        const top = report.topProducts.slice(0, 5)
        productChart = new Chart(productCtx, {
          type: 'bar',
          data: {
            labels: top.map((p) => (p.name.length > 18 ? `${p.name.slice(0, 16)}…` : p.name)),
            datasets: [{
              label: 'Sales',
              data: top.map((p) => p.sales),
              borderRadius: 8,
              backgroundColor: [
                alpha(accent, 1),
                alpha(accent, 0.82),
                alpha(accent, 0.66),
                alpha(accent, 0.5),
                alpha(accent, 0.36),
              ],
              borderSkipped: false,
            }],
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx) => ` ${KapeTa.peso(ctx.parsed.x)}`,
                },
              },
            },
            scales: {
              x: {
                beginAtZero: true,
                grid: { color: lineC },
                ticks: {
                  color: mutedC,
                  callback: (v) => `₱${v}`,
                },
              },
              y: {
                grid: { display: false },
                ticks: { color: ink, font: { size: 11, weight: '600' } },
              },
            },
          },
        })
      }
    }

    boot()
})();
