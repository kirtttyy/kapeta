/** Port of app/owner/share/page.tsx */
(function () {
function render() {
      const shop = KapeTa.shop(KapeTa.getOwnerShopId())
      if (!shop) return
      const url = `${location.origin}/shop?id=${encodeURIComponent(shop.id)}`
      const products = KapeTa.productsOf(shop.id)
      const live = products.filter((p) => p.available && (!p.sizes?.length || KapeTa.orderableSizes(p).length))
      const steps = [
        { done: !!shop.logo, text: 'Café logo', href: '/owner/shop' },
        { done: !!(shop.description || '').trim(), text: 'Short description', href: '/owner/shop' },
        { done: !KapeTa.isCoverPlaceholder(shop), text: 'Café photo', href: '/owner/shop' },
        { done: !!(shop.pickupNotes || '').trim(), text: 'Pickup notes for customers', href: '/owner/shop' },
        { done: live.length >= 3, text: `At least 3 drinks on sale (${live.length} now)`, href: '/owner/menu' },
        { done: !!shop.open, text: 'Open for orders', href: '/owner' },
      ]
      const doneCount = steps.filter((s) => s.done).length

      document.getElementById('app').innerHTML = OwnerUI.shell('share', {
        title: 'Café page',
        lead: 'Print the QR and put it at your counter. Customers scan it to open your menu and order ahead. The card on the right is what they see.',
        subtitle: 'What customers find and how they reach you',
        content: `
          <div class="pt-share">
            <div>
              <div class="pt-poster" id="poster">
                ${KapeTa.shopLogoHtml(shop, 'lg')}
                <h3>${KapeTa.escape(shop.name)}</h3>
                <p>Order ahead · skip the line</p>
                <div class="qr-box" id="shareQr"></div>
                <small>Scan with your phone camera · ${KapeTa.escape(location.host)}</small>
              </div>
              <div class="pt-hero-actions pt-hide-print" style="margin-top:.9rem">
                <button type="button" class="btn btn-primary" id="printPoster">${Cx.i('download')}Print poster</button>
                <button type="button" class="btn btn-ghost" id="copyLink">${Cx.i('copy')}Copy link</button>
              </div>
              <div class="pt-link-row pt-hide-print" style="margin-top:.8rem"><span>${KapeTa.escape(url)}</span></div>
              <p class="k-fine pt-hide-print">Put this at the counter or the door. A customer scans it and lands on your menu — no app to install.</p>
            </div>

            <div class="pt-hide-print">
              <div class="pt-panel">
                <h3>This is your café card</h3>
                <p>Exactly what customers see on Discover and the Live Map.</p>
                <div id="cardPreview" style="pointer-events:none">${Cx.shopCard(shop)}</div>
                <a class="btn btn-ghost btn-block" style="margin-top:.9rem" href="/shop?id=${encodeURIComponent(shop.id)}&preview=1">${Cx.i('eye')}Open your café page</a>
              </div>
              <div class="pt-panel">
                <h3>Page checklist <small class="muted" style="font-family:var(--font);font-weight:600">${doneCount} of ${steps.length}</small></h3>
                <p>A complete café page gets more orders.</p>
                <ul class="pt-checklist">
                  ${steps.map((s) => `<li class="${s.done ? 'is-done' : ''}"><span class="k-i">${s.done ? Cx.icons.check : Cx.icons.plus}</span>${s.text}${s.done ? '' : `<a href="${s.href}">Fix</a>`}</li>`).join('')}
                </ul>
              </div>
            </div>
          </div>
        `,
      })
      OwnerUI.bindShell()
      KapeTa.renderQr(document.getElementById('shareQr'), url, 6)
      document.getElementById('printPoster').onclick = () => window.print()
      document.getElementById('copyLink').onclick = async () => {
        try {
          await navigator.clipboard.writeText(url)
          KapeTa.snack('Link copied')
        } catch (_) {
          KapeTa.snack(url)
        }
      }
    }

    async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireOwner()) return
      render()
      OwnerUI.live(render, ['kapeta-store-patch', 'kapeta-shop-stats'])
    }
    boot()
})();
