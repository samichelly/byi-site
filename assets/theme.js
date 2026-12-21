/*
  Interrupteur clair / sombre, menu sur téléphone, sommaire des pages longues.
  Chargé dans <head> : applique le choix gardé avant l'affichage (pas d'éclair).
  Sans choix gardé, le site suit le téléphone (prefers-color-scheme).
  Le choix est gardé dans le navigateur (localStorage, clé « sabran-theme ») :
  rien n'est envoyé, aucun cookie.
  Sans JavaScript : le menu reste visible et le sommaire s'ouvre à la main.
*/
(function () {
  var KEY = 'sabran-theme';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  root.classList.add('js');

  function stored() {
    try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; }
    catch (e) { return null; }
  }
  function current() {
    return stored() || (media && media.matches ? 'dark' : 'light');
  }

  var saved = stored();
  if (saved) root.setAttribute('data-theme', saved);

  function theme() {
    var button = document.querySelector('.theme-toggle');
    if (!button) return;
    function sync() { button.setAttribute('aria-pressed', current() === 'dark' ? 'true' : 'false'); }
    button.hidden = false;
    sync();
    button.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      button.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
    });
    if (media && media.addEventListener) {
      media.addEventListener('change', function () { if (!stored()) sync(); });
    }
  }

  function menu() {
    var button = document.querySelector('.menu-toggle');
    var nav = document.getElementById('menu');
    if (!button || !nav) return;
    function set(open) {
      nav.classList.toggle('open', open);
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    button.addEventListener('click', function () { set(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); button.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target) && !button.contains(e.target)) set(false);
    });
  }

  function toc() {
    var box = document.querySelector('.toc');
    if (!box) return;
    if (window.matchMedia && window.matchMedia('(min-width: 62.01rem)').matches) box.open = true;
    // La section lue : le dernier titre passé sous le haut de l'écran.
    var links = Array.prototype.slice.call(box.querySelectorAll('a'));
    var waiting = false;
    function mark() {
      waiting = false;
      var now = null;
      links.forEach(function (a) {
        var title = document.getElementById(a.getAttribute('href').slice(1));
        if (title && title.getBoundingClientRect().top < 140) now = a;
        a.removeAttribute('aria-current');
      });
      if (now) now.setAttribute('aria-current', 'true');
    }
    window.addEventListener('scroll', function () {
      if (!waiting) { waiting = true; window.requestAnimationFrame(mark); }
    }, { passive: true });
    mark();
  }

  document.addEventListener('DOMContentLoaded', function () { theme(); menu(); toc(); });
})();
