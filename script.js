document.addEventListener("DOMContentLoaded", () => {
  // 1. HAMBURGER MENU TOGGLE
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.querySelector("nav ul");
  const links = document.querySelectorAll("nav ul a");

  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      navLinks.classList.toggle("active");
    });

    links.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
      });
    });

    document.addEventListener("click", (e) => {
      if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
        navLinks.classList.remove("active");
      }
    });
  }

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navLinks.classList.add("scrolled");
    } else {
      navLinks.classList.remove("scrolled");
    }
  });

  // 2. NAVBAR SCROLLED & THEME SWITCHER
  const navContainer = document.querySelector(".nav-container");
  const navbarA = document.querySelectorAll("nav ul li a");
  const sections = document.querySelectorAll("section");

  window.addEventListener("scroll", () => {
    const scrollPosition = window.scrollY;

    if (scrollPosition > 50) {
      if (navContainer) navContainer.classList.add("scrolled");
      navbarA.forEach((link) => link.classList.add("scrolled"));
    } else {
      if (navContainer) {
        navContainer.classList.remove("scrolled");
        navContainer.classList.remove("nav-light", "nav-dark");
      }
      navbarA.forEach((link) => link.classList.remove("scrolled"));
    }
  });

  // 3. INTERSECTION OBSERVER
  const observerOptions = {
    root: null,
    rootMargin: "-5% 0px -90% 0px",
    threshold: 0,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && window.scrollY > 50) {
        const theme = entry.target.getAttribute("data-theme");

        if (navContainer) {
          navContainer.classList.remove("nav-light", "nav-dark");
          if (theme) {
            navContainer.classList.add(`nav-${theme}`);
          }
        }
      }
    });
  }, observerOptions);

  sections.forEach((section) => {
    observer.observe(section);
  });

  // DEV TOOL DISABLE
  document.addEventListener("contextmenu", function (e) {
    e.preventDefault();
  });

  document.addEventListener("keydown", function (e) {
    if (
      e.key === "F12" ||
      (e.ctrlKey &&
        e.shiftKey &&
        (e.key === "I" || e.key === "J" || e.key === "C")) ||
      (e.ctrlKey && e.key === "U")
    ) {
      e.preventDefault();
      alert("Inspeksi elemen dinonaktifkan!");
    }
  });
});

// 4. TOGGLE PORTFOLIO
const toggleBtn = document.getElementById("toggle-portfolio");
const portfolioMore = document.getElementById("portfolio-more");

if (toggleBtn && portfolioMore) {
  toggleBtn.addEventListener("click", () => {
    const isOpen = portfolioMore.classList.toggle("open");
    portfolioMore.inert = !isOpen;
    toggleBtn.setAttribute("aria-expanded", isOpen);
    toggleBtn.textContent = isOpen
      ? "Tampilkan Lebih Sedikit"
      : "Tampilkan Lebih Banyak";

    // Saat ditutup, kembali ke awal section portfolio
    if (!isOpen) {
      document.getElementById("work").scrollIntoView({ behavior: "smooth" });
    }
  });
}

// 5. LIGHTBOX (hanya untuk .lightbox-group)
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lightbox-img");
const lbCaption = document.getElementById("lightbox-caption");
const lbCount = document.getElementById("lightbox-count");
const lbLink = document.getElementById("lightbox-link");
const lbClose = document.getElementById("lightbox-close");
const lbPrev = document.getElementById("lightbox-prev");
const lbNext = document.getElementById("lightbox-next");

if (lightbox) {
  let slides = [];
  let currentIndex = 0;
  let lastFocused = null;

  // Susun slide dari daftar kartu yang diberikan
  const buildSlides = (cards) => {
    const list = [];
    cards.forEach((card) => {
      const img = card.querySelector("img");
      if (!img) return;
      const title = card.querySelector("h3")?.textContent ?? "";
      const extra = (card.dataset.images || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const sources = extra.length
        ? extra
        : [img.dataset.full || img.getAttribute("src")];
      sources.forEach((src) => list.push({ src, alt: img.alt, title, card }));
    });
    return list;
  };

  const showSlide = (index) => {
    currentIndex = (index + slides.length) % slides.length;
    const slide = slides[currentIndex];

    lbImg.src = slide.src;
    lbImg.alt = slide.alt;
    lbCaption.textContent = slide.title;
    lbCount.textContent =
      slides.length > 1 ? `${currentIndex + 1} / ${slides.length}` : "";

    const link = slide.card.querySelector("a");
    if (link && link.href) {
      lbLink.href = link.href;
      lbLink.style.display = "";
    } else {
      lbLink.style.display = "none";
    }

    const single = slides.length <= 1;
    lbPrev.style.display = single ? "none" : "";
    lbNext.style.display = single ? "none" : "";
  };

  const openLightbox = (group, card) => {
    // Kartu dengan data-images = album sendiri (hanya gambar kartu itu)
    // Kartu tanpa data-images = galeri bersama satu grup
    const cards = card.dataset.images
      ? [card]
      : group.querySelectorAll(".portfolio-card");

    slides = buildSlides(cards);
    if (!slides.length) return;

    lastFocused = document.activeElement;
    showSlide(slides.findIndex((s) => s.card === card));
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    lbClose.focus();
  };
  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    if (lastFocused) lastFocused.focus();
  };

  // Hanya gambar di dalam .lightbox-group yang membuka lightbox
  document.addEventListener("click", (e) => {
    const img = e.target.closest(".lightbox-group .portfolio-card img");
    if (!img) return;

    e.preventDefault();
    openLightbox(
      img.closest(".lightbox-group"),
      img.closest(".portfolio-card"),
    );
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => showSlide(currentIndex - 1));
  lbNext.addEventListener("click", () => showSlide(currentIndex + 1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showSlide(currentIndex - 1);
    if (e.key === "ArrowRight") showSlide(currentIndex + 1);
  });
}
