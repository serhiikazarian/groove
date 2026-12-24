/* Runs in the head of the page, before anything is shown, and in every browser, so it is written in the old way.
   `sound` wakes the sound, which a browser allows only in the press itself. */
var early = {
  make: function () { return early.ctx = early.ctx || new (window.AudioContext || webkitAudioContext)({ latencyHint: 'interactive' }); },
  sound: function () {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      return early.make().resume();
    } catch (e) {}
  }
};
['pointerdown', 'keydown'].forEach(function (name) { addEventListener(name, function () { early.touched = true; }, true); });
/* Should the script below ever fail, the page shows itself three seconds after all of it has come: never empty for good. */
addEventListener('DOMContentLoaded', function () { setTimeout(function () { document.documentElement.classList.add('ready'); }, 3000); });
/* One Latin and one Cyrillic letter fetch both parts of the typeface. */
early.font = document.fonts && document.fonts.load('16px Jost', 'Aя');
/* When the page takes its own place, as with a new version, the browser keeps showing the old one until this one is whole, with no bare ground between them.
   `expect` waits for something with that name, and as there is none, for the end of the page; browsers that do not know it may show the ground for a moment. */
if ((performance.getEntriesByType('navigation')[0] || {}).type === 'reload') document.write('<link rel="expect" href="#whole" blocking="render">');
