(() => {
  const canvas = document.getElementById('flower-field');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: -1000, y: -1000, active: false };
  let width = 0;
  let height = 0;
  let dpr = 1;
  let flowers = [];
  let plants = [];
  let rafId = 0;
  let frame = 0;
  let targetRise = 0;
  let currentRise = 0;
  let lastPointerDraw = 0;

  const isMobile = () => window.innerWidth <= 760;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const random = (min, max) => min + Math.random() * (max - min);

  function createFlowers() {
    const mobile = isMobile();
    const count = Math.min(mobile ? 900 : 1500, Math.floor((width * height) / (mobile ? 650 : 760)));
    flowers = [];
    plants = [];

    // Основное поле из маленьких цветков-звёздочек.
    // Несколько крошечных цветов у горизонта, основной цветочный слой — внизу.
    for (let i = 0; i < count; i += 1) {
      const depth = Math.pow(Math.random(), 0.82);
      const spread = 0.16 + depth * 0.72;
      const x = 0.5 + random(-spread, spread);
      const y = 0.55 + Math.pow(depth, 1.42) * 0.72 + random(-0.012, 0.012);
      flowers.push({
        x,
        y,
        depth,
        size: 1.0 + depth * random(3.1, mobile ? 7.2 : 9.2),
        angle: random(0, Math.PI * 2),
        drift: random(0.2, 1.0),
        vx: 0,
        vy: 0,
        tint: depth > 0.68 && Math.random() < 0.34 ? ['#f4d5e8','#d8e8f4','#d9d4f2','#d6f0f0','#f1e3ef'][Math.floor(Math.random()*5)] : '#ffffff',
        sparkle: false,
        leaf: depth > 0.7 && Math.random() < 0.26
      });
    }

    // Отдельные живые растения на переднем плане: стебли, листья и качающиеся бутоны.
    const plantCount = mobile ? 280 : 520;
    for (let i = 0; i < plantCount; i += 1) {
      const depth = Math.pow(Math.random(), 0.72);
      const headY = 0.54 + Math.pow(Math.random(), 0.78) * 0.44;
      plants.push({
        x: random(-0.04, 1.04),
        headY,
        depth,
        stem: 0.045 + depth * 0.13,
        bloom: 2.1 + depth * random(3.8, mobile ? 8.5 : 11),
        phase: random(0, Math.PI * 2),
        speed: random(0.55, 1.25),
        sway: random(3.5, 12) * (0.35 + depth),
        petalTint: Math.random() < 0.28
          ? ['#f5d9e9', '#d9ebf5', '#ddd8f4', '#d9f0ef'][Math.floor(Math.random() * 4)]
          : '#f7f7f7',
        leafTint: Math.random() < 0.5 ? '#263d35' : '#31483c'
      });
    }

    for (let i = 0; i < 24; i += 1) {
      flowers.push({
        x: random(0.08, 0.92),
        y: random(0.12, 0.48),
        depth: 0.02,
        size: random(0.45, 0.95),
        angle: random(0, Math.PI * 2),
        drift: 0.15,
        vx: 0,
        vy: 0,
        tint: '#ffffff',
        leaf: false,
        sparkle: true
      });
    }
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.2 : 1.55);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createFlowers();
    drawFrame();
  }

  function drawFlower(x, y, size, alpha, rotation, tint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = tint;

    for (let petal = 0; petal < 5; petal += 1) {
      ctx.save();
      ctx.rotate((petal * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.72, size * 0.34, size * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, size * 0.23, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPlant(plant, time, riseOffset) {
    const depth = plant.depth;
    const headX = plant.x * width;
    const headY = plant.headY * height - riseOffset;
    const sway = Math.sin(time * plant.speed + plant.phase) * plant.sway;
    const stemLength = plant.stem * height;
    const baseX = headX - sway * 0.24;
    const baseY = headY + stemLength;
    const midX = (baseX + headX) * 0.5 + sway * 0.32;
    const midY = (baseY + headY) * 0.5;
    const alpha = 0.34 + depth * 0.60;
    const bloom = plant.bloom;
    const flutter = Math.sin(time * 1.8 + plant.phase) * (0.05 + depth * 0.08);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';

    // Тонкий изогнутый стебель.
    ctx.strokeStyle = depth > 0.65 ? '#344c3c' : '#26392f';
    ctx.lineWidth = 0.7 + depth * 1.35;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(midX, midY, headX + sway, headY + bloom * 0.22);
    ctx.stroke();

    // Листья по обе стороны стебля.
    for (let leafIndex = 0; leafIndex < 3; leafIndex += 1) {
      const t = [0.28, 0.53, 0.76][leafIndex];
      const lx = baseX + (headX - baseX) * t + sway * 0.22;
      const ly = baseY + (headY - baseY) * t;
      const side = leafIndex % 2 === 0 ? -1 : 1;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * (0.48 + flutter));
      ctx.fillStyle = plant.leafTint;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * bloom * 2.5, -bloom * 1.55, side * bloom * 4.0, -bloom * 0.15);
      ctx.quadraticCurveTo(side * bloom * 1.8, bloom * 1.0, 0, 0);
      ctx.fill();
      ctx.restore();
    }

    // Пять отдельных лепестков слегка меняют угол на ветру.
    ctx.translate(headX + sway, headY);
    ctx.rotate(flutter);
    ctx.fillStyle = plant.petalTint;
    for (let petal = 0; petal < 5; petal += 1) {
      ctx.save();
      ctx.rotate((petal * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -bloom * 0.72, bloom * 0.34, bloom * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, bloom * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const time = frame * 0.006;
    const mobile = isMobile();

    for (const flower of flowers) {
      const perspective = 0.45 + flower.depth * 0.55;
      let x = flower.x * width + Math.sin(time * flower.drift + flower.angle) * 1.35 * perspective;
      const baseY = flower.y * height;
      const rise = currentRise * height * (0.78 + flower.depth * 0.25);
      let y = baseY - rise;

      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const distance = Math.hypot(dx, dy);
      const radius = mobile ? 86 : 128;

      if (pointer.active && distance < radius) {
        const force = (1 - distance / radius) * (mobile ? 27 : 42);
        const safeDistance = distance || 1;
        flower.vx += (dx / safeDistance) * force * 0.035;
        flower.vy += (dy / safeDistance) * force * 0.035;
      }

      flower.vx = clamp(flower.vx, -7, 7);
      flower.vy = clamp(flower.vy, -7, 7);
      x += flower.vx;
      y += flower.vy;
      flower.vx *= 0.9;
      flower.vy *= 0.9;

      const horizon = height * 0.39;
      const nearFade = clamp((y - height * 0.12) / (horizon - height * 0.12), 0, 1);
      const depthFade = clamp((y - horizon) / (height * 0.5), 0, 1);
      const scrollFade = 1 - clamp((currentRise - 0.7) / 0.3, 0, 1);
      const alpha = Math.min(0.96, nearFade * (0.34 + depthFade * 0.66) * (0.42 + flower.depth * 0.58)) * scrollFade;
      const size = flower.size * (1 + currentRise * flower.depth * 0.18);

      if (y > -30 && y < height + 30 && alpha > 0.008) {
        if (flower.sparkle) {
          const twinkle = 0.45 + 0.35 * Math.sin(time * 2.4 + flower.angle);
          ctx.globalAlpha = alpha * twinkle;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(x, y, flower.size, 0, Math.PI * 2); ctx.fill();
        } else if (flower.leaf) {
          ctx.save(); ctx.translate(x,y); ctx.rotate(flower.angle);
          ctx.globalAlpha=alpha*0.28; ctx.fillStyle='#18302b'; ctx.beginPath();
          ctx.ellipse(0,0,size*1.15,size*0.34,0,0,Math.PI*2); ctx.fill(); ctx.restore();
        } else drawFlower(x,y,size,alpha,flower.angle,flower.tint);
      }
    }

    // Передний слой настоящих цветков со стебельками и листьями.
    for (const plant of plants) {
      const plantY = plant.headY * height - currentRise * height * (0.78 + plant.depth * 0.25);
      if (plantY > -40 && plantY < height + 60) drawPlant(plant, time, currentRise * height * (0.78 + plant.depth * 0.25));
    }

    frame += 1;
  }

  function updateScroll() {
    const hero = document.querySelector('.hero');
    const heroHeight = hero ? hero.offsetHeight : window.innerHeight;
    targetRise = clamp(window.scrollY / (heroHeight * 0.9), 0, 1);
    if (reduceMotion) {
      currentRise = targetRise;
      drawFrame();
    }
  }

  function animate() {
    if (document.hidden || reduceMotion) {
      rafId = 0;
      return;
    }
    currentRise += (targetRise - currentRise) * 0.065;
    if (Math.abs(targetRise - currentRise) < 0.0004) currentRise = targetRise;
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

    if (reduceMotion) {
      const now = performance.now();
      if (now - lastPointerDraw > 30) {
        drawFrame();
        lastPointerDraw = now;
      }
    }
  }

  window.addEventListener('pointermove', updatePointer, { passive: true });
  window.addEventListener('pointerdown', updatePointer, { passive: true });
  window.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse') pointer.active = false;
  }, { passive: true });
  window.addEventListener('pointercancel', () => { pointer.active = false; }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });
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

  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (nav && nav.classList.contains('open')) {
        nav.classList.remove('open');
        if (toggle) {
          toggle.setAttribute('aria-expanded', 'false');
          toggle.setAttribute('aria-label', 'Открыть меню');
        }
      }
    });
  });
})();