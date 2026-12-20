/*
  Interrupteur clair / sombre.
  Chargé dans <head> : applique le choix gardé avant l'affichage (pas d'éclair).
  Sans choix gardé, le site suit le téléphone (prefers-color-scheme).
  Le choix est gardé dans le navigateur (localStorage, clé « sabran-theme ») :
  rien n'est envoyé, aucun cookie.
*/
(function () {
  var KEY = 'sabran-theme';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function stored() {
    try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; }
    catch (e) { return null; }
  }
  function current() {
    return stored() || (media && media.matches ? 'dark' : 'light');
  }

  var saved = stored();
  if (saved) root.setAttribute('data-theme', saved);

  function sync(button) {
    var dark = current() === 'dark';
    button.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var button = document.querySelector('.theme-toggle');
    if (!button) return;
    button.hidden = false;
    sync(button);
    button.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      sync(button);
    });
    if (media && media.addEventListener) {
      media.addEventListener('change', function () { if (!stored()) sync(button); });
    }
  });
})();
