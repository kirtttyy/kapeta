/** Port of app/owner/pending/page.tsx */
(function () {
async function boot() {
      await KapeTa.load()
      document.getElementById('brandMark').innerHTML = KapeTa.brandLogoHtml()
      KapeTa.clearOwnerSession()

      const params = new URLSearchParams(location.search)
      const storeId = KapeTa.normalizeStoreId(params.get('id') || '')
      const account = storeId ? KapeTa.getStoreAccount(storeId) : null

      if (!account) {
        document.getElementById('lead').textContent = 'We could not find that registration.'
        document.getElementById('storeIdLabel').textContent = storeId || 'Unknown'
        document.getElementById('shopNameLabel').textContent = '—'
        return
      }

      document.getElementById('storeIdLabel').textContent = account.storeId
      document.getElementById('shopNameLabel').textContent = account.shopName || '—'
      document.getElementById('ownerLabel').textContent = account.ownerName || '—'

      const status = KapeTa.accountStatus(account)
      if (status === 'approved') {
        document.getElementById('lead').textContent = 'Approved! You can log in to your Partner dashboard now.'
        KapeTa.snack('Shop approved — you can log in')
        setTimeout(() => { location.href = '/owner/login' }, 900)
        return
      }
      if (status === 'rejected') {
        document.getElementById('lead').textContent = 'This registration was not approved. Please contact admin or register again with a different Store ID.'
      }
    }

    document.getElementById('refreshBtn').onclick = () => boot()
    boot()
})();
