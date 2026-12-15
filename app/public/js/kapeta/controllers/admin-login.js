/** Port of app/admin/login/page.tsx */
;(async function () {
  await KapeTa.load()
  if (KapeTa.isAdminLoggedIn && KapeTa.isAdminLoggedIn() && Sync.role() === 'admin') {
    location.replace('/admin')
    return
  }

  document.getElementById('loginForm').onsubmit = async (e) => {
    e.preventDefault()
    try {
      await KapeTa.loginAdminRemote({
        user: document.getElementById('user').value,
        password: document.getElementById('password').value,
      })
      location.href = '/admin'
    } catch (err) {
      KapeTa.snack(err.message || 'Could not log in')
    }
  }
})()
