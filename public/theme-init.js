/* global localStorage, window, document */
(function () {
  try {
    var saved = localStorage.getItem('fw2032_theme');
    var theme =
      saved === 'dark' || saved === 'light'
        ? saved
        : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch {
    // fallback preserves light theme attribute on <html>
  }
})();
