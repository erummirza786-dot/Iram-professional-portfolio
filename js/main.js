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

  // PORTFOLIO REPORT VIEWER --------------------------------------------
  // Report previews are read-only and loaded only when a visitor opens one.
  const reportViewer = document.querySelector("#report-viewer");
  const reportViewerShell = document.querySelector("#report-viewer-shell");
  const reportTriggers = document.querySelectorAll(".project-report-button");
  const reportTitle = document.querySelector("#report-viewer-title");
  const reportClose = reportViewer?.querySelector(".report-viewer-close");
  const reportStatus = document.querySelector("#report-viewer-status");
  const workbookRegion = document.querySelector("#report-workbook-region");
  const workbookTabs = document.querySelector("#report-sheet-tabs");
  const workbookViewport = document.querySelector("#report-workbook-viewport");
  const pdfRegion = document.querySelector("#report-pdf-region");
  const pdfViewport = document.querySelector("#report-pdf-viewport");
  const pageControls = document.querySelector("#report-page-controls");
  const previousPageButton = document.querySelector("#report-page-previous");
  const nextPageButton = document.querySelector("#report-page-next");
  const pageIndicator = document.querySelector("#report-page-indicator");
  const zoomControls = document.querySelector("#report-zoom-controls");
  const zoomOutButton = document.querySelector("#report-zoom-out");
  const zoomInButton = document.querySelector("#report-zoom-in");
  const zoomResetButton = document.querySelector("#report-zoom-reset");
  const zoomLevel = document.querySelector("#report-zoom-level");
  const fullscreenButton = document.querySelector("#report-fullscreen");
  const excelJsScriptUrl =
    "https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js";
  const sheetJsScriptUrl =
    "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
  const zipJsScriptUrl =
    "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js";
  const chartJsScriptUrl =
    "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js";
  const chartLabelsScriptUrl =
    "https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2.2.0/dist/chartjs-plugin-datalabels.min.js";
  const pdfJsScriptUrl =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
  const reportDashboardAssets = {
    "assets/Reports/Portfolio_Cafe_Business_Performance_Review_Final.xlsx": {
      sheetName: "Managerial Dashboard",
      image: "assets/images/Projects/business-performance-dashboard.png",
      alt: "Business performance dashboard with sample sales, expenses, profit and margin charts.",
    },
    "assets/Reports/Portfolio_Cafe_Profit_and_Loss_Analysis.xlsx": {
      sheetName: "Monthly Profit & Loss",
      image: "assets/images/Projects/business-performance-dashboard.png",
      alt: "Business performance dashboard with sample financial performance charts.",
    },
    "assets/Reports/Portfolio_Cafe_Operating_Expense_Breakdown.xlsx": {
      sheetName: "Operating Expense Breakdown",
      image: "assets/images/Projects/business-performance-dashboard.png",
      alt: "Business performance dashboard with sample financial performance charts.",
    },
    "assets/Reports/Portfolio_Cafe_Operating_Budget.xlsx": {
      sheetName: "Monthly Operating Budget",
      image: "assets/images/Projects/budget-vs-actual-dashboard.png",
      alt: "Budget versus actual expenditure dashboard with sample budget charts.",
    },
    "assets/Reports/Portfolio_Cafe_Budget_vs_Actual_Expenditure.xlsx": {
      sheetName: "Budget Performance Dashboard",
      image: "assets/images/Projects/budget-vs-actual-dashboard.png",
      alt: "Budget performance dashboard with monthly planned and actual expenditure charts.",
    },
    "assets/Reports/Portfolio_Cafe_Sales_Analysis_Corrected.xlsx": {
      sheetName: "Sales Performance Dashboard",
      image: "assets/images/Projects/sales-performance-dashboard.png",
      alt: "Sales performance dashboard with sample monthly, category and payment charts.",
    },
    "assets/Reports/Portfolio_Cafe_Labour_Cost_Analysis.xlsx": {
      sheetName: "Labour Cost Analysis",
      image: "assets/images/Projects/labour-cost-analysis.png",
      alt: "Labour cost dashboard with sample hours, labour cost and cost-per-hour charts.",
    },
    "assets/Reports/Portfolio_Cafe_Food_Cost_and_Margin_Review.xlsx": {
      sheetName: "Food Cost Review",
      image: "assets/images/Projects/food-cost-gross-profit-analysis.png",
      alt: "Food cost and gross profit dashboard with sample cost, profit and margin charts.",
    },
  };
  let excelJsLoadPromise = null;
  let sheetJsLoadPromise = null;
  let zipJsLoadPromise = null;
  let chartJsLoadPromise = null;
  let chartLabelsLoadPromise = null;
  let reportPdfJsLoadPromise = null;
  let activeReportTrigger = null;
  let reportRenderVersion = 0;
  let reportPdfLoadingTask = null;
  let reportPdfDocument = null;
  let reportPdfZoom = 100;
  let reportImageZoom = 100;
  let activePdfPage = 1;
  let reportPdfObserver = null;
  let reportChartInstances = [];

  function setReportStatus(message = "", isError = false) {
    if (!reportStatus) return;
    reportStatus.textContent = message;
    reportStatus.hidden = message === "";
    reportStatus.setAttribute("data-error", String(isError));
    reportViewer?.setAttribute("aria-busy", String(message.startsWith("Loading ")));
  }

  function loadReportLibrary(scriptUrl, globalName, existingPromiseName) {
    const library = window[globalName];
    if (library) return Promise.resolve(library);

    if (existingPromiseName.value) return existingPromiseName.value;

    existingPromiseName.value = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = scriptUrl;
      script.async = true;
      script.onload = () => {
        if (window[globalName]) {
          resolve(window[globalName]);
        } else {
          existingPromiseName.value = null;
          reject(new Error(`${globalName} did not initialise.`));
        }
      };
      script.onerror = () => {
        script.remove();
        existingPromiseName.value = null;
        reject(new Error(`${globalName} could not be loaded.`));
      };
      document.head.append(script);
    });

    return existingPromiseName.value;
  }

  function loadExcelJs() {
    return loadReportLibrary(excelJsScriptUrl, "ExcelJS", {
      get value() {
        return excelJsLoadPromise;
      },
      set value(value) {
        excelJsLoadPromise = value;
      },
    });
  }

  function loadSheetJs() {
    return loadReportLibrary(sheetJsScriptUrl, "XLSX", {
      get value() {
        return sheetJsLoadPromise;
      },
      set value(value) {
        sheetJsLoadPromise = value;
      },
    });
  }

  function loadZipJs() {
    return loadReportLibrary(zipJsScriptUrl, "JSZip", {
      get value() {
        return zipJsLoadPromise;
      },
      set value(value) {
        zipJsLoadPromise = value;
      },
    });
  }

  function loadChartJs() {
    return loadReportLibrary(chartJsScriptUrl, "Chart", {
      get value() {
        return chartJsLoadPromise;
      },
      set value(value) {
        chartJsLoadPromise = value;
      },
    });
  }

  function loadChartLabels() {
    return loadReportLibrary(chartLabelsScriptUrl, "ChartDataLabels", {
      get value() {
        return chartLabelsLoadPromise;
      },
      set value(value) {
        chartLabelsLoadPromise = value;
      },
    });
  }

  function loadReportPdfJs() {
    return loadReportLibrary(pdfJsScriptUrl, "pdfjsLib", {
      get value() {
        return reportPdfJsLoadPromise;
      },
      set value(value) {
        reportPdfJsLoadPromise = value;
      },
    });
  }

  function chartDescendants(element, localName) {
    return Array.from(element.getElementsByTagNameNS("*", localName));
  }

  function firstChartDescendant(element, localName) {
    return chartDescendants(element, localName)[0] || null;
  }

  function excelColumnNumber(columnLetters) {
    return columnLetters
      .toUpperCase()
      .split("")
      .reduce((number, letter) => number * 26 + letter.charCodeAt(0) - 64, 0);
  }

  function parseChartRange(formula) {
    const match =
      /^(?:'((?:[^']|'')+)'|([^!]+))!\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/i.exec(
        String(formula || "").trim()
      );
    if (!match) return null;

    return {
      sheetName: (match[1] || match[2]).replace(/''/g, "'"),
      startColumn: excelColumnNumber(match[3]),
      startRow: Number(match[4]),
      endColumn: excelColumnNumber(match[5] || match[3]),
      endRow: Number(match[6] || match[4]),
    };
  }

  function readChartRange(formula, workbook, sheetJs) {
    const range = parseChartRange(formula);
    if (!range) return null;
    const sheet = workbook.Sheets[range.sheetName];
    if (!sheet) return null;

    const values = [];
    const labels = [];
    for (let row = range.startRow; row <= range.endRow; row += 1) {
      for (let column = range.startColumn; column <= range.endColumn; column += 1) {
        const address = sheetJs.utils.encode_cell({ r: row - 1, c: column - 1 });
        const cell = sheet[address];
        if (!cell || cell.v === undefined || cell.v === null) return null;
        values.push(cell.v);
        labels.push(cell.w !== undefined ? cell.w : String(cell.v));
      }
    }

    return { sheetName: range.sheetName, values, labels };
  }

  function chartLabelOptions(labelElement) {
    const format = firstChartDescendant(labelElement, "numFmt");
    const flag = (name) =>
      firstChartDescendant(labelElement, name)?.getAttribute("val") === "1";
    return {
      showValue: flag("showVal"),
      showCategory: flag("showCatName"),
      showSeries: flag("showSerName"),
      showPercent: flag("showPercent"),
      numberFormat: format?.getAttribute("formatCode") || "General",
    };
  }

  function parseWorkbookChart(xmlText, workbook, sheetJs, fallbackSheetName) {
    const documentXml = new DOMParser().parseFromString(xmlText, "application/xml");
    if (firstChartDescendant(documentXml, "parsererror")) {
      throw new Error("An embedded chart definition is not valid XML.");
    }

    const plotArea = firstChartDescendant(documentXml, "plotArea");
    const chartTypes = [
      "barChart",
      "lineChart",
      "doughnutChart",
      "pieChart",
      "areaChart",
      "scatterChart",
      "radarChart",
      "bubbleChart",
    ];
    const chartTypeNodes = chartTypes.flatMap((name) =>
      chartDescendants(plotArea || documentXml, name)
    );
    const chartTypeNode = chartTypeNodes[0] || null;
    const typeName = chartTypeNode?.localName || "";
    const chartType = {
      barChart: "bar",
      lineChart: "line",
      doughnutChart: "doughnut",
      pieChart: "pie",
    }[typeName];
    const titleNode = firstChartDescendant(documentXml, "title");
    const title = titleNode
      ? chartDescendants(titleNode, "t").map((node) => node.textContent).join("").trim()
      : "";
    const legendNode = firstChartDescendant(documentXml, "legend");
    const legendPosition = legendNode
      ? firstChartDescendant(legendNode, "legendPos")?.getAttribute("val")
      : "";
    const axisFormat =
      firstChartDescendant(documentXml, "valAx") &&
      firstChartDescendant(firstChartDescendant(documentXml, "valAx"), "numFmt")
        ?.getAttribute("formatCode");
    const formulas = chartDescendants(documentXml, "f").map((node) => node.textContent);
    const sheetName =
      formulas.map(parseChartRange).find((range) => range)?.sheetName ||
      fallbackSheetName;
    const seriesNodes = chartTypeNode
      ? chartDescendants(chartTypeNode, "ser")
      : [];
    const series = seriesNodes.map((seriesNode) => {
      const txNode = firstChartDescendant(seriesNode, "tx");
      const txFormula = txNode && firstChartDescendant(txNode, "f")?.textContent;
      const cachedName = txNode && firstChartDescendant(txNode, "v")?.textContent;
      const nameRange = txFormula && readChartRange(txFormula, workbook, sheetJs);
      const name = cachedName || nameRange?.labels[0] || "";
      const categoryNode = firstChartDescendant(seriesNode, "cat");
      const valueNode = firstChartDescendant(seriesNode, "val");
      const categoryFormula =
        categoryNode && firstChartDescendant(categoryNode, "f")?.textContent;
      const valueFormula = valueNode && firstChartDescendant(valueNode, "f")?.textContent;
      const categories =
        categoryFormula && readChartRange(categoryFormula, workbook, sheetJs);
      const data = valueFormula && readChartRange(valueFormula, workbook, sheetJs);
      const dataLabelNode = firstChartDescendant(seriesNode, "dLbls");
      const chartLabels = firstChartDescendant(chartTypeNode, "dLbls");
      const labels = dataLabelNode
        ? chartLabelOptions(dataLabelNode)
        : chartLabels
          ? chartLabelOptions(chartLabels)
          : null;
      const values = data?.values.map((value) => Number(value));

      return {
        name,
        labels: categories?.labels || [],
        values: values || [],
        dataLabels: labels,
        labelNumberFormat:
          (dataLabelNode && firstChartDescendant(dataLabelNode, "numFmt")?.getAttribute("formatCode")) ||
          axisFormat ||
          "General",
        worksheetName: categories?.sheetName || data?.sheetName || sheetName,
        isValid:
          Boolean(categories && data) &&
          categories.values.length === data.values.length &&
          values.every(Number.isFinite),
      };
    });

    const barDirection =
      chartTypeNode && firstChartDescendant(chartTypeNode, "barDir")?.getAttribute("val");
    const grouping =
      chartTypeNode && firstChartDescendant(chartTypeNode, "grouping")?.getAttribute("val");
    const holeSize =
      chartTypeNode && firstChartDescendant(chartTypeNode, "holeSize")?.getAttribute("val");
    const seriesMarker =
      chartTypeNode && firstChartDescendant(chartTypeNode, "marker");
    const markerSymbol = seriesMarker && firstChartDescendant(seriesMarker, "symbol")?.getAttribute("val");
    const labelsNode = chartTypeNode && firstChartDescendant(chartTypeNode, "dLbls");
    const chartDataLabels = labelsNode ? chartLabelOptions(labelsNode) : null;
    const worksheetName = series[0]?.worksheetName || sheetName;
    const isSupported =
      chartTypeNodes.length === 1 &&
      Boolean(chartType) &&
      series.length > 0 &&
      series.every((item) => item.isValid);

    return {
      title,
      type: chartType || typeName,
      worksheetName,
      series,
      legend: Boolean(legendNode),
      legendPosition: { b: "bottom", t: "top", l: "left", r: "right" }[legendPosition] || "bottom",
      barDirection,
      grouping,
      holeSize: Number(holeSize) || 0,
      axisFormat: axisFormat || "General",
      markerSymbol,
      dataLabels: chartDataLabels,
      supported: isSupported,
    };
  }

  async function loadWorkbookCharts(workbookBytes, reportPath, dashboardAsset) {
    const zipLibrary = await loadZipJs();
    const archive = await zipLibrary.loadAsync(workbookBytes);
    const chartPaths = Object.keys(archive.files)
      .filter((path) => /^xl\/charts\/chart\d+\.xml$/i.test(path))
      .sort((first, second) =>
        Number(first.match(/chart(\d+)/i)[1]) - Number(second.match(/chart(\d+)/i)[1])
      );
    const result = {
      chartCount: chartPaths.length,
      charts: [],
      unsupportedSheets: new Set(),
    };
    if (!chartPaths.length) return result;

    const sheetJs = await loadSheetJs();
    const workbook = sheetJs.read(workbookBytes, {
      type: "array",
      cellNF: true,
      cellDates: true,
    });

    for (const chartPath of chartPaths) {
      const xmlText = await archive.file(chartPath).async("string");
      const chart = parseWorkbookChart(
        xmlText,
        workbook,
        sheetJs,
        dashboardAsset?.sheetName
      );
      if (chart.supported) {
        result.charts.push(chart);
      } else {
        result.unsupportedSheets.add(chart.worksheetName);
      }
    }

    return result;
  }

  function excelCellCoordinates(address) {
    const match = /^([A-Z]+)(\d+)$/i.exec(address);
    if (!match) return null;
    return { row: Number(match[2]), column: excelColumnNumber(match[1]) };
  }

  function excelColor(color) {
    if (!color || typeof color !== "object") return "";
    const argb = color.argb || color.rgb;
    return typeof argb === "string" && /^[0-9a-f]{6,8}$/i.test(argb)
      ? `#${argb.slice(-6)}`
      : "";
  }

  function excelNumberFormat(value, format) {
    const formatSections = String(format || "").split(";");
    const pattern =
      Number(value) < 0 && formatSections[1]
        ? formatSections[1]
        : formatSections[0];
    const decimalPattern = pattern.match(/\.([0#]+)/);
    const fractionDigits = decimalPattern ? decimalPattern[1].length : 0;
    const grouping = pattern.includes(",");
    const isNegativeParentheses =
      Number(value) < 0 && /\([^)]*[0#][^)]*\)/.test(pattern);
    const absoluteValue = Math.abs(Number(value));
    const usesPercent = pattern.includes("%");
    const currencySymbol = /[$£€¥]/.exec(pattern)?.[0];
    const numberValue = usesPercent ? absoluteValue * 100 : absoluteValue;
    const options = {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
      useGrouping: grouping,
    };

    let formatted;
    if (currencySymbol) {
      const currencyCodes = { "$": "USD", "£": "GBP", "€": "EUR", "¥": "JPY" };
      formatted = new Intl.NumberFormat("en-NZ", {
        ...options,
        style: "currency",
        currency: currencyCodes[currencySymbol],
        currencyDisplay: "narrowSymbol",
      }).format(numberValue);
    } else {
      formatted = new Intl.NumberFormat("en-NZ", options).format(numberValue);
    }

    if (usesPercent) formatted += "%";
    if (isNegativeParentheses) return `(${formatted})`;
    return Number(value) < 0 ? `-${formatted}` : formatted;
  }

  function excelDateFormat(value, format) {
    const pattern = String(format || "").toLowerCase();
    const hasTime = /[hs]/.test(pattern);
    const options = {
      year: /y{2,4}/.test(pattern) ? (/y{4}/.test(pattern) ? "numeric" : "2-digit") : undefined,
      month: /m{3,4}/.test(pattern)
        ? (/m{4}/.test(pattern) ? "long" : "short")
        : /m/.test(pattern)
          ? "numeric"
          : undefined,
      day: /d{2}/.test(pattern) ? "2-digit" : /d/.test(pattern) ? "numeric" : undefined,
      hour: hasTime ? "numeric" : undefined,
      minute: /m.*h|h.*m/.test(pattern) ? "2-digit" : undefined,
      second: /s/.test(pattern) ? "2-digit" : undefined,
    };
    Object.keys(options).forEach((key) => {
      if (options[key] === undefined) delete options[key];
    });
    return new Intl.DateTimeFormat("en-NZ", options).format(value);
  }

  function excelCellText(cell) {
    if (cell.reportFormattedText !== undefined) return cell.reportFormattedText;
    const value = cell.value;
    if (value === null || value === undefined) return "";

    if (value instanceof Date) return excelDateFormat(value, cell.numFmt);
    if (typeof value === "number" && cell.numFmt) {
      return excelNumberFormat(value, cell.numFmt);
    }
    if (typeof value === "object") {
      if ("text" in value) return value.text;
      if ("result" in value && value.result !== undefined) {
        if (typeof value.result === "number" && cell.numFmt) {
          return excelNumberFormat(value.result, cell.numFmt);
        }
        return String(value.result);
      }
      if ("hyperlink" in value) return value.text || value.hyperlink;
      if (Array.isArray(value.richText)) {
        return value.richText.map((item) => item.text || "").join("");
      }
      return "";
    }
    return String(value);
  }

  function applyExcelCellStyle(element, cell) {
    const style = cell.style || {};
    const font = style.font || {};
    const alignment = style.alignment || {};
    const fillColor = excelColor(style.fill?.fgColor);

    if (font.bold) element.style.fontWeight = "700";
    if (font.italic) element.style.fontStyle = "italic";
    if (font.underline) element.style.textDecoration = "underline";
    if (font.strike) element.style.textDecoration = "line-through";
    if (font.size) element.style.fontSize = `${font.size}pt`;
    if (font.name) element.style.fontFamily = `"${font.name.replace(/["\\]/g, "")}", Arial, sans-serif`;
    const fontColor = excelColor(font.color);
    if (fontColor) element.style.color = fontColor;
    if (fillColor && (style.fill?.type === "pattern" || style.fill?.patternType)) {
      element.style.backgroundColor = fillColor;
    }
    if (alignment.horizontal) element.style.textAlign = alignment.horizontal;
    if (alignment.vertical) element.style.verticalAlign = alignment.vertical;
    if (alignment.wrapText === false) element.style.whiteSpace = "nowrap";
    if (alignment.indent) element.style.paddingLeft = `${0.5 + alignment.indent * 1.25}rem`;

    const borderStyles = {
      thin: "1px solid",
      hair: "1px solid",
      medium: "2px solid",
      thick: "3px solid",
      double: "3px double",
      dashed: "1px dashed",
      dotted: "1px dotted",
      dashDot: "1px dashed",
      dashDotDot: "1px dotted",
      mediumDashed: "2px dashed",
      mediumDashDot: "2px dashed",
      mediumDashDotDot: "2px dotted",
      slantDashDot: "1px dashed",
    };
    ["top", "right", "bottom", "left"].forEach((side) => {
      const border = style.border?.[side];
      const cssBorder = border && borderStyles[border.style];
      if (cssBorder) {
        const color = excelColor(border.color) || "#c5ccd5";
        element.style[`border${side[0].toUpperCase()}${side.slice(1)}`] =
          `${cssBorder} ${color}`;
      }
    });
  }

  function chartPalette(reportPath) {
    if (reportPath.includes("Budget_vs_Actual")) {
      return ["#4F81BD", "#C0504D", "#70AD47"];
    }
    if (reportPath.includes("Sales_Analysis")) {
      return ["#176889", "#EC6B2D", "#D8B77B", "#101F35"];
    }
    return ["#14263D", "#D8A33D", "#176A8A", "#718096"];
  }

  function chartHasDataLabels(chart, seriesIndex) {
    const flags =
      chart.series[seriesIndex]?.dataLabels || chart.dataLabels || {};
    return (
      flags.showValue ||
      flags.showCategory ||
      flags.showSeries ||
      flags.showPercent
    );
  }

  function buildChartConfiguration(chart, reportPath, chartLibrary, labelsPlugin) {
    const palette = chartPalette(reportPath);
    const textColor =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--midnight-navy")
        .trim() || "#101F35";
    const isDoughnut = chart.type === "doughnut" || chart.type === "pie";
    const datasets = chart.series.map((series, seriesIndex) => {
      const color = palette[seriesIndex % palette.length];
      return {
        label: series.name,
        data: series.values,
        backgroundColor: isDoughnut
          ? series.values.map((_, index) => palette[index % palette.length])
          : chart.type === "line"
            ? "transparent"
            : color,
        borderColor: isDoughnut
          ? series.values.map((_, index) => palette[index % palette.length])
          : color,
        borderWidth: chart.type === "line" ? 3 : 1,
        pointRadius:
          chart.type === "line" && chart.markerSymbol === "none" ? 0 : 3,
        tension: 0,
        stack: chart.grouping?.includes("stacked") ? "chart-stack" : undefined,
      };
    });
    const dataLabelsOptions = labelsPlugin
      ? {
          color: isDoughnut ? "#ffffff" : textColor,
          font: { size: 10, weight: "700" },
          display: (context) =>
            chartHasDataLabels(chart, context.datasetIndex),
          formatter: (value, context) => {
            const flags =
              chart.series[context.datasetIndex]?.dataLabels ||
              chart.dataLabels ||
              {};
            const parts = [];
            if (flags.showSeries && chart.series[context.datasetIndex]?.name) {
              parts.push(chart.series[context.datasetIndex].name);
            }
            if (flags.showCategory) {
              parts.push(context.chart.data.labels[context.dataIndex] || "");
            }
            if (flags.showValue) {
              parts.push(
                excelNumberFormat(
                  value,
                  chart.series[context.datasetIndex]?.labelNumberFormat ||
                    chart.axisFormat
                )
              );
            }
            if (flags.showPercent) {
              const seriesValues =
                context.chart.data.datasets[context.datasetIndex].data;
              const total = seriesValues.reduce(
                (sum, current) => sum + Number(current || 0),
                0
              );
              if (total) {
                parts.push(
                  excelNumberFormat(
                    Number(value) / total,
                    flags.numberFormat || "0%"
                  )
                );
              }
            }
            return parts.filter(Boolean).join("\n");
          },
        }
      : undefined;
    const options = {
      responsive: true,
      maintainAspectRatio: true,
      animation: reduceMotion ? false : { duration: 250 },
      plugins: {
        title: {
          display: Boolean(chart.title),
          text: chart.title,
          color: textColor,
          font: { size: 12, weight: "700" },
        },
        legend: {
          display: chart.legend,
          position: chart.legendPosition,
          labels: { color: textColor },
          onClick: () => {},
        },
        tooltip: { enabled: true },
      },
    };

    if (dataLabelsOptions) options.plugins.datalabels = dataLabelsOptions;
    if (!isDoughnut) {
      const stacked = chart.grouping?.includes("stacked") || false;
      options.indexAxis =
        chart.type === "bar" && chart.barDirection === "bar" ? "y" : "x";
      options.scales = {
        x: {
          stacked,
          ticks: { color: textColor },
          grid: { display: false },
        },
        y: {
          stacked,
          ticks: {
            color: textColor,
            callback(value) {
              return chart.axisFormat && chart.axisFormat !== "General"
                ? excelNumberFormat(Number(value), chart.axisFormat)
                : new Intl.NumberFormat("en-NZ").format(Number(value));
            },
          },
          grid: { color: "rgb(51 65 85 / 14%)" },
        },
      };
    } else if (chart.type === "doughnut" && chart.holeSize) {
      options.cutout = `${chart.holeSize}%`;
    }

    return {
      type: chart.type,
      data: {
        labels: chart.series[0]?.labels || [],
        datasets,
      },
      options,
      plugins: labelsPlugin ? [labelsPlugin] : [],
    };
  }

  function addDashboardScreenshot(visuals, asset) {
    const figure = document.createElement("figure");
    figure.className = "report-dashboard-screenshot-figure";
    const frame = document.createElement("div");
    frame.className = "report-dashboard-screenshot-frame";
    const image = document.createElement("img");
    image.className = "report-dashboard-screenshot";
    image.src = asset.image;
    image.alt = asset.alt;
    image.loading = "lazy";
    image.decoding = "async";
    image.style.width = `${reportImageZoom}%`;
    image.addEventListener("error", () => {
      console.error(`Unable to load dashboard screenshot: ${asset.image}`);
      setReportStatus(
        "The dashboard screenshot could not be loaded. Check the image asset path.",
        true
      );
    });
    const caption = document.createElement("figcaption");
    caption.className = "report-dashboard-screenshot-caption";
    caption.textContent =
      "Existing project dashboard screenshot, shown for visual context. Workbook tables remain the report data source.";
    frame.append(image);
    figure.append(frame, caption);
    visuals.append(figure);
  }

  function renderWorksheet(
    workbook,
    worksheet,
    tabButtons,
    selectedIndex,
    reportPath,
    chartInfo,
    chartLibrary,
    labelsPlugin,
    dashboardAsset
  ) {
    if (!workbookViewport) return;

    reportChartInstances.forEach((chart) => chart.destroy());
    reportChartInstances = [];

    const panel = document.createElement("div");
    panel.id = `report-sheet-panel-${selectedIndex}`;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tabButtons[selectedIndex].id);
    panel.tabIndex = 0;
    panel.className = "report-workbook-sheet";

    const worksheetCharts = chartInfo.charts.filter(
      (chart) => chart.worksheetName === worksheet.name
    );
    const visuals = document.createElement("div");
    visuals.className = "report-dashboard-visuals";
    const chartRenderQueue = [];
    let screenshotNeeded =
      dashboardAsset?.sheetName === worksheet.name &&
      (chartInfo.chartCount === 0 ||
        chartInfo.unsupportedSheets.has(worksheet.name) ||
        worksheetCharts.length === 0);

    worksheetCharts.forEach((chart) => {
      const needsDataLabels = chart.series.some((_, index) =>
        chartHasDataLabels(chart, index)
      );
      if (!chartLibrary || (needsDataLabels && !labelsPlugin)) {
        screenshotNeeded = true;
        return;
      }

      const figure = document.createElement("figure");
      figure.className = "report-dashboard-chart";
      const canvas = document.createElement("canvas");
      const accessibleName =
        chart.title ||
        `${chart.type} chart: ${chart.series
          .map((series) => series.name)
          .filter(Boolean)
          .join(", ")}`;
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", accessibleName);
      figure.append(canvas);
      visuals.append(figure);
      chartRenderQueue.push({ canvas, chart });
    });

    if (screenshotNeeded && dashboardAsset) {
      addDashboardScreenshot(visuals, dashboardAsset);
    }

    const table = document.createElement("table");
    table.className = "report-workbook-table";
    table.setAttribute("aria-label", `${worksheet.name} worksheet`);
    const columnCount = Math.max(worksheet.actualColumnCount, 1);
    const rowCount = Math.max(worksheet.actualRowCount, 1);
    const merges = new Map();
    const coveredCells = new Set();
    let maxColumns = columnCount;
    let maxRows = rowCount;

    (worksheet.model.merges || []).forEach((mergeRange) => {
      const [startAddress, endAddress] = mergeRange.split(":");
      const start = excelCellCoordinates(startAddress);
      const end = excelCellCoordinates(endAddress);
      if (!start || !end) return;
      merges.set(`${start.row}:${start.column}`, {
        rowSpan: end.row - start.row + 1,
        columnSpan: end.column - start.column + 1,
      });
      maxRows = Math.max(maxRows, end.row);
      maxColumns = Math.max(maxColumns, end.column);
      for (let row = start.row; row <= end.row; row += 1) {
        for (let column = start.column; column <= end.column; column += 1) {
          if (row !== start.row || column !== start.column) {
            coveredCells.add(`${row}:${column}`);
          }
        }
      }
    });

    const columnGroup = document.createElement("colgroup");
    for (let columnNumber = 1; columnNumber <= maxColumns; columnNumber += 1) {
      const column = document.createElement("col");
      const width = worksheet.getColumn(columnNumber).width;
      if (width) column.style.width = `${width}ch`;
      columnGroup.append(column);
    }
    table.append(columnGroup);

    const tableBody = document.createElement("tbody");
    for (let rowNumber = 1; rowNumber <= maxRows; rowNumber += 1) {
      const row = worksheet.getRow(rowNumber);
      const tableRow = document.createElement("tr");
      if (row.height) tableRow.style.height = `${row.height * 1.333}px`;

      for (let columnNumber = 1; columnNumber <= maxColumns; columnNumber += 1) {
        const coordinate = `${rowNumber}:${columnNumber}`;
        if (coveredCells.has(coordinate)) continue;

        const cell = row.getCell(columnNumber);
        const tableCell = document.createElement("td");
        const merge = merges.get(coordinate);
        if (merge?.rowSpan > 1) tableCell.rowSpan = merge.rowSpan;
        if (merge?.columnSpan > 1) tableCell.colSpan = merge.columnSpan;
        tableCell.textContent = excelCellText(cell);
        if (cell.note) tableCell.title = String(cell.note);
        applyExcelCellStyle(tableCell, cell);
        tableRow.append(tableCell);
      }
      tableBody.append(tableRow);
    }

    table.append(tableBody);
    if (visuals.childElementCount) panel.append(visuals);
    panel.append(table);
    workbookViewport.replaceChildren(panel);
    workbookViewport.scrollTop = 0;
    workbookViewport.scrollLeft = 0;

    chartRenderQueue.forEach(({ canvas, chart }) => {
      try {
        reportChartInstances.push(
          new chartLibrary(
            canvas,
            buildChartConfiguration(
              chart,
              reportPath,
              chartLibrary,
              labelsPlugin
            )
          )
        );
      } catch (error) {
        console.warn("Unable to recreate an embedded workbook chart.", error);
        screenshotNeeded = true;
      }
    });

    if (
      screenshotNeeded &&
      dashboardAsset &&
      !visuals.querySelector(".report-dashboard-screenshot")
    ) {
      addDashboardScreenshot(visuals, dashboardAsset);
    }

    if (zoomControls) {
      zoomControls.hidden =
        activeReportTrigger?.dataset.reportType !== "pdf" &&
        !workbookViewport.querySelector(".report-dashboard-screenshot");
    }

    tabButtons.forEach((button, index) => {
      const selected = index === selectedIndex;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
  }

  function createSheetJsWorksheet(workbook, sheetName, sheetJs) {
    const sheet = workbook.Sheets[sheetName];
    const metadata = workbook.Workbook?.Sheets?.find((item) => item.name === sheetName);
    const range = sheet["!ref"]
      ? sheetJs.utils.decode_range(sheet["!ref"])
      : { e: { r: 0, c: 0 } };
    const merges = (sheet["!merges"] || []).map((merge) =>
      `${sheetJs.utils.encode_cell(merge.s)}:${sheetJs.utils.encode_cell(merge.e)}`
    );

    return {
      name: sheetName,
      state: metadata?.Hidden ? "hidden" : "visible",
      actualRowCount: range.e.r + 1,
      actualColumnCount: range.e.c + 1,
      model: { merges },
      getColumn(columnNumber) {
        const column = sheet["!cols"]?.[columnNumber - 1];
        return { width: column?.wch || column?.width };
      },
      getRow(rowNumber) {
        const row = sheet["!rows"]?.[rowNumber - 1];
        return {
          height: row?.hpt || (row?.hpx ? row.hpx / 1.333 : undefined),
          getCell(columnNumber) {
            const source = sheet[sheetJs.utils.encode_cell({
              r: rowNumber - 1,
              c: columnNumber - 1,
            })];
            return {
              value: source?.v,
              reportFormattedText: source?.w,
              numFmt: source?.z,
              style: source?.s || {},
              note: source?.c?.map((comment) => comment.t).join("\n"),
            };
          },
        };
      },
    };
  }

  function updateReportPageControls(pageNumber, pageCount) {
    activePdfPage = Math.min(Math.max(pageNumber, 1), pageCount);
    if (pageIndicator) pageIndicator.textContent = `Page ${activePdfPage} of ${pageCount}`;
    if (previousPageButton) previousPageButton.disabled = activePdfPage <= 1;
    if (nextPageButton) nextPageButton.disabled = activePdfPage >= pageCount;
  }

  async function renderReportPdf(path, requestedPage = 1) {
    const renderVersion = ++reportRenderVersion;
    if (!pdfViewport || !reportStatus) return;
    pdfViewport.replaceChildren();
    if (reportPdfObserver) reportPdfObserver.disconnect();
    reportPdfObserver = null;
    setReportStatus("Loading PDF report…");

    try {
      if (window.location.protocol === "file:") {
        throw new Error("Open this portfolio through a local or hosted web server to view reports.");
      }

      const pdfLibrary = await loadReportPdfJs();
      pdfLibrary.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

      if (!reportPdfLoadingTask) {
        reportPdfLoadingTask = pdfLibrary.getDocument(path);
      }
      reportPdfDocument = await reportPdfLoadingTask.promise;
      if (renderVersion !== reportRenderVersion || !reportViewer?.open) return;

      const pagesContainer = document.createElement("div");
      pagesContainer.className = "report-pdf-pages";
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const availableWidth = Math.max(280, pdfViewport.clientWidth - 48);
      const canvases = [];

      for (let pageNumber = 1; pageNumber <= reportPdfDocument.numPages; pageNumber += 1) {
        const page = await reportPdfDocument.getPage(pageNumber);
        if (renderVersion !== reportRenderVersion) return;

        const textContent = await page.getTextContent();
        if (renderVersion !== reportRenderVersion) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = Math.min(1.35, availableWidth / baseViewport.width);
        const viewport = page.getViewport({ scale: fitScale * (reportPdfZoom / 100) });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error(`Could not render PDF page ${pageNumber}.`);

        canvas.className = "report-pdf-page";
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", `${reportTitle?.textContent || "Report"} page ${pageNumber} of ${reportPdfDocument.numPages}`);
        canvas.width = Math.ceil(viewport.width * pixelRatio);
        canvas.height = Math.ceil(viewport.height * pixelRatio);
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;

        await page.render({
          canvasContext: context,
          viewport,
          transform: pixelRatio === 1 ? null : [pixelRatio, 0, 0, pixelRatio, 0, 0],
        }).promise;
        if (renderVersion !== reportRenderVersion) return;

        const accessibleText = document.createElement("span");
        accessibleText.className = "cv-document-accessible-text";
        accessibleText.textContent = textContent.items
          .map((item) => ("str" in item ? item.str : ""))
          .filter(Boolean)
          .join(" ");
        canvas.setAttribute("aria-describedby", `report-pdf-text-${pageNumber}`);
        accessibleText.id = `report-pdf-text-${pageNumber}`;
        pagesContainer.append(canvas, accessibleText);
        canvases.push(canvas);
      }

      pdfViewport.replaceChildren(pagesContainer);
      updateReportPageControls(requestedPage, reportPdfDocument.numPages);
      reportPdfObserver = new IntersectionObserver(
        (entries) => {
          const visiblePage = entries
            .filter((entry) => entry.isIntersecting)
            .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];
          if (!visiblePage) return;
          const pageNumber = canvases.indexOf(visiblePage.target) + 1;
          if (pageNumber > 0) updateReportPageControls(pageNumber, canvases.length);
        },
        { root: pdfViewport, threshold: [0.35, 0.6, 0.85] }
      );
      canvases.forEach((canvas) => reportPdfObserver.observe(canvas));
      if (canvases[requestedPage - 1]) {
        canvases[requestedPage - 1].scrollIntoView({ block: "start" });
      }
      setReportStatus();
    } catch (error) {
      if (renderVersion !== reportRenderVersion) return;
      console.error("Unable to render the portfolio PDF report.", error);
      reportPdfLoadingTask = null;
      reportPdfDocument = null;
      setReportStatus(
        window.location.protocol === "file:"
          ? "For browser security, open this portfolio through a local or hosted web server to view the report."
          : "The PDF report could not be loaded. Check the report file and your connection, then try again.",
        true
      );
    }
  }

  async function renderExcelReport(path) {
    const renderVersion = ++reportRenderVersion;
    if (!workbookTabs || !workbookViewport || !reportStatus) return;
    workbookTabs.replaceChildren();
    workbookViewport.replaceChildren();
    setReportStatus("Loading Excel workbook…");

    try {
      if (window.location.protocol === "file:") {
        throw new Error("Open this portfolio through a local or hosted web server to view reports.");
      }

      const response = await fetch(path);
      if (!response.ok) {
        throw new Error(`The workbook request returned HTTP ${response.status}.`);
      }
      const workbookBytes = new Uint8Array(await response.arrayBuffer());
      let workbook = null;
      let worksheets;
      try {
        const excelLibrary = await loadExcelJs();
        workbook = new excelLibrary.Workbook();
        await workbook.xlsx.load(workbookBytes);
        worksheets = workbook.worksheets;
      } catch (excelJsError) {
        console.warn(
          "ExcelJS could not parse this workbook; using the SheetJS compatibility parser.",
          excelJsError
        );
        const sheetJs = await loadSheetJs();
        workbook = sheetJs.read(workbookBytes, {
          type: "array",
          cellStyles: true,
          cellNF: true,
          cellDates: true,
        });
        worksheets = workbook.SheetNames.map((name) =>
          createSheetJsWorksheet(workbook, name, sheetJs)
        );
      }
      if (renderVersion !== reportRenderVersion || !reportViewer?.open) return;

      if (!worksheets.length) throw new Error("The workbook contains no worksheets.");

      const dashboardAsset = reportDashboardAssets[path] || null;
      let chartInfo = {
        chartCount: 0,
        charts: [],
        unsupportedSheets: new Set(),
      };
      try {
        chartInfo = await loadWorkbookCharts(
          workbookBytes,
          path,
          dashboardAsset
        );
      } catch (error) {
        console.warn(
          "Unable to inspect embedded workbook charts; using the dashboard screenshot fallback.",
          error
        );
        if (dashboardAsset) {
          chartInfo.unsupportedSheets.add(dashboardAsset.sheetName);
        }
      }

      let chartLibrary = null;
      let labelsPlugin = null;
      if (chartInfo.chartCount > 0) {
        try {
          chartLibrary = await loadChartJs();
          if (
            chartInfo.charts.some((chart) =>
              chart.series.some((_, index) =>
                chartHasDataLabels(chart, index)
              )
            )
          ) {
            labelsPlugin = await loadChartLabels();
          }
        } catch (error) {
          console.warn(
            "The chart renderer could not be loaded; using the dashboard screenshot fallback.",
            error
          );
        }
      }
      if (renderVersion !== reportRenderVersion || !reportViewer?.open) return;

      const tabButtons = worksheets.map((worksheet, index) => {
        const button = document.createElement("button");
        button.className = "report-sheet-tab";
        button.id = `report-sheet-tab-${index}`;
        button.type = "button";
        button.setAttribute("role", "tab");
        button.setAttribute("aria-controls", `report-sheet-panel-${index}`);
        button.setAttribute("aria-selected", String(index === 0));
        button.tabIndex = index === 0 ? 0 : -1;
        button.textContent = worksheet.state === "visible"
          ? worksheet.name
          : `${worksheet.name} (hidden)`;
        button.addEventListener("click", () => {
          renderWorksheet(
            workbook,
            worksheet,
            tabButtons,
            index,
            path,
            chartInfo,
            chartLibrary,
            labelsPlugin,
            dashboardAsset
          );
        });
        button.addEventListener("keydown", (event) => {
          const currentIndex = tabButtons.indexOf(button);
          let nextIndex = currentIndex;
          if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabButtons.length;
          if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabButtons.length) % tabButtons.length;
          if (event.key === "Home") nextIndex = 0;
          if (event.key === "End") nextIndex = tabButtons.length - 1;
          if (nextIndex === currentIndex) return;
          event.preventDefault();
          tabButtons[nextIndex].focus();
          tabButtons[nextIndex].click();
        });
        workbookTabs.append(button);
        return button;
      });

      renderWorksheet(
        workbook,
        worksheets[0],
        tabButtons,
        0,
        path,
        chartInfo,
        chartLibrary,
        labelsPlugin,
        dashboardAsset
      );
      setReportStatus();
    } catch (error) {
      if (renderVersion !== reportRenderVersion) return;
      console.error("Unable to render the portfolio Excel report.", error);
      setReportStatus(
        window.location.protocol === "file:"
          ? "For browser security, open this portfolio through a local or hosted web server to view the report."
          : "The Excel report could not be loaded. Check the report file and your connection, then try again.",
        true
      );
    }
  }

  function openReportViewer(trigger) {
    if (
      !reportViewer ||
      !reportTitle ||
      !reportClose ||
      !workbookRegion ||
      !pdfRegion ||
      !pageControls ||
      !zoomControls
    ) return;

    activeReportTrigger = trigger;
    reportTitle.textContent = trigger.dataset.reportTitle || "Portfolio report";
    reportRenderVersion += 1;
    reportPdfLoadingTask = null;
    reportPdfDocument = null;
    reportPdfZoom = 100;
    reportImageZoom = 100;
    activePdfPage = 1;
    if (zoomLevel) zoomLevel.textContent = "100%";
    reportChartInstances.forEach((chart) => chart.destroy());
    reportChartInstances = [];
    setReportStatus();

    const isPdf = trigger.dataset.reportType === "pdf";
    workbookRegion.hidden = isPdf;
    pdfRegion.hidden = !isPdf;
    pageControls.hidden = !isPdf;
    zoomControls.hidden = !isPdf;
    reportViewer.querySelector("#report-viewer-help").textContent = isPdf
      ? "Illustrative portfolio project using sample business data. Use page controls, scroll or zoom. PDF rendered in a read-only viewer."
      : "Illustrative portfolio project using sample business data. Dashboard charts are rebuilt from workbook cells where supported; otherwise a full-size project screenshot appears in that worksheet. Use zoom controls on screenshots. Chart styling and some advanced Excel formatting may differ. Read-only.";
    reportViewer.showModal();
    reportClose.focus();

    if (isPdf) {
      renderReportPdf(trigger.dataset.reportPath);
    } else {
      renderExcelReport(trigger.dataset.reportPath);
    }
  }

  function closeReportViewer() {
    if (!reportViewer?.open) return;
    reportViewer.close();
  }

  function updateReportZoom(nextZoom) {
    const activeReport = activeReportTrigger;
    if (activeReport?.dataset.reportType === "pdf") {
      reportPdfZoom = Math.min(200, Math.max(60, nextZoom));
      if (zoomLevel) zoomLevel.textContent = `${reportPdfZoom}%`;
      if (reportViewer?.open) {
        renderReportPdf(activeReport.dataset.reportPath, activePdfPage);
      }
      return;
    }

    reportImageZoom = Math.min(200, Math.max(60, nextZoom));
    if (zoomLevel) zoomLevel.textContent = `${reportImageZoom}%`;
    workbookViewport
      ?.querySelectorAll(".report-dashboard-screenshot")
      .forEach((image) => {
        image.style.width = `${reportImageZoom}%`;
      });
  }

  reportTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => openReportViewer(trigger));
  });

  if (reportViewer && reportClose) {
    reportClose.addEventListener("click", closeReportViewer);
    reportViewer.addEventListener("click", (event) => {
      if (event.target === reportViewer) closeReportViewer();
    });
    reportViewer.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeReportViewer();
    });
    reportViewer.addEventListener("close", () => {
      reportRenderVersion += 1;
      if (reportPdfObserver) reportPdfObserver.disconnect();
      reportPdfObserver = null;
      reportChartInstances.forEach((chart) => chart.destroy());
      reportChartInstances = [];
      workbookTabs?.replaceChildren();
      workbookViewport?.replaceChildren();
      pdfViewport?.replaceChildren();
      setReportStatus();
      if (document.fullscreenElement === reportViewerShell) {
        document.exitFullscreen().catch((error) => {
          console.error("Unable to leave report full-screen mode.", error);
        });
      }
      activeReportTrigger?.focus();
      activeReportTrigger = null;
    });
    reportViewer.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeReportViewer();
      }
    });
  }

  previousPageButton?.addEventListener("click", () => {
    if (reportPdfDocument && activePdfPage > 1) {
      pdfViewport
        ?.querySelectorAll(".report-pdf-page")[activePdfPage - 2]
        ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      updateReportPageControls(activePdfPage - 1, reportPdfDocument.numPages);
    }
  });

  nextPageButton?.addEventListener("click", () => {
    if (reportPdfDocument && activePdfPage < reportPdfDocument.numPages) {
      pdfViewport
        ?.querySelectorAll(".report-pdf-page")[activePdfPage]
        ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      updateReportPageControls(activePdfPage + 1, reportPdfDocument.numPages);
    }
  });

  zoomOutButton?.addEventListener("click", () => updateReportZoom(reportPdfZoom - 20));
  zoomInButton?.addEventListener("click", () => updateReportZoom(reportPdfZoom + 20));
  zoomResetButton?.addEventListener("click", () => updateReportZoom(100));

  fullscreenButton?.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === reportViewerShell) {
        await document.exitFullscreen();
      } else if (reportViewerShell?.requestFullscreen) {
        await reportViewerShell.requestFullscreen();
      } else {
        throw new Error("Full-screen viewing is not supported by this browser.");
      }
    } catch (error) {
      console.error("Unable to change report full-screen mode.", error);
      setReportStatus("Full-screen viewing is not available in this browser.", true);
    }
  });

  document.addEventListener("fullscreenchange", () => {
    const isFullscreen = document.fullscreenElement === reportViewerShell;
    if (fullscreenButton) {
      fullscreenButton.textContent = isFullscreen ? "Exit full screen" : "Full screen";
      fullscreenButton.setAttribute(
        "aria-label",
        isFullscreen ? "Exit full screen" : "Enter full screen"
      );
    }
  });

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

          const cvPreviewPixelRatio = Math.max(pixelRatio, 2.5);
canvas.className = "cv-document-page";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", `CV page ${pageNumber} of ${cvPdfDocument.numPages}`);
          canvas.setAttribute("aria-describedby", `cv-page-text-${pageNumber}`);
          canvas.width = Math.ceil(viewport.width * cvPreviewPixelRatio);
          canvas.height = Math.ceil(viewport.height * cvPreviewPixelRatio);
          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;

          await page.render({
            canvasContext: context,
            viewport,
            transform: cvPreviewPixelRatio === 1 ? null : [cvPreviewPixelRatio, 0, 0, cvPreviewPixelRatio, 0, 0],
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
