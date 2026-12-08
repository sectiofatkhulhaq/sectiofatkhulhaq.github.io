// Runs before the first paint so a saved theme does not flash.
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  // Stay hidden when another site loads this page in a frame.
  if (window.top !== window.self) document.documentElement.classList.add('framed');
  // Very narrow screens (folded phones, small old ones) show the 340 pixel layout, a little smaller.
  var port = document.querySelector('meta[name=viewport]');
  var fit = function () { if (port) port.content = Math.min(screen.width, window.outerWidth || 9999) < 340 && screen.width < screen.height ? 'width=340' : 'width=device-width, initial-scale=1'; };
  fit();
  addEventListener('orientationchange', function () { setTimeout(fit, 200); });
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
  } catch (e) { /* storage blocked: follow the system setting */ }
})();
