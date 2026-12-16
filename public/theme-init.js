/*
  Applies the saved/system theme before the first paint to avoid a flash.
  Kept as an external file (not inline) so the site can ship a strict CSP.
*/
(function () {
  try {
    var saved = localStorage.getItem('atlas-carbone.theme.v1');
    var dark =
      saved === 'dark' ||
      (!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
