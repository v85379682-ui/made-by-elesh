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
      const groundY = 0.405 + Math.pow(depth, 1.10) * 0.52;
      const stemLength = height * (0.012 + depth * random(0.055, 0.135));
      const flowerSize = 1.0 + depth * random(2.8, phone ? 7.5 : 9.5);
      const pastel = depth > 0.58 && Math.random() < 0.28;
      const palette = ['#f1d4e5', '#d9eaf5', '#ded9f4', '#d7eeee', '#f5e7ef'];
      meadow.push({
        x, depth, groundY, stemLength, flowerSize,
        phase: random(0, Math.PI * 2),
        speed: random(0.55, 1.15),
        sway: random(10, 27) * (0.35 + depth),
        lean: random(-0.58, 0.58),
        curve: random(-0.48, 0.48),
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
        sway: random(0.7, 2.2),
        lean: random(-0.35, 0.35),
        curve: random(-0.22, 0.22),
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

  function drawLeaf(x, y, size, side, angle, color, alpha, flutter) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;

    const length = size * (2.1 + Math.abs(flutter) * 0.3);
    const widthLeaf = size * 0.58;
    const gradient = ctx.createLinearGradient(0, 0, side * length, -size * 0.12);
    gradient.addColorStop(0, '#14281e');
    gradient.addColorStop(0.48, color);
    gradient.addColorStop(1, '#647b50');

    // Long, pointed leaf with a soft uneven silhouette.
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(side * widthLeaf * 0.18, -size * 0.65, side * length * 0.62, -size * 0.76 + flutter, side * length, -size * 0.08);
    ctx.bezierCurveTo(side * length * 0.72, size * 0.42, side * widthLeaf * 0.52, size * 0.33, 0, 0);
    ctx.closePath();
    ctx.fill();

    // A subtle vein makes each leaf read as a leaf rather than a flat shape.
    ctx.strokeStyle = 'rgba(174,194,148,.38)';
    ctx.lineWidth = Math.max(0.35, size * 0.045);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * length * 0.48, -size * 0.18 + flutter * 0.35, side * length * 0.91, -size * 0.09);
    ctx.stroke();
    ctx.restore();
  }

  function cubicPoint(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return {
      x: u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x,
      y: u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y
    };
  }

  function drawPlant(plant, time, rise) {
    const depth = plant.depth;
    const baseX = plant.x * width;
    const baseY = plant.groundY * height - rise;
    const scale = 0.35 + depth * 0.95;
    const stem = plant.stemLength * (0.65 + depth * 0.55);

    // Shared soft wind plus individual gusts. The whole plant bends, not just its head.
    const breeze = Math.sin(time * 0.72 + plant.phase * 0.18);
    const gust = Math.sin(time * 1.85 + plant.phase * 1.3);
    const wind = (breeze * 0.72 + gust * 0.28) * plant.sway * scale;

    const pointerForce = pointer.active
      ? clamp((baseX - pointer.x) / 105, -1, 1)
        * Math.max(0, 1 - Math.abs(baseY - pointer.y) / 175)
        * (mobile() ? 17 : 30)
      : 0;

    const naturalLean = plant.lean * stem * 0.78;
    const bend = naturalLean + wind + pointerForce;
    const midCurve = plant.curve * stem + Math.sin(time * 0.9 + plant.phase) * stem * 0.10;
    const headX = baseX + bend;
    const headY = baseY - stem + Math.abs(bend) * 0.025;
    const size = plant.flowerSize * (0.45 + depth * 0.82);
    const opacity = 0.2 + depth * 0.76;
    const flutter = Math.sin(time * 2.15 + plant.phase) * (0.06 + depth * 0.11);

    if (baseY < -20 || headY > height + 40) return;

    // Two control points in opposing directions create a living S-shaped stem.
    const p0 = { x: baseX, y: baseY };
    const p1 = {
      x: baseX + naturalLean * 0.12 + midCurve + wind * 0.34,
      y: baseY - stem * 0.26
    };
    const p2 = {
      x: headX - naturalLean * 0.18 - midCurve * 0.82 - wind * 0.18,
      y: headY + stem * 0.24
    };
    const p3 = { x: headX, y: headY + size * 0.16 };

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.lineCap = 'round';

    const stemGradient = ctx.createLinearGradient(baseX, baseY, headX, headY);
    stemGradient.addColorStop(0, '#14271d');
    stemGradient.addColorStop(0.52, depth > 0.65 ? '#49634a' : '#344b3b');
    stemGradient.addColorStop(1, '#7b8c5e');
    ctx.strokeStyle = stemGradient;
    ctx.lineWidth = 0.55 + depth * 0.8;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    ctx.stroke();

    // Faint light edge gives the stem a little natural depth.
    ctx.strokeStyle = 'rgba(173,193,147,.18)';
    ctx.lineWidth = Math.max(0.3, depth * 0.55);
    ctx.beginPath();
    ctx.moveTo(p0.x - 0.5, p0.y);
    ctx.bezierCurveTo(p1.x - 0.5, p1.y, p2.x - 0.5, p2.y, p3.x - 0.5, p3.y);
    ctx.stroke();

    // Leaves attach to the actual stem curve and flutter separately.
    [0.31, 0.53, 0.74].forEach((t, index) => {
      const point = cubicPoint(p0, p1, p2, p3, t);
      const tx = 3*(1-t)*(1-t)*(p1.x-p0.x) + 6*(1-t)*t*(p2.x-p1.x) + 3*t*t*(p3.x-p2.x);
      const ty = 3*(1-t)*(1-t)*(p1.y-p0.y) + 6*(1-t)*t*(p2.y-p1.y) + 3*t*t*(p3.y-p2.y);
      const tangent = Math.atan2(ty, tx);
      const side = index % 2 === 0 ? -1 : 1;
      const leafFlutter = Math.sin(time * 2.2 + plant.phase + index * 1.9) * 0.22;
      const leafSize = size * (1.08 + depth * 1.45) * (index === 2 ? 0.78 : 1);
      drawLeaf(
        point.x, point.y, leafSize, side,
        tangent + side * (0.82 + leafFlutter),
        depth > 0.55 ? '#3d5a3d' : '#2c4937',
        opacity * 0.96, leafFlutter
      );
    });

    // Five soft, individually varied petals; the bloom tilts with its own stem.
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(plant.bloomAngle + flutter + Math.atan2(bend, stem) * 0.52);
    for (let petal = 0; petal < 5; petal += 1) {
      const petalLength = size * (0.9 + 0.08 * Math.sin(plant.phase + petal * 2.1));
      const petalWidth = size * (0.27 + 0.035 * Math.cos(plant.phase + petal));
      ctx.save();
      ctx.rotate(petal * Math.PI * 2 / 5 + 0.025 * Math.sin(time * 1.4 + plant.phase + petal));
      const petalGradient = ctx.createLinearGradient(0, 0, 0, -petalLength);
      petalGradient.addColorStop(0, plant.color);
      petalGradient.addColorStop(0.7, '#ffffff');
      petalGradient.addColorStop(1, plant.color === '#f6f6f4' ? '#dededc' : plant.color);
      ctx.fillStyle = petalGradient;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-petalWidth, -petalLength * 0.34, -petalWidth * 0.9, -petalLength * 0.86, 0, -petalLength);
      ctx.bezierCurveTo(petalWidth * 0.95, -petalLength * 0.84, petalWidth, -petalLength * 0.32, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = plant.center;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.45, size * 0.19), 0, Math.PI * 2);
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