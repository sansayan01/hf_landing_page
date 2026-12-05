/* Humanity Foundation — cinematic scroll reel */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const header = document.querySelector("[data-header]");

  // ---------- Hero: scroll drives the video timeline ----------
  const heroScroll = document.querySelector("[data-hero-scroll]");
  const hero = document.querySelector("[data-cinema-hero]");
  const video = document.querySelector("[data-hero-video]");
  const beats = hero ? [...hero.querySelectorAll("[data-beat]")] : [];
  const cta = hero ? hero.querySelector("[data-hero-cta]") : null;
  const cue = hero ? hero.querySelector(".cinema-hero__scroll-cue") : null;
  const plate = hero ? hero.querySelector(".cinema-hero__plate") : null;
  const portrait = window.matchMedia("(max-width: 900px)");

  const DESKTOP_VIDEO = "assets/video/hero-story-desktop.mp4";
  const MOBILE_VIDEO = "assets/video/hero-story-9x16.mp4";
  const POSTER_DESKTOP = "assets/video/hero-poster.webp";
  const POSTER_MOBILE = "assets/video/hero-poster-mobile.webp";
  const FRAME = 1 / 24;

  let currentBeat = -1;
  let currentCta = false;
  let heroFrame = null;
  let targetTime = 0;
  let seeking = false;
  let videoReady = false;

  const setSource = () => {
    if (!video || reduceMotion) return;
    const mobile = portrait.matches;
    const next = mobile ? MOBILE_VIDEO : DESKTOP_VIDEO;
    const poster = mobile ? POSTER_MOBILE : POSTER_DESKTOP;
    if (video.getAttribute("src") !== next) {
      video.poster = poster;
      video.src = next;
      video.load();
      videoReady = false;
    }
  };

  const setBeat = (index, showCta) => {
    if (index === currentBeat && showCta === currentCta) return;
    currentBeat = index;
    currentCta = showCta;

    beats.forEach((beat, i) => {
      const active = !showCta && i === index;
      beat.classList.toggle("is-active", active);
      if (active) beat.removeAttribute("aria-hidden");
      else beat.setAttribute("aria-hidden", "true");
    });

    if (cta) {
      cta.classList.toggle("is-active", showCta);
      if (showCta) cta.removeAttribute("aria-hidden");
      else cta.setAttribute("aria-hidden", "true");
    }
  };

  const renderHero = () => {
    heroFrame = null;
    if (!heroScroll || !hero) return;

    const bounds = heroScroll.getBoundingClientRect();
    const scrollable = Math.max(1, heroScroll.offsetHeight - window.innerHeight);
    const progress = clamp(-bounds.top / scrollable, 0, 1);

    if (header) {
      const inDark = bounds.bottom > 10 || (reelScroll && reelScroll.getBoundingClientRect().bottom > 10);
      header.classList.toggle("is-cinematic", Boolean(inDark));
    }

    if (cue) cue.style.opacity = String(clamp(1 - progress * 10, 0, 1));
    if (plate) plate.style.opacity = String(clamp(1 - progress * 8, 0, 1));

    const sun = clamp((progress - 0.88) / 0.12, 0, 1);
    hero.style.setProperty("--sun", sun.toFixed(3));

    let beat = 3;
    if (progress < 0.24) beat = 0;
    else if (progress < 0.48) beat = 1;
    else if (progress < 0.78) beat = 2;
    setBeat(beat, progress >= 0.9);

    if (!video || !videoReady || reduceMotion) return;

    const duration = video.duration || 7.458;
    targetTime = clamp(progress * (duration - 0.02), 0, duration - 0.02);
    tickVideo();
  };

  // Only issue one seek at a time. All-intra H.264 makes each seek frame-accurate.
  const tickVideo = () => {
    if (!videoReady || seeking || !video) return;
    const frame = Math.round(targetTime / FRAME) * FRAME;
    if (Math.abs(frame - video.currentTime) < FRAME * 0.5) return;
    seeking = true;
    try {
      video.currentTime = frame;
    } catch (error) {
      seeking = false;
    }
  };

  const queueHero = () => {
    if (!heroFrame && !reduceMotion) heroFrame = requestAnimationFrame(renderHero);
  };

  if (video && !reduceMotion) {
    setSource();
    video.addEventListener("loadedmetadata", () => {
      videoReady = true;
      seeking = false;
      targetTime = 0;
      queueHero();
    });
    video.addEventListener("seeked", () => {
      seeking = false;
      queueHero();
    });
    video.addEventListener("error", () => {
      hero.classList.add("no-video");
      videoReady = false;
    });
    portrait.addEventListener("change", setSource);
  } else if (hero) {
    hero.classList.add("no-video");
  }

  // ---------- Horizontal reel ----------
  const reelScroll = document.querySelector("[data-reel-scroll]");
  const reelTrack = document.querySelector("[data-reel-track]");
  const panels = reelTrack ? [...reelTrack.querySelectorAll("[data-panel]")] : [];
  const dots = reelScroll ? [...reelScroll.querySelectorAll("[data-reel-dot]")] : [];
  const counter = reelScroll ? reelScroll.querySelector("[data-reel-counter]") : null;
  const progressBar = reelScroll ? reelScroll.querySelector("[data-reel-progress]") : null;
  let reelFrame = null;
  let activePanel = -1;

  const setPanel = (index) => {
    if (index === activePanel) return;
    activePanel = index;
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (counter) {
      counter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(panels.length).padStart(2, "0")}`;
    }
  };

  const renderReel = () => {
    reelFrame = null;
    if (!reelScroll || !reelTrack || !panels.length) return;

    const bounds = reelScroll.getBoundingClientRect();
    const scrollable = Math.max(1, reelScroll.offsetHeight - window.innerHeight);
    const progress = clamp(-bounds.top / scrollable, 0, 1);
    const travel = (panels.length - 1) * window.innerWidth;

    reelTrack.style.transform = `translate3d(${(-progress * travel).toFixed(1)}px, 0, 0)`;
    setPanel(clamp(Math.round(progress * (panels.length - 1)), 0, panels.length - 1));
    if (progressBar) progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
  };

  const queueReel = () => {
    if (!reelFrame && !reduceMotion) reelFrame = requestAnimationFrame(renderReel);
  };

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      if (!reelScroll || reduceMotion) return;
      const index = Number(dot.dataset.reelDot) || 0;
      const bounds = reelScroll.getBoundingClientRect();
      const scrollable = Math.max(1, reelScroll.offsetHeight - window.innerHeight);
      const target = bounds.top + window.scrollY + (index / (panels.length - 1)) * scrollable;
      window.scrollTo({ top: target, behavior: "smooth" });
    });
  });

  // ---------- Shared scroll loop ----------
  const onScroll = () => {
    queueHero();
    queueReel();
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    queueHero();
    queueReel();
  });

  if (reduceMotion) {
    if (hero) hero.classList.add("no-video");
    setBeat(0, false);
    setPanel(0);
  } else {
    queueHero();
    queueReel();
  }
})();
