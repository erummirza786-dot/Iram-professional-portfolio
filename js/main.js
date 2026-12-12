/*
  Portfolio main JavaScript
  -------------------------
  This file handles small, progressive interactions: the mobile menu, theme
  toggle, CV viewer, Lenis smooth scrolling and subtle GSAP reveals.
*/

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const header = document.querySelector("#site-header");
  const menuToggle = document.querySelector("#menu-toggle");
  const navigationMenu = document.querySelector("#primary-menu");
  const themeToggle = document.querySelector("#theme-toggle");
  const cvViewButtons = document.querySelectorAll(".cv-view-trigger");
  const currentYear = document.querySelector("#current-year");
  const backToTop = document.querySelector("#back-to-top");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const contactFormEndpoint = "https://formspree.io/f/mgayarbl";

  // Keeps the footer copyright year current without manual updates.
  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  // THEME ---------------------------------------------------------------
  // The saved choice is read first. If none exists, use the visitor's system theme.
  const savedTheme = localStorage.getItem("portfolio-theme");
  const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    if (themeToggle) {
      const nextTheme = theme === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
      themeToggle.setAttribute("title", `Switch to ${nextTheme} mode`);
    }
  }

  applyTheme(savedTheme || preferredTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const activeTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(activeTheme);
      localStorage.setItem("portfolio-theme", activeTheme);
    });
  }

  // MOBILE NAVIGATION ---------------------------------------------------
  function closeMenu() {
    if (!menuToggle || !navigationMenu) return;

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navigationMenu.classList.remove("is-open");
  }

  if (menuToggle && navigationMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      navigationMenu.classList.toggle("is-open", !isOpen);
    });

    navigationMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // The menu is a normal desktop navigation once the larger breakpoint is active.
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1024) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        menuToggle.getAttribute("aria-expanded") === "true"
      ) {
        event.preventDefault();
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // HEADER AND ACTIVE SECTION -------------------------------------------
  function updateScrollState() {
    const scrollY = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", scrollY > 24);
    if (backToTop) backToTop.classList.toggle("is-visible", scrollY > 600);
  }

  updateScrollState();
  window.addEventListener("scroll", updateScrollState, { passive: true });

  const navigationLinks = document.querySelectorAll(".navigation-list a");
  const sectionIds = Array.from(navigationLinks)
    .map((link) => link.getAttribute("href"))
    .filter((href) => href && href.startsWith("#"));

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navigationLinks.forEach((link) => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        });
      },
      { rootMargin: "-35% 0px -55%", threshold: 0 }
    );

    sectionIds.forEach((selector) => {
      const section = document.querySelector(selector);
      if (section) sectionObserver.observe(section);
    });
  }

  // SKILLS FILTER --------------------------------------------------------
  // A card remains available in every filter named by its category data.
  const skillFilters = document.querySelectorAll(".skill-filter");
  const skillCards = document.querySelectorAll(".skill-card");

  skillFilters.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
      const selectedFilter = filterButton.dataset.filter;

      skillFilters.forEach((button) => {
        const isActive = button === filterButton;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });

      skillCards.forEach((card) => {
        const categories = card.dataset.categories || "";
        const shouldShow =
          selectedFilter === "all" ||
          categories.split(" ").includes(selectedFilter);

        card.classList.toggle("is-hidden", !shouldShow);

        if (shouldShow && !reduceMotion && window.gsap) {
          window.gsap.fromTo(
            card,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }
          );
        }
      });
    });
  });

  // SKILL CARD ACCORDIONS --------------------------------------------
  // Each skill card opens independently while keeping its button state accessible.
  const skillToggles = document.querySelectorAll(".skill-toggle");

  skillToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const skillCard = toggle.closest(".skill-card");
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";

      toggle.setAttribute("aria-expanded", String(!isExpanded));
      skillCard.classList.toggle("is-expanded", !isExpanded);

      const label = toggle.querySelector(".skill-toggle-label");
      if (label) label.textContent = isExpanded ? "Expand" : "Collapse";
    });
  });

  // PROFESSIONAL EXPERIENCE ACCORDIONS ---------------------------------
  // Each entry has its own button and content panel for independent expansion.
  const experienceToggles = document.querySelectorAll(".experience-toggle");

  experienceToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const timelineCard = toggle.closest(".timeline-card");
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      const label = toggle.querySelector("span:first-child");

      toggle.setAttribute("aria-expanded", String(!isExpanded));
      timelineCard.classList.toggle("is-expanded", !isExpanded);

      if (label) {
        label.textContent = isExpanded
          ? "View Responsibilities"
          : "Hide Responsibilities";
      }
    });
  });

  // PROJECT FILTERS -----------------------------------------------------
  // A project can belong to more than one filter through its category data.
  const projectFilters = document.querySelectorAll(".project-filter");
  const projectCards = document.querySelectorAll(".project-card");

  projectFilters.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
      const selectedFilter = filterButton.dataset.projectFilter;

      projectFilters.forEach((button) => {
        const isActive = button === filterButton;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });

      projectCards.forEach((card) => {
        const categories = card.dataset.projectCategories || "";
        const shouldShow =
          selectedFilter === "all" ||
          categories.split(" ").includes(selectedFilter);

        card.classList.toggle("is-hidden", !shouldShow);

        if (shouldShow && !reduceMotion && window.gsap) {
          window.gsap.fromTo(
            card,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.38, ease: "power2.out" }
          );
        }
      });
    });
  });

  // PROJECT CASE-STUDY ACCORDIONS --------------------------------------
  // Each project opens independently and updates its accessible button state.
  const projectToggles = document.querySelectorAll(".project-toggle");

  projectToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const projectCard = toggle.closest(".project-card");
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      const label = toggle.querySelector("span:first-child");

      toggle.setAttribute("aria-expanded", String(!isExpanded));
      projectCard.classList.toggle("is-expanded", !isExpanded);

      if (label) {
        label.textContent = isExpanded
          ? "View Case Study"
          : "Hide Case Study";
      }
    });
  });

  // PROJECT IMAGE CAROUSELS --------------------------------------------
  // Each project carousel is manually navigated; no slideshow runs in the background.
  const projectCarousels = document.querySelectorAll("[data-project-carousel]");

  projectCarousels.forEach((projectCarousel) => {
    const carouselImage = projectCarousel.querySelector(".project-carousel-trigger img");
    const carouselImageButton = projectCarousel.querySelector(".project-carousel-trigger");
    const carouselTitle = projectCarousel.querySelector(".project-carousel-title");
    const carouselCounter = projectCarousel.querySelector(".project-carousel-counter");
    const carouselStatus = projectCarousel.querySelector(".project-carousel-status");
    const carouselCaption = projectCarousel.closest("figure")?.querySelector("figcaption");
    const carouselSlides = Array.from(
      projectCarousel.querySelectorAll(".project-carousel-dot")
    );
    const carouselArrows = projectCarousel.querySelectorAll(".project-carousel-arrow");
    let activeSlideIndex = 0;
    let touchStartX = null;

    const showCarouselSlide = (requestedIndex, animate = true) => {
      if (
        !carouselImage ||
        !carouselImageButton ||
        !carouselCaption ||
        !carouselSlides.length
      ) {
        return;
      }

      activeSlideIndex = (requestedIndex + carouselSlides.length) % carouselSlides.length;
      const selectedSlide = carouselSlides[activeSlideIndex];
      const slideTitle = selectedSlide.dataset.title;

      if (animate && !reduceMotion) {
        carouselImage.classList.add("is-transitioning");
        window.requestAnimationFrame(() => carouselImage.classList.remove("is-transitioning"));
      }

      carouselImage.src = selectedSlide.dataset.image;
      carouselImage.alt = selectedSlide.dataset.alt;
      carouselImageButton.setAttribute("aria-label", `Enlarge ${slideTitle}`);
      carouselImageButton.dataset.lightboxCaption =
        `${slideTitle}\n${carouselCaption.textContent.trim()}`;

      if (carouselTitle) carouselTitle.textContent = slideTitle;
      if (carouselCounter) {
        carouselCounter.textContent = `${activeSlideIndex + 1} of ${carouselSlides.length}`;
      }
      if (carouselStatus) {
        carouselStatus.textContent =
          `Slide ${activeSlideIndex + 1} of ${carouselSlides.length}: ${slideTitle}`;
      }

      carouselSlides.forEach((slide, index) => {
        const isCurrentSlide = index === activeSlideIndex;
        slide.classList.toggle("is-active", isCurrentSlide);
        slide.setAttribute("aria-pressed", String(isCurrentSlide));
      });
    };

    carouselArrows.forEach((arrow) => {
      arrow.addEventListener("click", () => {
        showCarouselSlide(activeSlideIndex + Number(arrow.dataset.carouselDirection));
      });
    });

    carouselSlides.forEach((slide) => {
      slide.addEventListener("click", () => {
        showCarouselSlide(Number(slide.dataset.slideIndex));
      });
    });

    projectCarousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showCarouselSlide(activeSlideIndex + (event.key === "ArrowRight" ? 1 : -1));
      }
    });

    projectCarousel.addEventListener("pointerdown", (event) => {
      touchStartX = event.pointerType === "touch" ? event.clientX : null;
    });

    projectCarousel.addEventListener("pointerup", (event) => {
      if (touchStartX === null) return;

      const swipeDistance = event.clientX - touchStartX;
      touchStartX = null;

      if (Math.abs(swipeDistance) >= 48) {
        showCarouselSlide(activeSlideIndex + (swipeDistance < 0 ? 1 : -1));
      }
    });

    projectCarousel.addEventListener("pointercancel", () => {
      touchStartX = null;
    });

    showCarouselSlide(0, false);
  });

  // BUSINESS DASHBOARD LIGHTBOX ----------------------------------------
  // The native dialog keeps the enlarged image keyboard accessible.
  const dashboardLightbox = document.querySelector("#dashboard-lightbox");
  const dashboardTriggers = document.querySelectorAll(".project-dashboard-trigger");
  const dashboardClose = dashboardLightbox?.querySelector(".dashboard-lightbox-close");
  const lightboxImage = dashboardLightbox?.querySelector("img");
  const lightboxCaption = dashboardLightbox?.querySelector("p");
  let activeDashboardTrigger = null;

  if (dashboardLightbox && dashboardClose && lightboxImage && lightboxCaption) {
    const closeDashboardLightbox = () => {
      dashboardLightbox.classList.remove("dashboard-lightbox--readable");
      dashboardLightbox.close();
    };

    dashboardTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const projectImage = trigger.querySelector("img");
        const caption = trigger.closest("figure")?.querySelector("figcaption");
        if (!projectImage || !caption) return;

        activeDashboardTrigger = trigger;
        lightboxImage.src = projectImage.src;
        lightboxImage.alt = `Enlarged: ${projectImage.alt}`;
        lightboxCaption.textContent =
          trigger.dataset.lightboxCaption || caption.innerText;
        dashboardLightbox.classList.toggle(
          "dashboard-lightbox--readable",
          trigger.hasAttribute("data-dashboard-readable")
        );
        dashboardLightbox.showModal();
        dashboardClose.focus();
      });
    });

    dashboardClose.addEventListener("click", () => {
      closeDashboardLightbox();
    });

    dashboardLightbox.addEventListener("click", (event) => {
      if (event.target === dashboardLightbox) closeDashboardLightbox();
    });

    dashboardLightbox.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDashboardLightbox();
      }
    });

    dashboardLightbox.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeDashboardLightbox();
    });

    dashboardLightbox.addEventListener("close", () => {
      dashboardLightbox.classList.remove("dashboard-lightbox--readable");
      activeDashboardTrigger?.focus();
    });
  }

  // WEB PROJECT ACCORDIONS --------------------------------------------
  // The two website cards use the same independent expansion pattern.
  const webProjectToggles = document.querySelectorAll(".web-project-toggle");

  webProjectToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const webProjectCard = toggle.closest(".web-project-card");
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      const label = toggle.querySelector("span:first-child");

      toggle.setAttribute("aria-expanded", String(!isExpanded));
      webProjectCard.classList.toggle("is-expanded", !isExpanded);

      if (label) {
        label.textContent = isExpanded
          ? "View Project Details"
          : "Hide Project Details";
      }
    });
  });

  // EDUCATION ACCORDIONS ----------------------------------------------
  // Academic cards expand independently without opening document links.
  const qualificationToggles = document.querySelectorAll(".qualification-toggle");

  qualificationToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const qualificationCard = toggle.closest(".qualification-card");
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      const label = toggle.querySelector("span:first-child");

      toggle.setAttribute("aria-expanded", String(!isExpanded));
      qualificationCard.classList.toggle("is-expanded", !isExpanded);

      if (label) {
        label.textContent = isExpanded
          ? "View Academic Details"
          : "Hide Academic Details";
      }
    });
  });

  // CONTACT FORM VALIDATION AND FORMSPREE SUBMISSION -------------------
  const contactForm = document.querySelector("#contact-form");

  if (contactForm) {
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const requiredFields = [
      { id: "contact-name", message: "Please enter your full name." },
      { id: "contact-email", message: "Please enter a valid email address." },
      { id: "contact-subject", message: "Please enter a subject." },
      { id: "contact-enquiry", message: "Please select an enquiry type." },
      { id: "contact-message", message: "Please enter your message." },
    ];
    let isSubmitting = false;

    function clearFieldError(fieldId) {
      const field = document.querySelector(`#${fieldId}`);
      const error = document.querySelector(`#${fieldId}-error`);
      if (field) field.removeAttribute("aria-invalid");
      if (error) error.textContent = "";
    }

    function showFieldError(fieldId, message) {
      const field = document.querySelector(`#${fieldId}`);
      const error = document.querySelector(`#${fieldId}-error`);
      if (field) field.setAttribute("aria-invalid", "true");
      if (error) error.textContent = message;
    }

    requiredFields.forEach(({ id }) => {
      const field = document.querySelector(`#${id}`);
      if (field) {
        field.addEventListener("input", () => clearFieldError(id));
        field.addEventListener("change", () => clearFieldError(id));
      }
    });

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      let isValid = true;

      requiredFields.forEach(({ id, message }) => {
        const field = document.querySelector(`#${id}`);
        if (!field) return;

        clearFieldError(id);

        let fieldIsValid = field.value.trim() !== "";
        if (id === "contact-email") {
          fieldIsValid = fieldIsValid && field.validity.valid;
        }

        if (!fieldIsValid) {
          showFieldError(id, message);
          isValid = false;
        }
      });

      if (!isValid) {
        const status = document.querySelector("#contact-form-status");
        if (status) {
          status.textContent = "Please correct the highlighted fields before submitting.";
        }
        const firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const status = document.querySelector("#contact-form-status");
      isSubmitting = true;
      contactForm.setAttribute("aria-busy", "true");
      if (submitButton) submitButton.disabled = true;
      if (status) status.textContent = "Sending message...";

      try {
        const response = await fetch(contactFormEndpoint, {
          method: "POST",
          body: new FormData(contactForm),
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error(`Formspree returned HTTP ${response.status}.`);
        }
        if (status) {
          status.textContent =
            "Thank you for reaching out. Your message has been submitted successfully. I look forward to connecting with you.";
        }
        contactForm.reset();
      } catch (error) {
        console.error("Formspree contact form submission failed.", error);
        if (status) {
          status.textContent =
            "Your message could not be submitted. Please try again or contact me using the email address shown here.";
        }
      } finally {
        isSubmitting = false;
        contactForm.removeAttribute("aria-busy");
        if (submitButton) submitButton.disabled = false;
      }
    });
  }

  // SMOOTH SCROLLING WITH LENIS -----------------------------------------
  // Lenis is served locally; native scrolling remains available for reduced motion.
  let lenis;

  if (!reduceMotion && window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (value) => Math.min(1, 1.001 - Math.pow(2, -10 * value)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.1,
    });

    if (window.gsap) {
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const lenisFrame = (time) => {
        lenis.raf(time);
        window.requestAnimationFrame(lenisFrame);
      };

      window.requestAnimationFrame(lenisFrame);
    }

    if (window.gsap && window.ScrollTrigger) {
      lenis.on("scroll", window.ScrollTrigger.update);
    }

    // Anchor links animate through Lenis instead of jumping abruptly.
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const targetId = anchor.getAttribute("href");
        const target = targetId && document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();
        const heading = target.matches("section")
          ? target.querySelector("h1, h2")
          : null;
        const headerHeight = header
          ? header.getBoundingClientRect().height
          : 84;
        lenis.scrollTo(heading || target, {
          offset: -(headerHeight || 84) - 36,
          duration: 1.15,
        });
      });
    });
  }

  // BACK TO TOP ---------------------------------------------------------
  // The button appears after the visitor scrolls and reuses Lenis when available.
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      if (!reduceMotion && lenis) {
        lenis.scrollTo(0, { duration: 1.15 });
      } else {
        window.scrollTo({
          top: 0,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      }
    });
  }

  // GSAP ENTRANCE ANIMATION ---------------------------------------------
  // Entrance and scroll-reveal animations stay disabled for reduced-motion users.
  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    window.gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(".hero-eyebrow", { y: 18, opacity: 0, duration: 0.55, delay: 0.12 })
      .from(".hero-copy h1", { y: 26, opacity: 0, duration: 0.75 }, "-=0.25")
      .from(
        [
          ".hero-role",
          ".hero-location",
          ".hero-introduction",
          ".specialisations",
          ".hero-actions",
        ],
        { y: 18, opacity: 0, duration: 0.55, stagger: 0.06 },
        "-=0.38"
      )
      .from(".hero-visual", { x: 28, opacity: 0, duration: 0.85 }, "-=0.65")
      .from(".highlight-card", {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        delay: 0.12,
      });

    // The Royal IAR mark enters quietly without distracting motion.
    window.gsap.from(
      [
        ".monogram-border",
        ".monogram-letter-i",
        ".monogram-letter-r",
        ".monogram-rule",
        ".monogram-name",
      ],
      {
        opacity: 0,
        y: 8,
        duration: 0.65,
        stagger: 0.08,
        ease: "power2.out",
        delay: 0.55,
      }
    );

    window.gsap.from(".monogram-letter-a", {
      scale: 0.94,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      delay: 0.42,
      transformOrigin: "50% 50%",
    });

    // The About Me section reveals only once as it enters the viewport.
    window.gsap.from(".about-reveal", {
      y: 24,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#about",
        start: "top 78%",
        once: true,
      },
    });

    // Skills uses the same subtle reveal pattern as the About Me section.
    window.gsap.from(".skills-reveal", {
      y: 20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.07,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#skills",
        start: "top 78%",
        once: true,
      },
    });

    // The career timeline uses a restrained stagger as the section enters.
    window.gsap.from(".experience-reveal", {
      y: 22,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#experience",
        start: "top 78%",
        once: true,
      },
    });

    // Projects enter with a short stagger; filtering uses the separate reveal
    // transition in the PROJECT FILTERS block above.
    window.gsap.from(".projects-reveal", {
      y: 20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.07,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#projects",
        start: "top 78%",
        once: true,
      },
    });

    // The website showcase reveals once as the section enters the viewport.
    window.gsap.from(".web-project-reveal", {
      y: 20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.09,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#web-development",
        start: "top 78%",
        once: true,
      },
    });

    window.gsap.from(".education-reveal", {
      y: 20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#education",
        start: "top 78%",
        once: true,
      },
    });

    window.gsap.from(".contact-reveal", {
      y: 20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: {
        trigger: "#contact",
        start: "top 78%",
        once: true,
      },
    });

    window.gsap.from(".footer-main > *, .footer-bottom", {
      y: 14,
      opacity: 0,
      duration: 0.5,
      stagger: 0.07,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ".site-footer",
        start: "top 88%",
        once: true,
      },
    });
  }

  // CV VIEWER -----------------------------------------------------------
  // PDF.js renders only the document pages, without browser download or print controls.
  const cvViewer = document.querySelector("#cv-viewer");
  const cvDocumentViewport = document.querySelector("#cv-document-viewport");
  const cvDocumentPages = document.querySelector("#cv-document-pages");
  const cvViewerStatus = document.querySelector("#cv-viewer-status");
  const cvViewerClose = cvViewer?.querySelector(".cv-viewer-close");
  const cvZoomOut = document.querySelector("#cv-zoom-out");
  const cvZoomIn = document.querySelector("#cv-zoom-in");
  const cvZoomReset = document.querySelector("#cv-zoom-reset");
  const cvZoomLevel = document.querySelector("#cv-zoom-level");
  const cvPdfPath = cvViewer?.dataset.pdfPath;
  const pdfjsScriptUrl =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
  let pdfjsLoadPromise = null;
  let cvPdfLibrary = window.pdfjsLib || null;
  let activeCvViewButton = null;
  let cvZoom = 100;
  let cvPdfDocument = null;
  let cvPdfLoadingTask = null;
  let cvRenderVersion = 0;

  // PDF.js is requested only when the visitor opens the CV viewer.
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsLoadPromise) return pdfjsLoadPromise;

    pdfjsLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = pdfjsScriptUrl;
      script.async = true;
      script.onload = () => {
        if (window.pdfjsLib) {
          resolve(window.pdfjsLib);
        } else {
          pdfjsLoadPromise = null;
          reject(new Error("The PDF viewer library did not initialise."));
        }
      };
      script.onerror = () => {
        script.remove();
        pdfjsLoadPromise = null;
        reject(new Error("The PDF viewer library could not be loaded."));
      };
      document.head.append(script);
    });

    return pdfjsLoadPromise;
  }

  if (
    cvViewer &&
    cvDocumentViewport &&
    cvDocumentPages &&
    cvViewerStatus &&
    cvViewerClose &&
    cvZoomOut &&
    cvZoomIn &&
    cvZoomReset &&
    cvZoomLevel &&
    cvPdfPath
  ) {
    const renderCvPages = async () => {
      const renderVersion = ++cvRenderVersion;
      cvDocumentPages.replaceChildren();
      cvViewerStatus.hidden = false;
      cvViewerStatus.textContent = "Loading CV preview…";

      try {
        if (window.location.protocol === "file:") {
          throw new Error(
            "Run the website through a local or hosted web server to view the CV."
          );
        }
        cvPdfLibrary = await loadPdfJs();
        cvPdfLibrary.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        if (!cvPdfLoadingTask) {
          cvPdfLoadingTask = cvPdfLibrary.getDocument(cvPdfPath);
        }
        cvPdfDocument = await cvPdfLoadingTask.promise;
        if (renderVersion !== cvRenderVersion) return;

        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const availableWidth = Math.max(280, cvDocumentViewport.clientWidth - 32);

        for (let pageNumber = 1; pageNumber <= cvPdfDocument.numPages; pageNumber += 1) {
          const page = await cvPdfDocument.getPage(pageNumber);
          if (renderVersion !== cvRenderVersion) return;

          const textContent = await page.getTextContent();
          if (renderVersion !== cvRenderVersion) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const fitScale = Math.min(1.35, availableWidth / baseViewport.width);
          const viewport = page.getViewport({ scale: fitScale * (cvZoom / 100) });
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d", { alpha: false });

          if (!context) throw new Error(`Could not render CV page ${pageNumber}.`);

          canvas.className = "cv-document-page";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", `CV page ${pageNumber} of ${cvPdfDocument.numPages}`);
          canvas.setAttribute("aria-describedby", `cv-page-text-${pageNumber}`);
          canvas.width = Math.ceil(viewport.width * pixelRatio);
          canvas.height = Math.ceil(viewport.height * pixelRatio);
          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;

          await page.render({
            canvasContext: context,
            viewport,
            transform: pixelRatio === 1 ? null : [pixelRatio, 0, 0, pixelRatio, 0, 0],
          }).promise;
          if (renderVersion !== cvRenderVersion) return;

          const accessibleText = document.createElement("span");
          accessibleText.className = "cv-document-accessible-text";
          accessibleText.id = `cv-page-text-${pageNumber}`;
          accessibleText.textContent = textContent.items
            .map((item) => ("str" in item ? item.str : ""))
            .filter(Boolean)
            .join(" ");

          cvDocumentPages.append(canvas, accessibleText);
        }

        cvViewerStatus.hidden = true;
      } catch (error) {
        if (renderVersion !== cvRenderVersion) return;

        console.error("Unable to render the CV document.", error);
        if (!cvPdfDocument) cvPdfLoadingTask = null;
        cvViewerStatus.textContent =
          window.location.protocol === "file:"
            ? "For browser security, open this website through VS Code Live Server or another local web server to view the CV."
            : "The CV preview could not be loaded. Check the PDF file and try again.";
      }
    };

    const updateCvZoom = () => {
      cvZoomLevel.textContent = `${cvZoom}%`;
      if (cvViewer.open) renderCvPages();
    };

    const openCvViewer = (trigger) => {
      activeCvViewButton = trigger;
      cvZoom = 100;
      cvViewer.classList.remove("is-closing");
      cvZoomLevel.textContent = `${cvZoom}%`;
      cvViewer.showModal();
      renderCvPages();
      cvViewerClose.focus();
    };

    const closeCvViewer = () => {
      if (!cvViewer.open || cvViewer.classList.contains("is-closing")) return;

      cvViewer.classList.add("is-closing");
      if (reduceMotion) {
        cvViewer.close();
        return;
      }

      window.setTimeout(() => {
        if (cvViewer.open) cvViewer.close();
      }, 180);
    };

    cvViewButtons.forEach((button) => {
      button.addEventListener("click", () => openCvViewer(button));
    });

    cvZoomOut.addEventListener("click", () => {
      cvZoom = Math.max(50, cvZoom - 20);
      updateCvZoom();
    });

    cvZoomIn.addEventListener("click", () => {
      cvZoom = Math.min(200, cvZoom + 20);
      updateCvZoom();
    });

    cvZoomReset.addEventListener("click", () => {
      cvZoom = 100;
      updateCvZoom();
    });

    cvViewerClose.addEventListener("click", closeCvViewer);

    cvViewer.addEventListener("click", (event) => {
      if (event.target === cvViewer) closeCvViewer();
    });

    cvViewer.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCvViewer();
      }
    });

    cvViewer.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeCvViewer();
    });

    cvViewer.addEventListener("close", () => {
      cvViewer.classList.remove("is-closing");
      cvRenderVersion += 1;
      cvDocumentPages.replaceChildren();
      cvViewerStatus.hidden = true;
      activeCvViewButton?.focus();
      activeCvViewButton = null;
    });

    let cvResizeTimeout = null;
    window.addEventListener("resize", () => {
      if (!cvViewer.open || !cvPdfDocument) return;

      window.clearTimeout(cvResizeTimeout);
      cvResizeTimeout = window.setTimeout(renderCvPages, 120);
    });

  }
});
