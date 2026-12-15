/**
 * MADE BY ELESH
 * - Builds a flower field (stem + leaves + ✿ head)
 * - Flowers sway gently; on hover they "come alive" (CSS handles bloom/glow)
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

  // ---------------------------
  // Mobile menu
  // ---------------------------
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

    mobileNav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (!mobileNav.classList.contains('is-open')) return;
      if (mobileNav.contains(e.target) || menuToggle.contains(e.target)) return;
      closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  // ---------------------------
  // Flower field
  // ---------------------------
  if (field) {
    const PALETTES = [
      { petal: '#f28ab2', center: '#ffd86a', glow: 'rgba(255, 140, 185, 0.85)' },
      { petal: '#ffd36f', center: '#8a4a22', glow: 'rgba(255, 215, 110, 0.85)' },
      { petal: '#ffb06a', center: '#7a3d1e', glow: 'rgba(255, 175, 110, 0.85)' },
      { petal: '#e2a6f2', center: '#ffe28a', glow: 'rgba(220, 160, 255, 0.85)' },
      { petal: '#ff8fa3', center: '#ffd36a', glow: 'rgba(255, 140, 165, 0.9)' },
      { petal: '#f6ecd2', center: '#f2b84b', glow: 'rgba(255, 245, 210, 0.8)' },
      { petal: '#ff9bc0', center: '#ffe08a', glow: 'rgba(255, 155, 195, 0.9)' },
      { petal: '#f3a66a', center: '#6f3a18', glow: 'rgba(255, 175, 120, 0.85)' },
      { petal: '#cfa0f0', center: '#ffe68f', glow: 'rgba(205, 160, 245, 0.85)' }
    ];

    // Deterministic pseudo-random so the meadow is stable on reload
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
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];
    const range = (min, max) => min + rand() * (max - min);

    const isSmall = window.matchMedia('(max-width: 700px)').matches;

    // Layers from back (far/small) to front (near/big)
    const LAYERS = isSmall
      ? [
          { count: 10, bottom: [46, 56], size: [18, 26], scale: [0.55, 0.7],  z: 10, opacity: 0.75 },
          { count: 11, bottom: [34, 46], size: [24, 34], scale: [0.7, 0.88],  z: 20, opacity: 0.85 },
          { count: 10, bottom: [20, 34], size: [32, 44], scale: [0.88, 1.05], z: 30, opacity: 0.95 },
          { count: 9,  bottom: [6, 20],  size: [42, 58], scale: [1.02, 1.22], z: 40, opacity: 1 }
        ]
      : [
          { count: 14, bottom: [52, 62], size: [18, 26], scale: [0.5, 0.68],  z: 10, opacity: 0.72 },
          { count: 16, bottom: [40, 52], size: [24, 34], scale: [0.66, 0.84], z: 20, opacity: 0.82 },
          { count: 15, bottom: [28, 42], size: [32, 44], scale: [0.82, 1.0],  z: 30, opacity: 0.92 },
          { count: 14, bottom: [14, 30], size: [42, 58], scale: [0.98, 1.18], z: 40, opacity: 1 },
          { count: 12, bottom: [2, 16],  size: [54, 74], scale: [1.12, 1.35], z: 50, opacity: 1 }
        ];

    const frag = document.createDocumentFragment();

    LAYERS.forEach((layer) => {
      for (let i = 0; i < layer.count; i++) {
        const palette = pick(PALETTES);
        const x = range(2, 98);
        const bottom = range(layer.bottom[0], layer.bottom[1]);
        const size = range(layer.size[0], layer.size[1]);
        const scale = range(layer.scale[0], layer.scale[1]);
        const lean = range(-8, 8);
        const dur = range(3.4, 6.2);
        const delay = -range(0, 6);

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
        flower.style.setProperty('--petal', palette.petal);
        flower.style.setProperty('--center', palette.center);
        flower.style.setProperty('--glow', palette.glow);
        flower.style.opacity = String(layer.opacity);

        flower.innerHTML = `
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
        `;

        frag.appendChild(flower);
      }
    });

    field.appendChild(frag);
  }

  // ---------------------------
  // Scroll effect: lift the field up toward the top and soften the hero text
  // ---------------------------
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function clamp01(n) {
    return Math.min(1, Math.max(0, n));
  }

  function updateScroll() {
    if (!hero) return;

    const rect = hero.getBoundingClientRect();
    const scrollable = Math.max(1, hero.offsetHeight - window.innerHeight);
    const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
    const p = clamp01(scrolled / scrollable);
    const eased = p * p * (3 - 2 * p); // smoothstep

    if (fieldStage) {
      // Lift the whole flower field toward the top of the screen as user scrolls
      const lift = eased * window.innerHeight * 0.62;
      const scale = 1 + eased * 0.04;
      fieldStage.style.transform = `translate3d(0, ${-lift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      fieldStage.style.opacity = (1 - eased * 0.08).toFixed(3);
    }

    if (heroCenter) {
      // Keep text readable, then gently fade/shift it as the field rises
      const fade = clamp01(1 - eased * 0.75);
      const shift = eased * -60;
      heroCenter.style.opacity = fade.toFixed(3);
      heroCenter.style.transform = `translateX(-50%) translateY(${shift.toFixed(1)}px)`;
    }
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateScroll();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateScroll();

  // ---------------------------
  // Mini slider (Works)
  // ---------------------------
  const slides = Array.from(document.querySelectorAll('.mini-slide'));
  const dots = Array.from(document.querySelectorAll('.slider-dot'));
  const prev = document.getElementById('sliderPrev');
  const next = document.getElementById('sliderNext');
  const counter = document.getElementById('sliderCounter');

  if (slides.length > 0) {
    let index = 0;

    const render = (nextIndex) => {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === index);
      });
      dots.forEach((dot, i) => {
        const active = i === index;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (counter) {
        const current = String(index + 1).padStart(2, '0');
        const total = String(slides.length).padStart(2, '0');
        counter.textContent = `${current} / ${total}`;
      }
    };

    if (prev) prev.addEventListener('click', () => render(index - 1));
    if (next) next.addEventListener('click', () => render(index + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => render(i)));

    // Basic swipe support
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
        if (Math.abs(deltaX) > 40) {
          render(index + (deltaX < 0 ? 1 : -1));
        }
        deltaX = 0;
      });
    }

    render(0);
  }

  // ---------------------------
  // Smooth anchor fallback (CSS handles most cases)
  // ---------------------------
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
