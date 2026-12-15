/**
 * MADE BY ELESH
 * - Hundreds of white flowers (stem + leaves + white ✿ head) receding into the distance
 * - Ambient sway + mouse repulsion (flowers lean away from the cursor)
 * - Scroll: hero content fades slightly and field drifts up to the top
 * - Mini slider on "Мои работы"
 * - Mobile menu toggle
 */
(() => {
  const field = document.getElementById('field');
  const hero = document.getElementById('top');
  const heroCenter = document.getElementById('heroCenter');
  const fieldStage = document.getElementById('fieldStage');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      mobileNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.setAttribute('aria-hidden', 'true');
    };
    menuToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      mobileNav.setAttribute('aria-hidden', String(!open));
    });
    mobileNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('click', (e) => {
      if (!mobileNav.classList.contains('is-open')) return;
      if (mobileNav.contains(e.target) || menuToggle.contains(e.target)) return;
      closeMenu();
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 760) closeMenu(); });
  }

  const flowerItems = [];
  if (field) {
    function mulberry32(seed) {
      let t = seed >>> 0;
      return function () {
        t += 0x6d2b79f5;
        let r = Math.imul(t ^ (t >>> 15), t | 1);
        r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
        return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
      };
    }
    const rand = mulberry32(9152026);
    const range = (min, max) => min + rand() * (max - min);
    const isSmall = window.matchMedia('(max-width: 700px)').matches;
    const LAYERS = isSmall
      ? [
          { count: 26, bottom: [68, 78], size: [10, 15], scale: [0.42, 0.56], z: 10, opacity: [0.35, 0.55] },
          { count: 28, bottom: [58, 69], size: [13, 18], scale: [0.54, 0.68], z: 20, opacity: [0.45, 0.65] },
          { count: 26, bottom: [47, 59], size: [16, 22], scale: [0.66, 0.82], z: 30, opacity: [0.58, 0.78] },
          { count: 24, bottom: [35, 48], size: [20, 28], scale: [0.78, 0.94], z: 40, opacity: [0.70, 0.88] },
          { count: 22, bottom: [22, 36], size: [26, 36], scale: [0.92, 1.08], z: 50, opacity: [0.82, 0.95] },
          { count: 18, bottom: [8, 23], size: [34, 48], scale: [1.05, 1.25], z: 60, opacity: [0.92, 1.0] },
          { count: 14, bottom: [-2, 10], size: [44, 62], scale: [1.18, 1.4], z: 70, opacity: [0.96, 1.0] }
        ]
      : [
          { count: 44, bottom: [72, 82], size: [10, 15], scale: [0.38, 0.52], z: 10, opacity: [0.30, 0.50] },
          { count: 42, bottom: [62, 73], size: [13, 18], scale: [0.50, 0.64], z: 20, opacity: [0.40, 0.60] },
          { count: 40, bottom: [52, 63], size: [16, 22], scale: [0.62, 0.78], z: 30, opacity: [0.52, 0.72] },
          { count: 36, bottom: [42, 53], size: [20, 28], scale: [0.74, 0.90], z: 40, opacity: [0.64, 0.84] },
          { count: 32, bottom: [31, 43], size: [26, 36], scale: [0.88, 1.04], z: 50, opacity: [0.76, 0.92] },
          { count: 28, bottom: [20, 32], size: [34, 46], scale: [1.0, 1.18], z: 60, opacity: [0.86, 0.98] },
          { count: 24, bottom: [9, 21], size: [44, 60], scale: [1.12, 1.32], z: 70, opacity: [0.94, 1.0] },
          { count: 18, bottom: [-2, 10], size: [56, 76], scale: [1.26, 1.5], z: 80, opacity: [0.98, 1.0] }
        ];

    const frag = document.createDocumentFragment();
    LAYERS.forEach((layer) => {
      for (let i = 0; i < layer.count; i++) {
        const x = range(-2, 102);
        const bottom = range(layer.bottom[0], layer.bottom[1]);
        const size = range(layer.size[0], layer.size[1]);
        const scale = range(layer.scale[0], layer.scale[1]);
        const lean = range(-6, 6);
        const dur = range(3.2, 6.4);
        const delay = -range(0, 6);
        const opacity = range(layer.opacity[0], layer.opacity[1]);
        const flower = document.createElement('div');
        flower.className = 'flower';
        flower.style.setProperty('--x', x.toFixed(2));
        flower.style.setProperty('--bottom', bottom.toFixed(2) + '%');
        flower.style.setProperty('--size', size.toFixed(1) + 'px');
        flower.style.setProperty('--scale', scale.toFixed(3));
        flower.style.setProperty('--z', String(layer.z + i));
        flower.style.setProperty('--lean', lean.toFixed(2) + 'deg');
        flower.style.setProperty('--dur', dur.toFixed(2) + 's');
        flower.style.setProperty('--delay', delay.toFixed(2) + 's');
        flower.style.opacity = opacity.toFixed(3);
        flower.innerHTML = \`
          <div class="flower-bend">
            <div class="flower-sway">
              <div class="stem">
                <span class="leaf leaf-l"></span>
                <span class="leaf leaf-r"></span>
              </div>
              <div class="bloom">
                <span class="bloom-shape" aria-hidden="true"></span>
                <span class="bloom-center"></span>
              </div>
            </div>
          </div>
        \`;
        frag.appendChild(flower);
        flowerItems.push({
          el: flower,
          bendEl: flower.querySelector('.flower-bend'),
          cx: 0,
          cy: 0,
          active: false
        });
      }
    });
    field.appendChild(frag);
  }

  function measureFlowers() {
    if (!flowerItems.length) return;
    for (const f of flowerItems) {
      const r = f.el.getBoundingClientRect();
      f.cx = r.left + r.width / 2;
      f.cy = r.top + r.height * 0.75;
    }
  }
  let measureScheduled = false;
  function scheduleMeasure() {
    if (measureScheduled) return;
    measureScheduled = true;
    requestAnimationFrame(() => {
      measureFlowers();
      measureScheduled = false;
    });
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pointerX = -9999;
  let pointerY = -9999;
  let pointerActive = false;
  let rafMouse = false;

  function resetFlowers() {
    for (const f of flowerItems) {
      if (f.active) {
        f.bendEl.style.transform = '';
        f.bendEl.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
        f.active = false;
      }
    }
  }
  function applyMouseEffect() {
    rafMouse = false;
    if (!pointerActive || prefersReduced.matches || !flowerItems.length) {
      resetFlowers();
      return;
    }
    const radius = Math.max(120, Math.min(220, window.innerWidth * 0.16));
    for (const f of flowerItems) {
      const dx = f.cx - pointerX;
      const dy = f.cy - pointerY;
      const dist = Math.hypot(dx, dy);
      if (dist < radius) {
        const force = 1 - dist / radius;
        const eased = force * force;
        const nx = dist > 0.001 ? dx / dist : (f.cx % 2 === 0 ? 1 : -1);
        const ny = dist > 0.001 ? dy / dist : -1;
        const push = eased * 26;
        const tx = nx * push;
        const ty = ny * push * 0.25;
        const rot = nx * eased * 22;
        f.bendEl.style.transform = \`translate(\${tx.toFixed(2)}px, \${ty.toFixed(2)}px) rotate(\${rot.toFixed(2)}deg)\`;
        f.bendEl.style.transition = 'transform 0.12s ease-out';
        f.active = true;
      } else if (f.active) {
        f.bendEl.style.transform = '';
        f.bendEl.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
        f.active = false;
      }
    }
  }
  function scheduleMouseEffect() {
    if (rafMouse) return;
    rafMouse = true;
    requestAnimationFrame(applyMouseEffect);
  }
  function onPointerMove(e) {
    pointerX = e.clientX;
    pointerY = e.clientY;
    pointerActive = true;
    scheduleMouseEffect();
  }
  function onPointerLeave() {
    pointerActive = false;
    scheduleMouseEffect();
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('blur', onPointerLeave);

  function clamp01(n) {
    return Math.min(1, Math.max(0, n));
  }
  function updateScroll() {
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const scrollable = Math.max(1, hero.offsetHeight - window.innerHeight);
    const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
    const p = clamp01(scrolled / scrollable);
    const eased = p * p * (3 - 2 * p);
    if (fieldStage) {
      const lift = eased * window.innerHeight * 0.58;
      const scale = 1 + eased * 0.03;
      fieldStage.style.transform = \`translate3d(0, \${-lift.toFixed(1)}px, 0) scale(\${scale.toFixed(4)})\`;
      fieldStage.style.opacity = (1 - eased * 0.06).toFixed(3);
    }
    if (heroCenter) {
      const fade = clamp01(1 - eased * 0.75);
      const shift = eased * -60;
      heroCenter.style.opacity = fade.toFixed(3);
      heroCenter.style.transform = \`translateX(-50%) translateY(\${shift.toFixed(1)}px)\`;
    }
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateScroll();
      measureFlowers();
      if (pointerActive) scheduleMouseEffect();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    onScroll();
    scheduleMeasure();
  });
  updateScroll();
  requestAnimationFrame(() => {
    measureFlowers();
    requestAnimationFrame(measureFlowers);
  });
  window.addEventListener('load', measureFlowers, { once: true });

  const slides = Array.from(document.querySelectorAll('.mini-slide'));
  const dots = Array.from(document.querySelectorAll('.slider-dot'));
  const prev = document.getElementById('sliderPrev');
  const next = document.getElementById('sliderNext');
  const counter = document.getElementById('sliderCounter');
  if (slides.length > 0) {
    let index = 0;
    const render = (nextIndex) => {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
      dots.forEach((dot, i) => {
        const active = i === index;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (counter) {
        const current = String(index + 1).padStart(2, '0');
        const total = String(slides.length).padStart(2, '0');
        counter.textContent = \`\${current} / \${total}\`;
      }
    };
    if (prev) prev.addEventListener('click', () => render(index - 1));
    if (next) next.addEventListener('click', () => render(index + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => render(i)));
    const viewport = document.querySelector('.mini-slider-viewport');
    if (viewport) {
      let startX = 0;
      let deltaX = 0;
      let touching = false;
      viewport.addEventListener('touchstart', (e) => {
        touching = true;
        startX = e.touches[0].clientX;
        deltaX = 0;
      }, { passive: true });
      viewport.addEventListener('touchmove', (e) => {
        if (!touching) return;
        deltaX = e.touches[0].clientX - startX;
      }, { passive: true });
      viewport.addEventListener('touchend', () => {
        if (!touching) return;
        touching = false;
        if (Math.abs(deltaX) > 40) render(index + (deltaX < 0 ? 1 : -1));
        deltaX = 0;
      });
    }
    render(0);
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({
      behavior: prefersReduced.matches ? 'auto' : 'smooth',
      block: 'start'
    });
    history.pushState(null, '', id);
  });
})();