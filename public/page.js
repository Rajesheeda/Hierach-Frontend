/* Shared behaviour for content pages (products, security, legal). */
document.addEventListener('DOMContentLoaded', function () {
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  // Soft spotlight that follows the pointer, as on the homepage
  var backdrop = document.querySelector('.backdrop');
  if (!backdrop || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var pending = false, x = 0, yy = 0;
  window.addEventListener('pointermove', function (e) {
    x = e.clientX; yy = e.clientY;
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      backdrop.style.setProperty('--cx', x + 'px');
      backdrop.style.setProperty('--cy', yy + 'px');
      pending = false;
    });
  }, { passive: true });
});
