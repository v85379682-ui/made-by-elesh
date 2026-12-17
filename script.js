import { animate as animeAnimate, stagger } from "https://cdn.jsdelivr.net/npm/animejs@5.1.0/+esm";
import { animate as motionAnimate, scroll as motionScroll } from "https://cdn.jsdelivr.net/npm/motion@15.0.1/+esm";

/**
 * MADE BY ELESH
 * Anime.js owns flower sway.
 * Motion owns cursor repulsion and the scroll-driven hero transition.
 * No element is animated by both libraries.
 */
(() => {
  const field = document.getElementById("field");
  const hero = document.getElementById("top");
  const heroCenter = document.getElementById("heroCenter");
  const fieldStage = document.getElementById("fieldStage");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Mobile navigation
  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      mobileNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      mobileNav.setAttribute("aria-hidden", "true");
    };

    menuToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
      mobileNav.setAttribute("aria-hidden", String(!open));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (!mobileNav.classList.contains("is-open")) return;
      if (mobileNav.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  // Deterministic random layout: the field looks the same on every refresh.
  const flowerItems = [];

  if (field) {
    function mulberry32(seed) {
      let value = seed >>> 0;
      return function () {
        value += 0x6d2b79f5;
        let result = Math.imul(value ^ (value >>> 15), value | 1);
        result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
        return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
      };
    }

    const random = mulberry32(9152026);
    const range = (min, max) => min + random() * (max - min);
    const isSmall = window.matchMedia("(max-width: 700px)").matches;

    const layers = isSmall
      ? [
          { count: 54, bottom: [74, 84], size: [7, 10], scale: [0.34, 0.48], z: 10, opacity: [0.62, 0.76] },
          { count: 66, bottom: [64, 76], size: [9, 12], scale: [0.42, 0.58], z: 20, opacity: [0.68, 0.82] },
          { count: 78, bottom: [53, 66], size: [11, 15], scale: [0.54, 0.7], z: 30, opacity: [0.74, 0.88] },
          { count: 78, bottom: [41, 55], size: [14, 19], scale: [0.66, 0.82], z: 40, opacity: [0.8, 0.92] },
          { count: 72, bottom: [28, 43], size: [17, 23], scale: [0.78, 0.96], z: 50, opacity: [0.86, 0.96] },
          { count: 60, bottom: [14, 30], size: [21, 29], scale: [0.9, 1.08], z: 60, opacity: [0.92, 1] },
          { count: 48, bottom: [0, 17], size: [25, 36], scale: [1.02, 1.2], z: 70, opacity: [0.96, 1] }
        ]
      : [
          { count: 100, bottom: [75, 85], size: [7, 10], scale: [0.32, 0.46], z: 10, opacity: [0.58, 0.72] },
          { count: 112, bottom: [65, 77], size: [9, 12], scale: [0.42, 0.56], z: 20, opacity: [0.64, 0.78] },
          { count: 120, bottom: [54, 67], size: [11, 15], scale: [0.54, 0.7], z: 30, opacity: [0.72, 0.86] },
          { count: 112, bottom: [42, 56], size: [14, 19], scale: [0.66, 0.82], z: 40, opacity: [0.78, 0.9] },
          { count: 100, bottom: [29, 44], size: [17, 23], scale: [0.78, 0.96], z: 50, opacity: [0.84, 0.95] },
          { count: 84, bottom: [15, 31], size: [21, 29], scale: [0.9, 1.08], z: 60, opacity: [0.9, 0.98] },
          { count: 68, bottom: [0, 18], size: [25, 36], scale: [1.02, 1.2], z: 70, opacity: [0.95, 1] }
        ];

    const fragment = document.createDocumentFragment();

    layers.forEach((layer) => {
      for (let index = 0; index < layer.count; index += 1) {
        const x = range(-2, 102);
        const bottom = range(layer.bottom[0], layer.bottom[1]);
        const size = range(layer.size[0], layer.size[1]);
        const scale = range(layer.scale[0], layer.scale[1]);
        const lean = range(-5, 5);
        const opacity = range(layer.opacity[0], layer.opacity[1]);

        const flower = document.createElement("div");
        flower.className = "flower";
        flower.style.setProperty("--x", x.toFixed(2));
        flower.style.setProperty("--bottom", bottom.toFixed(2) + "%");
        flower.style.setProperty("--size", size.toFixed(1) + "px");
        flower.style.setProperty("--scale", scale.toFixed(3));
        flower.style.setProperty("--z", String(layer.z + index));
        flower.style.setProperty("--lean", lean.toFixed(2) + "deg");
        const palette = ["#ffffff", "#ffffff", "#ffffff", "#f7dce9", "#d9f3fa", "#e6ddff"];
        flower.style.setProperty("--petal-color", palette[Math.floor(random() * palette.length)]);
        flower.style.opacity = opacity.toFixed(3);

        flower.innerHTML =
          '<div class="flower-bend">' +
            '<div class="flower-sway">' +
              '<div class="stem">' +
                '<span class="leaf leaf-l"></span>' +
                '<span class="leaf leaf-r"></span>' +
              '</div>' +
              '<div class="bloom">' +
                '<span class="bloom-shape" aria-hidden="true">' +
                  '<i class="petal petal-1"></i>' +
                  '<i class="petal petal-2"></i>' +
                  '<i class="petal petal-3"></i>' +
                  '<i class="petal petal-4"></i>' +
                  '<i class="petal petal-5"></i>' +
                '</span>' +
                '<span class="bloom-center"></span>' +
              '</div>' +
            '</div>' +
          '</div>';

        fragment.appendChild(flower);
        flowerItems.push({
          el: flower,
          swayEl: flower.querySelector(".flower-sway"),
          bendEl: flower.querySelector(".flower-bend"),
          cx: 0,
          cy: 0,
          active: false,
          lastX: 0,
          lastY: 0,
          lastRotate: 0
        });
      }
    });

    field.appendChild(fragment);
  }

  // Anime.js: a slow, staggered breeze across the five-petal flowers.
  let swayAnimation = null;
  if (flowerItems.length && !prefersReduced.matches) {
    swayAnimation = animeAnimate(
      flowerItems.map((flower) => flower.swayEl),
      {
        rotate: [-2.5, 2.5],
        duration: 4200,
        ease: "inOutSine",
        alternate: true,
        loop: true,
        delay: stagger(13)
      }
    );
  }

  // Motion: scroll-linked field lift and title fade.
  if (!prefersReduced.matches && hero && fieldStage) {
    const fieldScrollAnimation = motionAnimate(
      fieldStage,
      {
        y: [0, -window.innerHeight * 0.58],
        scale: [1, 1.03],
        opacity: [1, 0.94]
      },
      { ease: "linear" }
    );

    motionScroll(fieldScrollAnimation, {
      target: hero,
      offset: ["start start", "end end"]
    });

    if (heroCenter) {
      const titleScrollAnimation = motionAnimate(
        heroCenter,
        { opacity: [1, 0.18] },
        { ease: "linear" }
      );

      motionScroll(titleScrollAnimation, {
        target: hero,
        offset: ["start start", "end end"]
      });
    }
  }

  // Measure the flowers for accurate cursor interaction.
  function measureFlowers() {
    flowerItems.forEach((flower) => {
      const rect = flower.el.getBoundingClientRect();
      flower.cx = rect.left + rect.width / 2;
      flower.cy = rect.top + rect.height * 0.72;
    });
  }

  let measureQueued = false;
  function scheduleMeasure() {
    if (measureQueued) return;
    measureQueued = true;
    requestAnimationFrame(() => {
      measureFlowers();
      measureQueued = false;
    });
  }

  // Motion: flowers gently move away from the pointer and spring back.
  let pointerX = -10000;
  let pointerY = -10000;
  let pointerActive = false;
  let pointerFrame = false;

  function resetFlower(flower) {
    if (!flower.active) return;
    motionAnimate(
      flower.bendEl,
      { x: 0, y: 0, rotate: 0 },
      { type: "spring", stiffness: 220, damping: 24 }
    );
    flower.active = false;
    flower.lastX = 0;
    flower.lastY = 0;
    flower.lastRotate = 0;
  }

  function applyPointerEffect() {
    pointerFrame = false;

    if (!pointerActive || prefersReduced.matches || !flowerItems.length) {
      flowerItems.forEach(resetFlower);
      return;
    }

    const radius = Math.max(115, Math.min(205, window.innerWidth * 0.15));

    flowerItems.forEach((flower) => {
      const dx = flower.cx - pointerX;
      const dy = flower.cy - pointerY;
      const distance = Math.hypot(dx, dy);

      if (distance >= radius) {
        resetFlower(flower);
        return;
      }

      const force = 1 - distance / radius;
      const eased = force * force;
      const nx = distance > 0.001 ? dx / distance : 1;
      const ny = distance > 0.001 ? dy / distance : -1;
      const push = eased * 25;
      const x = nx * push;
      const y = ny * push * 0.22;
      const rotate = nx * eased * 18;

      // Skip imperceptible updates to avoid restarting springs unnecessarily.
      if (
        Math.abs(x - flower.lastX) < 1.2 &&
        Math.abs(y - flower.lastY) < 1.2 &&
        Math.abs(rotate - flower.lastRotate) < 1
      ) return;

      motionAnimate(
        flower.bendEl,
        { x: x, y: y, rotate: rotate },
        { type: "spring", stiffness: 260, damping: 25 }
      );

      flower.active = true;
      flower.lastX = x;
      flower.lastY = y;
      flower.lastRotate = rotate;
    });
  }

  function schedulePointerEffect() {
    if (pointerFrame) return;
    pointerFrame = true;
    requestAnimationFrame(applyPointerEffect);
  }

  function onPointerMove(event) {
    pointerX = event.clientX;
    pointerY = event.clientY;
    pointerActive = true;
    schedulePointerEffect();
  }

  function onPointerLeave() {
    pointerActive = false;
    schedulePointerEffect();
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerMove, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave);
  window.addEventListener("blur", onPointerLeave);

  // Keep the field's pointer coordinates fresh after scrolling/resizing.
  window.addEventListener("scroll", () => {
    scheduleMeasure();
    if (pointerActive) schedulePointerEffect();
  }, { passive: true });

  window.addEventListener("resize", () => {
    scheduleMeasure();
    if (pointerActive) schedulePointerEffect();
  });

  window.addEventListener("load", measureFlowers, { once: true });
  requestAnimationFrame(() => {
    measureFlowers();
    requestAnimationFrame(measureFlowers);
  });

  // Pause the ambient animation in a hidden tab to save resources.
  document.addEventListener("visibilitychange", () => {
    if (!swayAnimation) return;
    if (document.hidden) swayAnimation.pause();
    else swayAnimation.play();
  });

  // Mini slider
  const slides = Array.from(document.querySelectorAll(".mini-slide"));
  const dots = Array.from(document.querySelectorAll(".slider-dot"));
  const prev = document.getElementById("sliderPrev");
  const next = document.getElementById("sliderNext");
  const counter = document.getElementById("sliderCounter");

  if (slides.length) {
    let currentIndex = 0;

    const renderSlide = (nextIndex) => {
      currentIndex = (nextIndex + slides.length) % slides.length;

      slides.forEach((slide, index) => {
        slide.classList.toggle("is-active", index === currentIndex);
      });

      dots.forEach((dot, index) => {
        const active = index === currentIndex;
        dot.classList.toggle("is-active", active);
        if (active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });

      if (counter) {
        counter.textContent =
          String(currentIndex + 1).padStart(2, "0") +
          " / " +
          String(slides.length).padStart(2, "0");
      }
    };

    if (prev) prev.addEventListener("click", () => renderSlide(currentIndex - 1));
    if (next) next.addEventListener("click", () => renderSlide(currentIndex + 1));
    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => renderSlide(index));
    });

    const viewport = document.querySelector(".mini-slider-viewport");
    if (viewport) {
      let startX = 0;
      let deltaX = 0;
      let touching = false;

      viewport.addEventListener("touchstart", (event) => {
        touching = true;
        startX = event.touches[0].clientX;
        deltaX = 0;
      }, { passive: true });

      viewport.addEventListener("touchmove", (event) => {
        if (touching) deltaX = event.touches[0].clientX - startX;
      }, { passive: true });

      viewport.addEventListener("touchend", () => {
        if (!touching) return;
        touching = false;
        if (Math.abs(deltaX) > 40) {
          renderSlide(currentIndex + (deltaX < 0 ? 1 : -1));
        }
        deltaX = 0;
      });
    }

    renderSlide(0);
  }

  // Smooth in-page navigation (respects reduced-motion preferences).
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const id = link.getAttribute("href");
    if (!id || id === "#") return;

    const target = document.querySelector(id);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({
      behavior: prefersReduced.matches ? "auto" : "smooth",
      block: "start"
    });
    history.pushState(null, "", id);
  });
})();
