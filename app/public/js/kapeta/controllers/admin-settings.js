/** Port of app/admin/settings/page.tsx */
(function () {
async function boot() {
      await KapeTa.load()
      if (!KapeTa.requireAdmin()) return
      document.getElementById('app').innerHTML = AdminUI.shell('settings', {
        title: 'Settings',
        subtitle: 'Admin account',
        content: `
          <section class="cart-group">
            <div style="font-weight:800;margin-bottom:.35rem">Signed in as</div>
            <p style="margin:0;font-weight:700">${KapeTa.ADMIN_USER}</p>
            <p class="muted text-sm">Demo admin for KapeTa platform approvals and notices.</p>
          </section>
          <section class="cart-group">
            <div style="font-weight:800;margin-bottom:.35rem">How this works</div>
            <p class="muted text-sm" style="margin:0">
              Approve Partner shops before they go live. Edit shop profile when needed.
              Send one-way notices — Partner sees a modal and cannot reply.
            </p>
          </section>
          <button type="button" class="btn btn-ghost btn-block" id="logout">Log out</button>
        `,
      })
      AdminUI.bindShell()
      document.getElementById('logout').onclick = () => {
        KapeTa.logoutAdmin()
        location.href = '/admin/login'
      }
    }
    boot()
})();
