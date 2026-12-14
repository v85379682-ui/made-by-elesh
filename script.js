(() => {
  const canvas = document.getElementById('flower-field');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: -1000, y: -1000, active: false };
  let width = 0, height = 0, dpr = 1;
  let meadow = [], grasses = [], sparkles = [];
  let raf = 0, frame = 0, lastDraw = 0;
  let targetScroll = 0, currentScroll = 0;

  const mobile = () => window.innerWidth <= 760;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const random = (lo, hi) => lo + Math.random() * (hi - lo);

  function makeMeadow() {
    meadow = [];
    grasses = [];
    sparkles = [];
    const phone = mobile();
    const count = Math.min(phone ? 920 : 1650, Math.floor(width * height / (phone ? 390 : 520)));

    for (let i = 0; i < count; i += 1) {
      // Depth is biased toward the viewer: the foreground is a dense carpet.
      const depth = Math.pow(Math.random(), 0.72);
      const spread = 0.12 + depth * 0.88;
      const x = 0.5 + random(-spread, spread);
      const groundY = 0.425 + Math.pow(depth, 1.12) * 0.50;
      const stemLength = height * (0.008 + depth * random(0.035, 0.105));
      const flowerSize = 0.65 + depth * random(2.3, phone ? 6.2 : 7.8);
      const pastel = depth > 0.58 && Math.random() < 0.28;
      const palette = ['#f1d4e5', '#d9eaf5', '#ded9f4', '#d7eeee', '#f5e7ef'];
      meadow.push({
        x, depth, groundY, stemLength, flowerSize,
        phase: random(0, Math.PI * 2),
        speed: random(0.55, 1.15),
        sway: random(1.2, 5.8) * (0.3 + depth),
        bloomAngle: random(-0.18, 0.18),
        color: pastel ? palette[Math.floor(Math.random() * palette.length)] : '#f6f6f4',
        center: depth > 0.72 && Math.random() < 0.15 ? '#f5e2b5' : '#fff'
      });
    }

    // Very small blooms near the horizon make the field feel endless.
    const distant = phone ? 320 : 620;
    for (let i = 0; i < distant; i += 1) {
      const depth = random(0.015, 0.24);
      meadow.push({
        x: random(-0.1, 1.1),
        depth,
        groundY: random(0.40, 0.59),
        stemLength: height * random(0.004, 0.018),
        flowerSize: random(0.45, 1.35),
        phase: random(0, Math.PI * 2),
        speed: random(0.45, 1.0),
        sway: random(0.25, 1.0),
        bloomAngle: random(-0.2, 0.2),
        color: '#f0f0ee',
        center: '#fff'
      });
    }

    const grassCount = phone ? 420 : 760;
    for (let i = 0; i < grassCount; i += 1) {
      const depth = random(0.42, 1);
      grasses.push({
        x: random(-0.06, 1.06),
        y: 0.58 + depth * 0.48,
        depth,
        length: height * random(0.018, 0.09) * depth,
        angle: random(-0.6, 0.6),
        phase: random(0, Math.PI * 2),
        speed: random(0.45, 1.0),
        color: Math.random() < 0.5 ? '#263b31' : '#304438'
      });
    }

    for (let i = 0; i < 34; i += 1) {
      sparkles.push({
        x: random(0.015, 0.985),
        y: random(0.12, 0.43),
        radius: random(0.35, 1.0),
        phase: random(0, Math.PI * 2)
      });
    }

    meadow.sort((a, b) => a.depth - b.depth);
    grasses.sort((a, b) => a.depth - b.depth);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, mobile() ? 1.15 : 1.4);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeMeadow();
    render();
  }

  function drawPetalFlower(x, y, size, color, center, angle, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i += 1) {
      ctx.save();
      ctx.rotate(i * Math.PI * 2 / 5);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.67, size * 0.32, size * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = center;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.35, size * 0.19), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLeaf(x, y, size, side, angle, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * size * 0.9, -size * 0.85, side * size * 1.75, -size * 0.22);
    ctx.quadraticCurveTo(side * size * 0.78, size * 0.36, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawPlant(plant, time, rise) {
    const depth = plant.depth;
    const baseX = plant.x * width;
    const baseY = plant.groundY * height - rise;
    const scale = 0.35 + depth * 0.95;
    const stem = plant.stemLength * (0.65 + depth * 0.55);
    const headBaseY = baseY - stem;
    const wind = Math.sin(time * plant.speed + plant.phase) * plant.sway * scale;
    const pushX = pointer.active
      ? clamp((baseX - pointer.x) / 90, -1, 1) * Math.max(0, 1 - Math.abs(baseY - pointer.y) / 145) * (mobile() ? 13 : 22)
      : 0;
    const bend = wind + pushX;
    const headX = baseX + bend;
    const headY = headBaseY + Math.abs(bend) * 0.08;
    const midX = baseX + bend * 0.38;
    const midY = baseY - stem * 0.52;
    const size = plant.flowerSize * (0.45 + depth * 0.82);
    const opacity = 0.18 + depth * 0.78;
    const flutter = Math.sin(time * 1.7 + plant.phase) * (0.025 + depth * 0.07);

    if (baseY < -20 || headY > height + 40) return;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.lineCap = 'round';
    ctx.strokeStyle = depth > 0.68 ? '#3b5943' : '#30473a';
    ctx.lineWidth = 0.45 + depth * 0.9;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(midX, midY, headX, headY + size * 0.2);
    ctx.stroke();

    const leafSize = size * (0.85 + depth * 0.85);
    const leafYs = [0.34, 0.58, 0.76];
    leafYs.forEach((t, index) => {
      const lx = baseX + bend * t * 0.45;
      const ly = baseY - stem * t;
      const side = index % 2 === 0 ? -1 : 1;
      const leafWave = Math.sin(time * plant.speed * 1.5 + plant.phase + index) * 0.12;
      drawLeaf(lx, ly, leafSize * (index === 2 ? 0.7 : 1), side, side * (0.6 + leafWave), depth > 0.55 ? '#304d39' : '#263e32', opacity * 0.92);
    });

    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(plant.bloomAngle + flutter + bend * 0.012);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = plant.color;
    for (let i = 0; i < 5; i += 1) {
      ctx.save();
      ctx.rotate(i * Math.PI * 2 / 5);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.69, size * 0.31, size * 0.69, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = plant.center;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.4, size * 0.18), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawGrass(grass, time, rise) {
    const baseX = grass.x * width;
    const baseY = grass.y * height - rise;
    const length = grass.length;
    const sway = Math.sin(time * grass.speed + grass.phase) * (3 + grass.depth * 9);
    ctx.save();
    ctx.globalAlpha = 0.18 + grass.depth * 0.44;
    ctx.strokeStyle = grass.color;
    ctx.lineWidth = 0.45 + grass.depth * 0.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(baseX + grass.angle * length * 0.35, baseY - length * 0.6, baseX + sway, baseY - length);
    ctx.stroke();
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    const time = frame / 60;
    const rise = currentScroll * height * 0.95;

    for (const sparkle of sparkles) {
      const pulse = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(time * 1.6 + sparkle.phase));
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(sparkle.x * width, sparkle.y * height - rise * 0.15, sparkle.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const grass of grasses) drawGrass(grass, time, rise);
    for (const plant of meadow) drawPlant(plant, time, rise);

    ctx.globalAlpha = 1;
    frame += 1;
  }

  function updateScroll() {
    const hero = document.querySelector('.hero');
    const heroHeight = hero ? hero.offsetHeight : height;
    targetScroll = clamp(window.scrollY / Math.max(1, heroHeight * 0.95), 0, 1);
    if (reducedMotion) {
      currentScroll = targetScroll;
      render();
    }
  }

  function animate(timestamp) {
    if (document.hidden || reducedMotion) {
      raf = 0;
      return;
    }
    if (timestamp - lastDraw >= 1000 / 30) {
      currentScroll += (targetScroll - currentScroll) * 0.065;
      if (Math.abs(targetScroll - currentScroll) < 0.0005) currentScroll = targetScroll;
      render();
      lastDraw = timestamp;
    }
    raf = requestAnimationFrame(animate);
  }

  function start() {
    if (!reducedMotion && !document.hidden && !raf) raf = requestAnimationFrame(animate);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function movePointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
    if (reducedMotion) render();
  }

  window.addEventListener('pointermove', movePointer, { passive: true });
  window.addEventListener('pointerdown', movePointer, { passive: true });
  window.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse') pointer.active = false;
  }, { passive: true });
  window.addEventListener('pointercancel', () => { pointer.active = false; }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });
  window.addEventListener('scroll', updateScroll, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());

  resize();
  updateScroll();
  start();

  // Anchor controls always stay usable; no hidden mobile-only navigation state.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (target) target.setAttribute('data-navigation-target', 'true');
    });
  });
})();