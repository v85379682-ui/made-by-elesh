(() => {
  const canvas = document.getElementById('flower-field');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let flowers = [];
  let frame = 0;
  let rafId = 0;
  let targetScroll = 0;
  let easedScroll = 0;
  const pointer = { x: -1000, y: -1000, active: false };

  const isMobile = () => window.innerWidth < 700;
  const random = (min, max) => min + Math.random() * (max - min);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function createFlowers() {
    const mobile = isMobile();
    const maxFlowers = mobile ? 105 : 210;
    const areaFactor = mobile ? 5900 : 6000;
    const amount = Math.min(maxFlowers, Math.floor((width * height) / areaFactor));

    flowers = [];
    for (let i = 0; i < amount; i += 1) {
      // Дальние цветки собираются ближе к горизонту, ближние расходятся к краям.
      const depth = Math.pow(Math.random(), 0.82);
      const spread = 0.075 + depth * 0.59;
      const x = 0.5 + random(-spread, spread);
      const y = 0.36 + Math.pow(depth, 1.22) * 1.12 + random(-0.025, 0.025);

      flowers.push({
        x,
        y,
        depth,
        size: random(1.1, 1.55) + depth * random(1.9, 3.3),
        phase: random(0, Math.PI * 2),
        vx: 0,
        vy: 0
      });
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.15 : 1.5);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createFlowers();
    drawFrame();
  }

  function drawFlower(x, y, size, alpha, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff';

    for (let petal = 0; petal < 5; petal += 1) {
      ctx.save();
      ctx.rotate((petal * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.82, size * 0.36, size * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, size * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    const mobile = isMobile();
    const range = mobile ? 78 : 122;
    const rise = easedScroll * height * 1.2;
    const time = frame * 0.008;

    for (const flower of flowers) {
      const perspective = 0.3 + flower.depth * 0.7;
      let x = flower.x * width + Math.sin(time + flower.phase) * 2.1 * perspective;
      // Не зацикливаем координату: цветки действительно уходят вверх при прокрутке.
      let y = flower.y * height - rise * (0.28 + flower.depth * 0.72);

      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const distance = Math.hypot(dx, dy);

      if (pointer.active && distance < range) {
        const strength = (1 - distance / range) * (mobile ? 24 : 38);
        const safeDistance = distance || 1;
        flower.vx += (dx / safeDistance) * strength * 0.045;
        flower.vy += (dy / safeDistance) * strength * 0.045;
      }

      x += flower.vx;
      y += flower.vy;
      flower.vx *= 0.9;
      flower.vy *= 0.9;

      const horizon = height * 0.39;
      const horizonFade = clamp((y - height * 0.13) / (horizon - height * 0.13), 0, 1);
      const depthFade = clamp((y - horizon) / (height * 0.46), 0, 1);
      const alpha = Math.min(0.94, horizonFade * (0.22 + depthFade * 0.78) * (0.55 + flower.depth * 0.45));

      if (y > -24 && y < height + 24 && alpha > 0.012) {
        drawFlower(x, y, flower.size, alpha, flower.phase * 0.08);
      }
    }

    frame += 1;
  }

  function updateScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetScroll = clamp(window.scrollY / (maxScroll * 0.72), 0, 1);

    if (reduceMotion) {
      easedScroll = targetScroll;
      drawFrame();
    }
  }

  function animate() {
    if (document.hidden || reduceMotion) {
      rafId = 0;
      return;
    }

    easedScroll += (targetScroll - easedScroll) * 0.075;
    if (Math.abs(targetScroll - easedScroll) < 0.0005) easedScroll = targetScroll;

    drawFrame();
    rafId = window.requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (!reduceMotion && !document.hidden && !rafId) {
      rafId = window.requestAnimationFrame(animate);
    }
  }

  function stopAnimation() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function updatePointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
  }

  window.addEventListener('pointermove', updatePointer, { passive: true });
  window.addEventListener('pointerdown', updatePointer, { passive: true });
  window.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse') pointer.active = false;
  }, { passive: true });
  window.addEventListener('pointercancel', () => {
    pointer.active = false;
  }, { passive: true });
  window.addEventListener('pointerleave', () => {
    pointer.active = false;
  }, { passive: true });
  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAnimation();
    else startAnimation();
  });

  resize();
  updateScroll();
  startAnimation();

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Открыть меню');
      });
    });
  }
})();