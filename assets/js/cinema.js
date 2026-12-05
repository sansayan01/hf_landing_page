/* Humanity Foundation — cinematic scroll reel */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const smooth = (value) => {
    const x = clamp(value, 0, 1);
    return x * x * (3 - 2 * x);
  };

  const header = document.querySelector("[data-header]");
  const heroScroll = document.querySelector("[data-hero-scroll]");
  const hero = document.querySelector("[data-cinema-hero]");
  const video = document.querySelector("[data-hero-video]");
  const wash = hero ? hero.querySelector(".cinema-hero__wash") : null;
  const beats = hero ? [...hero.querySelectorAll("[data-beat]")] : [];
  const cta = hero ? hero.querySelector("[data-hero-cta]") : null;
  const cue = hero ? hero.querySelector(".cinema-hero__scroll-cue") : null;
  const plate = hero ? hero.querySelector("[data-hero-plate]") : null;
  const count = hero ? hero.querySelector("[data-hero-count]") : null;
  const portrait = window.matchMedia("(max-width: 900px)");
  const wide = window.matchMedia("(min-width: 600px)");

  const PLATES = [
    "Plate I · A mother's tear",
    "Plate II · The weight",
    "Plate III · The dream",
    "Plate IV · The horizon",
    "Plate V · One rupee, one hand"
  ];

  const DESKTOP_VIDEO = "assets/video/hero-story-desktop.mp4";
  const MOBILE_VIDEO = "assets/video/hero-story-9x16.mp4";
  const POSTER_DESKTOP = "assets/video/hero-poster.webp";
  const POSTER_MOBILE = "assets/video/hero-poster-mobile.webp";
  const FRAME = 1 / 24;
  const SLOT_COUNT = beats.length + (cta ? 1 : 0);

  let heroFrame = null;
  let videoPump = 0;
  let videoReady = false;
  let seeking = false;
  let targetTime = 0;
  let renderTime = 0;
  let currentPanel = -1;
  let currentPlate = -1;
  let sunValue = -1;

  /* ---------- Hero: scroll scrubs the film and the chapter copy ---------- */

  const setSource = () => {
    if (!video || reduceMotion) return;
    const scene = video.closest(".cinema-hero__scene");
    const box = scene ? scene.getBoundingClientRect() : null;
    // Phones get the native 9:16 film; tablets and desktop keep the 16:9 frame.
    const usePortrait = !wide.matches && (box ? box.height > box.width * 1.1 : portrait.matches);
    const next = usePortrait ? MOBILE_VIDEO : DESKTOP_VIDEO;
    const poster = usePortrait ? POSTER_MOBILE : POSTER_DESKTOP;
    // Mark the hero so the phone layout can show the complete 9:16 frame
    // (contain) instead of cropping it to fill a wider viewport (cover).
    video.classList.toggle("is-portrait", usePortrait);
    if (hero) hero.classList.toggle("is-portrait", usePortrait);
    if (wash) wash.style.backgroundImage = `url("${poster}")`;
    if (video.getAttribute("src") !== next) {
      video.poster = poster;
      video.src = next;
      video.load();
      videoReady = false;
      seeking = false;
      renderTime = 0;
      targetTime = 0;
    }
  };

  const beatValue = (index, progress) => {
    if (!SLOT_COUNT) return 0;
    const slot = 1 / SLOT_COUNT;
    const fade = 0.03;
    const start = index * slot;
    const end = start + slot;
    const fadeIn = index === 0 ? 1 : smooth((progress - (start - fade)) / (fade * 2));
    const fadeOut = index === SLOT_COUNT - 1 ? 1 : 1 - smooth((progress - (end - fade)) / (fade * 2));
    return clamp(Math.min(fadeIn, fadeOut), 0, 1);
  };

  const setScrub = (element, value) => {
    if (!element) return;
    element.style.setProperty("--p", value.toFixed(3));
    const on = value > 0.55;
    element.classList.toggle("is-active", on);
    if (element.inert !== undefined) element.inert = !on;
    if (on) element.removeAttribute("aria-hidden");
    else element.setAttribute("aria-hidden", "true");
  };

  const setChapter = (index) => {
    if (index === currentPlate) return;
    currentPlate = index;
    if (plate) plate.textContent = PLATES[index] || PLATES[0];
    if (count) count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(PLATES.length).padStart(2, "0")}`;
  };

  const chromePad = () => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue("--chrome-pad");
    return parseFloat(raw) || 114;
  };

  const startVideoPump = () => {
    if (!videoPump && !reduceMotion) videoPump = requestAnimationFrame(pumpVideo);
  };

  const pumpVideo = () => {
    videoPump = 0;
    if (!video || !videoReady) return;

    const diff = targetTime - renderTime;
    if (Math.abs(diff) > 0.0015) {
      renderTime += diff * 0.32;
      if (Math.abs(targetTime - renderTime) < 0.012) renderTime = targetTime;
    } else {
      renderTime = targetTime;
    }

    if (!seeking) {
      const frame = Math.round(renderTime / FRAME) * FRAME;
      if (Math.abs(frame - video.currentTime) > FRAME * 0.55) {
        seeking = true;
        try {
          video.currentTime = frame;
        } catch (error) {
          seeking = false;
        }
      }
    }

    if (!seeking && Math.abs(targetTime - renderTime) > 0.0015) startVideoPump();
  };

  const renderHero = () => {
    heroFrame = null;
    if (!heroScroll || !hero) return;

    const bounds = heroScroll.getBoundingClientRect();
    const scrollable = Math.max(1, heroScroll.offsetHeight - window.innerHeight);
    const progress = clamp(-bounds.top / scrollable, 0, 1);

    if (header) {
      const edge = chromePad() + 2;
      const reelBounds = reelScroll ? reelScroll.getBoundingClientRect() : null;
      const overReel = Boolean(reelBounds && reelBounds.top < edge && reelBounds.bottom > edge);
      const overHero = bounds.bottom > edge;
      header.classList.toggle("is-cinematic", overHero || overReel);
      header.classList.toggle("is-reel", overReel && !overHero);
      header.classList.toggle("is-glare", overHero && progress > 0.9);
    }
    if (reduceMotion) return;

    hero.style.setProperty("--hero-progress", progress.toFixed(4));

    const sun = smooth((progress - 0.86) / 0.14);
    if (Math.abs(sun - sunValue) > 0.004) {
      hero.style.setProperty("--sun", sun.toFixed(3));
      sunValue = sun;
    }

    let dominant = 0;
    let strongest = -1;
    beats.forEach((beat, index) => {
      const value = beatValue(index, progress);
      setScrub(beat, value);
      if (value > strongest) { strongest = value; dominant = index; }
    });
    if (cta) {
      const value = beatValue(beats.length, progress);
      setScrub(cta, value);
      if (value > strongest) { strongest = value; dominant = beats.length; }
    }
    setChapter(dominant);

    if (cue) cue.style.opacity = String(clamp(1 - progress * 9, 0, 1));

    if (video && videoReady) {
      const duration = video.duration || 7.458;
      targetTime = clamp(progress * (duration - 0.02), 0, duration - 0.02);
      startVideoPump();
    }
  };

  const queueHero = () => {
    if (!heroFrame) heroFrame = requestAnimationFrame(renderHero);
  };

  if (video && !reduceMotion) {
    setSource();
    video.addEventListener("loadedmetadata", () => {
      videoReady = true;
      seeking = false;
      renderTime = 0;
      targetTime = 0;
      hero.classList.remove("no-video");
      queueHero();
    });
    video.addEventListener("seeked", () => {
      seeking = false;
      startVideoPump();
    });
    video.addEventListener("error", () => {
      videoReady = false;
      if (hero) hero.classList.add("no-video");
    });
    portrait.addEventListener("change", () => {
      setSource();
      queueHero();
    });
    wide.addEventListener("change", () => {
      setSource();
      queueHero();
    });
  } else if (hero) {
    hero.classList.add("no-video");
  }

  /* ---------- Horizontal reel ---------- */

  const reelScroll = document.querySelector("[data-reel-scroll]");
  const reelTrack = document.querySelector("[data-reel-track]");
  const panels = reelTrack ? [...reelTrack.querySelectorAll("[data-panel]")] : [];
  const dots = reelScroll ? [...reelScroll.querySelectorAll("[data-reel-dot]")] : [];
  const counter = reelScroll ? reelScroll.querySelector("[data-reel-counter]") : null;
  const progressBar = reelScroll ? reelScroll.querySelector("[data-reel-progress]") : null;
  let reelFrame = null;
  let reelScrollFrame = null;
  let reelObserver = null;

  const setPanel = (index) => {
    if (index === currentPanel) return;
    currentPanel = index;
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (counter) {
      counter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(panels.length).padStart(2, "0")}`;
    }
  };

  const updateReelUI = () => {
    if (!portrait.matches || !reelTrack) return;
    const maxScroll = reelTrack.scrollWidth - reelTrack.clientWidth;
    if (progressBar) {
      const p = maxScroll > 0 ? clamp(reelTrack.scrollLeft / maxScroll, 0, 1) : 0;
      progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    if (!panels.length) return;
    const anchor = reelTrack.scrollLeft + reelTrack.clientWidth / 2;
    let active = 0;
    let best = Infinity;
    panels.forEach((panel, i) => {
      const center = panel.offsetLeft - panels[0].offsetLeft + panel.offsetWidth / 2;
      const distance = Math.abs(center - anchor);
      if (distance < best) {
        best = distance;
        active = i;
      }
    });
    setPanel(active);
  };

  const queueReelUI = () => {
    if (reelScrollFrame) return;
    reelScrollFrame = requestAnimationFrame(() => {
      reelScrollFrame = null;
      updateReelUI();
    });
  };

  const renderReel = () => {
    reelFrame = null;
    if (!reelScroll || !reelTrack || !panels.length) return;

    if (portrait.matches) {
      reelTrack.style.transform = "";
      return;
    }

    const bounds = reelScroll.getBoundingClientRect();
    const scrollable = Math.max(1, reelScroll.offsetHeight - window.innerHeight);
    const progress = clamp(-bounds.top / scrollable, 0, 1);
    const travel = (panels.length - 1) * window.innerWidth;

    reelTrack.style.transform = `translate3d(${(-progress * travel).toFixed(1)}px, 0, 0)`;
    setPanel(clamp(Math.round(progress * (panels.length - 1)), 0, panels.length - 1));
    if (progressBar) progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
  };

  const queueReel = () => {
    if (!reelFrame) reelFrame = requestAnimationFrame(renderReel);
  };

  const setupReelReveal = () => {
    if (!reelScroll) return;
    if (portrait.matches && !reduceMotion) {
      reelScroll.classList.add("reel-mobile-ready");
      if (!reelObserver && "IntersectionObserver" in window) {
        reelObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) entry.target.classList.add("is-inview");
          });
        }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      }
      if (reelObserver) panels.forEach((panel) => reelObserver.observe(panel));
    } else {
      reelScroll.classList.remove("reel-mobile-ready");
      if (reelObserver) {
        reelObserver.disconnect();
        reelObserver = null;
      }
      panels.forEach((panel) => panel.classList.remove("is-inview"));
    }
  };

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      if (!reelScroll) return;
      const index = Number(dot.dataset.reelDot) || 0;
      if (!panels[index]) return;

      if (portrait.matches) {
        if (!reelTrack) return;
        const left = panels[index].offsetLeft - panels[0].offsetLeft;
        reelTrack.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
        return;
      }

      if (reduceMotion) return;
      const bounds = reelScroll.getBoundingClientRect();
      const scrollable = Math.max(1, reelScroll.offsetHeight - window.innerHeight);
      const target = bounds.top + window.scrollY + (index / (panels.length - 1)) * scrollable;
      window.scrollTo({ top: target, behavior: "smooth" });
    });
  });

  /* ---------- Shared scroll loop ---------- */

  const onScroll = () => {
    queueHero();
    if (!portrait.matches) queueReel();
  };

  if (reelTrack) {
    reelTrack.addEventListener("scroll", () => {
      if (portrait.matches) queueReelUI();
    }, { passive: true });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    queueHero();
    if (!portrait.matches) queueReel();
    else queueReelUI();
  });

  portrait.addEventListener("change", () => {
    setupReelReveal();
    queueHero();
    queueReel();
    if (portrait.matches) queueReelUI();
  });

  if (reduceMotion) {
    [...beats, cta].forEach((element) => {
      if (!element) return;
      element.removeAttribute("aria-hidden");
      if (element.inert !== undefined) element.inert = false;
    });
  }

  setupReelReveal();
  queueHero();
  queueReel();
  queueReelUI();
})();
