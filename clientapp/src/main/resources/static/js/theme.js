// theme.js
(() => {
  const KEY = 'theme-preference';
  const html = document.documentElement;

  // Tentukan tema awal: localStorage -> prefers-color-scheme -> atribut HTML
  const stored = localStorage.getItem(KEY);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = stored || (prefersDark ? 'dark' : (html.getAttribute('data-bs-theme') || 'light'));

  // Terapkan secepat mungkin untuk kurangi FOUC
  html.setAttribute('data-bs-theme', initial);

  function apply(mode) {
    html.setAttribute('data-bs-theme', mode);
    try { localStorage.setItem(KEY, mode); } catch (_) {}
    const iconLight = document.getElementById('iconLight');
    const iconDark  = document.getElementById('iconDark');
    if (iconLight) iconLight.classList.toggle('d-none', mode !== 'light');
    if (iconDark)  iconDark.classList.toggle('d-none',  mode !== 'dark');
  }

  function toggle() {
    const next = html.getAttribute('data-bs-theme') === 'light' ? 'dark' : 'light';
    apply(next);
  }

  // Setelah DOM siap: set ikon & event handler
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      apply(initial);
      const btn = document.getElementById('themeToggle');
      if (btn) btn.addEventListener('click', toggle);
    });
  } else {
    apply(initial);
    const btn = document.getElementById('themeToggle');
    if (btn) btn.addEventListener('click', toggle);
  }
})();
