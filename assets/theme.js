// Runs before the first paint so a saved theme does not flash.
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  // Stay hidden when another site loads this page in a frame.
  if (window.top !== window.self) document.documentElement.classList.add('framed');
  // Very narrow screens show the 340 pixel layout, a little smaller. Tablets held upright show the wide layout.
  var port = document.querySelector('meta[name=viewport]');
  var fit = function () {
    if (!port) return;
    var up = matchMedia('(orientation: portrait)').matches;
    var w = Math.min(up ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height), window.outerWidth || 9999);
    var want = up && w < 340 ? 'width=340' : up && w >= 700 && w <= 900 ? 'width=920' : 'width=device-width, initial-scale=1';
    if (port.content !== want) port.content = want;
  };
  fit();
  addEventListener('orientationchange', function () { setTimeout(fit, 200); });
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
  } catch (e) { /* storage blocked: follow the system setting */ }
})();
