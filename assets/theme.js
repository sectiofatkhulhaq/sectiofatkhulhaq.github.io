// Runs before the first paint so a saved theme does not flash.
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  // Stay hidden when another site loads this page in a frame.
  if (window.top !== window.self) document.documentElement.classList.add('framed');
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
  } catch (e) { /* storage blocked: follow the system setting */ }
})();
