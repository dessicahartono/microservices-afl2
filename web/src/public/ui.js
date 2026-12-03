// Interaksi tampilan: lihat password, panel dashboard, popup login.
document.querySelectorAll('[data-eye]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.eye);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Tutup' : 'Lihat';
    btn.setAttribute('aria-pressed', String(show));
  });
});

const panels = document.querySelectorAll('[data-panel]');
const links = document.querySelectorAll('[data-go]');
const userMenu = document.getElementById('user-menu');

links.forEach((link) => {
  link.addEventListener('click', () => {
    const target = link.dataset.go;
    panels.forEach((panel) => { panel.hidden = panel.dataset.panel !== target; });
    links.forEach((item) => item.classList.toggle('on', item.dataset.go === target));
    if (userMenu) userMenu.open = false;
    window.scrollTo(0, 0);
  });
});

// Hapus ?login=1 supaya popup tidak muncul lagi saat refresh.
const popup = document.getElementById('login-popup');
if (popup) {
  window.history.replaceState(null, '', '/dashboard');
  const close = () => popup.remove();
  popup.addEventListener('click', close);
  setTimeout(close, 3400);
}

const logoutDialog = document.getElementById('logout-dialog');
document.querySelectorAll('[data-logout]').forEach((btn) => {
  btn.addEventListener('click', () => logoutDialog.showModal());
});
