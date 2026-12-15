(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  function setTheme(theme) {
    root.dataset.theme = theme;
    const light = theme === 'light';
    $('theme').querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
    $('theme').setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    document.querySelector('meta[name="theme-color"]').content = light ? '#fffdf8' : '#211f1b';
    try { localStorage.setItem('notebook-theme', theme); } catch {}
  }
  try { root.dataset.theme = localStorage.getItem('notebook-theme') === 'dark' ? 'dark' : 'light'; } catch {}
  setTheme(root.dataset.theme);
  $('theme').onclick = () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  function menu(open) {
    $('nav').classList.toggle('open', open);
    $('menu').setAttribute('aria-expanded', String(open));
    $('menu').setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  $('menu').onclick = () => {
    const open = !$('nav').classList.contains('open');
    menu(open);
    if (open) $('nav').querySelector('a').focus();
  };
  document.addEventListener('click', e => { if (!e.target.closest('#menu')) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('nav').classList.contains('open')) { menu(false); $('menu').focus(); }
  });
  document.querySelector('header').addEventListener('focusout', e => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) menu(false);
  });
  matchMedia('(max-width:850px)').addEventListener('change', () => menu(false));
  const links = Array.from($('nav').querySelectorAll('a'));
  function track() {
    for (const link of links) {
      const r = document.querySelector(link.hash).getBoundingClientRect();
      if (r.top < innerHeight * .35 && r.bottom > innerHeight * .35) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', track, {passive:true});
  track();
  const dialog = document.querySelector('dialog');
  function display(mobile) {
    $('mobile').setAttribute('aria-pressed',String(mobile));
    $('desktop').setAttribute('aria-pressed',String(!mobile));
    dialog.querySelector('img').src = document.querySelector(mobile ? '.phone' : '.desktop').src;
  }
  $('screen').onclick = () => { display(innerWidth < 640); dialog.showModal(); };
  $('mobile').onclick = () => display(true);
  $('desktop').onclick = () => display(false);
  $('close').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  let timeout;
  $('copy').onclick = async () => {
    const a = document.querySelector('a[href^="mailto:"]');
    try {
      await navigator.clipboard.writeText(a.href.slice(7));
      $('feedback').textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(a.firstChild);
      document.getSelection().removeAllRanges();
      document.getSelection().addRange(range);
      $('feedback').textContent = 'Email selected. Copy it manually.';
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => { $('feedback').textContent = ''; }, 3000);
  };
})();
