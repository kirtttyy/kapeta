;(async function () {
  await KapeTa.load()
  Cx.mountNav('')
  if (!Account.requireLogin('/profile')) return
  Account.renderProfile(document.getElementById('root'))
})()
