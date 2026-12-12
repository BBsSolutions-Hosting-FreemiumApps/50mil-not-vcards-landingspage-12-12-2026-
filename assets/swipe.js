/* ============================================================
   BBs Solutions - swipe-navigatie voor subpagina-secties
   Werkt met data-swipe containers: knoppen, toetsenbord,
   muis-sleep en touch-swipe (mobiel / tablet / smartwatch)
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-swipe]').forEach(function (wrap) {
    var spoor = wrap.querySelector('.swipe-spoor');
    if (!spoor) return;
    var panels = Array.prototype.slice.call(spoor.children);
    var teller = wrap.querySelector('.teller');
    var index = 0;

    function toon(i) {
      index = Math.max(0, Math.min(panels.length - 1, i));
      spoor.style.transform = 'translateX(-' + (index * 100) + '%)';
      if (teller) teller.textContent = (index + 1) + ' / ' + panels.length;
      var prev = wrap.querySelector('[data-prev]');
      var next = wrap.querySelector('[data-next]');
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === panels.length - 1;
    }

    var prev = wrap.querySelector('[data-prev]');
    var next = wrap.querySelector('[data-next]');
    if (prev) prev.addEventListener('click', function () { toon(index - 1); });
    if (next) next.addEventListener('click', function () { toon(index + 1); });

    /* Toetsenbord (desktop) */
    wrap.setAttribute('tabindex', '0');
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { toon(index + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { toon(index - 1); e.preventDefault(); }
    });

    /* Touch / swipe */
    var x0 = null, y0 = null;
    spoor.addEventListener('touchstart', function (e) {
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    spoor.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      var dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        toon(dx < 0 ? index + 1 : index - 1);
      }
      x0 = y0 = null;
    }, { passive: true });

    /* Muis-sleep (desktop) */
    var muisx = null;
    spoor.addEventListener('mousedown', function (e) { muisx = e.clientX; });
    window.addEventListener('mouseup', function (e) {
      if (muisx === null) return;
      var dx = e.clientX - muisx;
      if (Math.abs(dx) > 60) toon(dx < 0 ? index + 1 : index - 1);
      muisx = null;
    });

    toon(0);
  });
});
