// js/water.js

(function () {
  const canvas = document.createElement('canvas');
  canvas.id = 'waterCanvas';
  canvas.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: 0;
    pointer-events: none;
    background: transparent;
  `;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  const ripples = [];

  function getWaterColor() {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'dark' ? 'rgba(34, 211, 238, ' : 'rgba(230, 119, 0, ';
  }

  function addRipple(x, y) {
    ripples.push({
      x, y,
      radius: 0,
      maxRadius: 450,
      opacity: 1,
      speed: 1.2,
      fade: 0.005
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const baseColor = getWaterColor();

    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.radius += r.speed;
      r.opacity -= r.fade;

      if (r.opacity <= 0 || r.radius > r.maxRadius) {
        ripples.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = baseColor + (r.opacity * 0.8) + ')';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius * 0.75, 0, Math.PI * 2);
      ctx.strokeStyle = baseColor + (r.opacity * 0.35) + ')';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    requestAnimationFrame(animate);
  }

  // Не создавать волну на интерактивных элементах
  function isInteractive(target) {
    return target.closest(
      'header, footer, form, .auth-form, .card, button, input, select, textarea, a, .custom-file-upload, .recipe-detail'
    );
  }

  window.addEventListener('click', (e) => {
    if (isInteractive(e.target)) return;
    addRipple(e.clientX, e.clientY);
  });

  window.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    if (isInteractive(e.target)) return;
    addRipple(touch.clientX, touch.clientY);
  }, { passive: true });

  animate();
})();
