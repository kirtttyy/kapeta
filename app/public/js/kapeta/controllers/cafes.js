/** Cafés directory — port of app/(customer)/cafes/page.tsx */
;(function () {
  const $ = (id) => document.getElementById(id)
  let query = ''
  let area = 'all'
  let sort = 'nearest'
  let openOnly = false

  function paintAreaChips() {
    const areas = ['all', ...new Set(KapeTa.sortedShops().map((s) => s.area))]
    if (!areas.includes(area)) area = 'all'
    $('areaChips').innerHTML = areas
      .map((a) => `<button type="button" class="chip ${a === area ? 'active' : ''}" data-area="${Cx.esc(a)}">${a === 'all' ? 'All areas' : Cx.esc(a)}</button>`)
      .join('')
    $('areaChips').querySelectorAll('.chip').forEach((c) => {
      c.onclick = () => {
        area = c.dataset.area
        $('areaChips').querySelectorAll('.chip').forEach((x) => x.classList.toggle('active', x === c))
        render()
      }
    })
  }

  function render() {
    const all = KapeTa.sortedShops()
    let shops = KapeTa.sortedShops({ query, area, openOnly })
    if (sort === 'rating') shops = [...shops].sort((a, b) => (KapeTa.shopRating(b).value || 0) - (KapeTa.shopRating(a).value || 0))
    if (sort === 'name') shops = [...shops].sort((a, b) => a.name.localeCompare(b.name))
    const open = all.filter((s) => s.open).length
    const areaCount = new Set(all.map((s) => s.area)).size
    $('count').textContent = `${all.length} ${all.length === 1 ? 'café' : 'cafés'} · ${open} open now · ${areaCount} ${areaCount === 1 ? 'area' : 'areas'}`
    $('resultLabel').textContent =
      query.trim() || area !== 'all' || openOnly ? `${shops.length} ${shops.length === 1 ? 'café' : 'cafés'} found` : 'All cafés'
    const list = $('list')
    if (!shops.length) {
      list.innerHTML = Cx.emptyState({
        icon: 'search',
        title: 'No café matches',
        text: 'Try another area, clear the search, or include closed cafés.',
        cta: '',
        suggest: false,
      })
      return
    }
    list.innerHTML = shops.map((s) => Cx.shopCard(s)).join('')
    Cx.bindShopCards(list)
  }

  function showClosed(shop) {
    if (!shop) return
    $('closedText').innerHTML = Cx.closedSuggest(shop)
    Cx.bindShopCards($('closedDialog'))
    $('backdrop').classList.add('show')
    $('closedDialog').classList.add('show')
  }
  function hideDialog() {
    $('backdrop').classList.remove('show')
    $('closedDialog').classList.remove('show')
  }

  async function boot() {
    await KapeTa.load()
    Cx.mountNav('cafes')
    paintAreaChips()
    $('sortChips').querySelectorAll('[data-sort]').forEach((c) => {
      c.onclick = () => {
        sort = c.dataset.sort
        $('sortChips').querySelectorAll('[data-sort]').forEach((x) => x.classList.toggle('active', x === c))
        render()
      }
    })
    $('openOnly').onclick = () => {
      openOnly = !openOnly
      $('openOnly').classList.toggle('active', openOnly)
      $('openOnly').setAttribute('aria-pressed', String(openOnly))
      render()
    }
    $('query').addEventListener('input', (e) => {
      query = e.target.value
      render()
    })
    $('list').addEventListener('kapeta:closed-shop', (ev) => showClosed(ev.detail && ev.detail.shop))
    window.addEventListener('kapeta:sync', (ev) => {
      const keys = (ev.detail && ev.detail.keys) || []
      if (keys.includes('kapeta-store-patch') || keys.includes('kapeta-reviews') || keys.includes('kapeta-shop-stats')) {
        paintAreaChips()
        render()
      }
    })
    $('backdrop').onclick = hideDialog
    $('closeDialogBtn').onclick = hideDialog
    document.addEventListener('keydown', (e) => e.key === 'Escape' && hideDialog())
    render()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})()
