/* Humanity Foundation — local preview interactions */
(() => {
  "use strict";

  const docEl = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  const progress = document.querySelector("[data-scroll-progress]");
  const dialog = document.querySelector("[data-demo-dialog]");

  docEl.classList.remove("no-js");

  const setNavState = (open, returnFocus = false) => {
    if (!navToggle || !nav) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", open);
    body.classList.toggle("nav-open", open);
    if (returnFocus) navToggle.focus();
  };

  const closeNav = (returnFocus = false) => {
    setNavState(false, returnFocus);
  };

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      setNavState(!open);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeNav());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav(true);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeNav();
    });
  }

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  let frame = null;
  const updateProgress = () => {
    if (!progress) return;
    const scrollable = docEl.scrollHeight - window.innerHeight;
    const value = scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0;
    progress.style.width = `${value * 100}%`;
    frame = null;
  };

  const onScroll = () => {
    updateHeader();
    if (!frame) frame = requestAnimationFrame(updateProgress);
  };

  updateHeader();
  updateProgress();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Scroll reveals
  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion && revealItems.length) {
    revealItems.forEach((item) => item.classList.add("reveal"));
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // Gentle hero depth (pointer fine only)
  const heroArt = document.querySelector("[data-hero-art]");
  if (heroArt && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    heroArt.addEventListener("pointermove", (event) => {
      const bounds = heroArt.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      heroArt.style.setProperty("--tilt-x", `${x * 5}deg`);
      heroArt.style.setProperty("--tilt-y", `${y * -5}deg`);
    });
    heroArt.addEventListener("pointerleave", () => {
      heroArt.style.setProperty("--tilt-x", "0deg");
      heroArt.style.setProperty("--tilt-y", "0deg");
    });
  }

  // Story image switching
  const storyChapters = [...document.querySelectorAll("[data-story-chapter]")];
  const storyImages = [...document.querySelectorAll("[data-story-image]")];
  const storyCounter = document.querySelector("[data-story-counter]");
  const storyDots = [...document.querySelectorAll("[data-story-dot]")];

  const setStory = (index) => {
    storyImages.forEach((image, i) => {
      const active = i === index;
      image.classList.toggle("is-active", active);
      image.setAttribute("aria-hidden", String(!active));
    });
    storyDots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    if (storyCounter) {
      storyCounter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(storyChapters.length || 4).padStart(2, "0")}`;
    }
  };

  if (storyChapters.length && storyImages.length) {
    setStory(0);
    if ("IntersectionObserver" in window) {
      const storyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const index = Number(entry.target.dataset.storyChapter);
              if (!Number.isNaN(index)) setStory(index);
            }
          });
        },
        { rootMargin: "-38% 0px -42% 0px", threshold: 0.01 }
      );
      storyChapters.forEach((chapter) => storyObserver.observe(chapter));
    }
  }

  // Donation preview
  const amountButtons = [...document.querySelectorAll("[data-amount]")];
  const customAmount = document.querySelector("[data-custom-amount]");
  const summaryAmount = document.querySelector("[data-summary-amount]");
  const previewButton = document.querySelector("[data-donation-preview]");
  let currentAmount = 1000;

  const formatAmount = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);

  const updateAmount = (value) => {
    currentAmount = Math.max(0, Number(value) || 0);
    if (summaryAmount) summaryAmount.textContent = formatAmount(currentAmount);
    amountButtons.forEach((button) => {
      const selected = Number(button.dataset.amount) === currentAmount;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    if (customAmount && Number(customAmount.value) !== currentAmount) {
      customAmount.value = "";
    }
  };

  if (amountButtons.length || customAmount) {
    updateAmount(1000);

    amountButtons.forEach((button) => {
      button.addEventListener("click", () => {
        updateAmount(button.dataset.amount);
        if (customAmount) customAmount.value = "";
      });
    });

    if (customAmount) {
      customAmount.addEventListener("input", () => {
        const value = Number(customAmount.value);
        if (customAmount.value === "") {
          updateAmount(0);
          return;
        }
        currentAmount = Math.max(0, value || 0);
        amountButtons.forEach((button) => {
          button.classList.remove("is-selected");
          button.setAttribute("aria-pressed", "false");
        });
        if (summaryAmount) {
          summaryAmount.textContent = value > 0 ? formatAmount(currentAmount) : "₹0";
        }
      });
    }

    if (previewButton && dialog) {
      previewButton.addEventListener("click", () => {
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      });
    }
  }

  if (dialog) {
    const closeDialog = () => {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    };
    dialog.querySelectorAll("[data-close-dialog]").forEach((button) => {
      button.addEventListener("click", closeDialog);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeDialog();
    });
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
})();
