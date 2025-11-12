const rootElement = document.documentElement;
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = themeToggle?.querySelector(".theme-toggle__icon");
const scrollTopButton = document.getElementById("scrollTop");
const contactForm = document.getElementById("contactForm");
const successMessage = document.getElementById("formSuccess");
const header = document.querySelector(".header");
const navLinks = Array.from(document.querySelectorAll(".nav__link"));
const sections = Array.from(document.querySelectorAll("main section[id]"));

const THEME_STORAGE_KEY = "portfolio-theme";

const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme(theme) {
  const isDark = theme === "dark";
  rootElement.classList.toggle("dark", isDark);
  if (themeIcon) {
    themeIcon.textContent = isDark ? "🌙" : "☀️";
  }
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

function getStoredTheme() {
  return localStorage.getItem(THEME_STORAGE_KEY);
}

function resolveInitialTheme() {
  const storedTheme = getStoredTheme();
  if (storedTheme) {
    applyTheme(storedTheme);
    return;
  }
  applyTheme(prefersDark.matches ? "dark" : "light");
}

function toggleTheme() {
  const isCurrentlyDark = rootElement.classList.contains("dark");
  applyTheme(isCurrentlyDark ? "light" : "dark");
}

function handleNavToggle() {
  const isOpen = navMenu?.classList.toggle("nav__menu--open");
  navToggle?.setAttribute("aria-expanded", Boolean(isOpen).toString());
}

function closeMobileMenu() {
  if (!navMenu || !navToggle) return;
  navMenu.classList.remove("nav__menu--open");
  navToggle.setAttribute("aria-expanded", "false");
}

function setActiveNavigation(sectionId) {
  navLinks.forEach((link) => {
    const matches = link.getAttribute("href") === `#${sectionId}`;
    link.classList.toggle("nav__link--active", matches);
  });
}

function handleScroll() {
  const scrollThreshold = window.innerHeight * 0.4;
  if (scrollTopButton) {
    if (window.scrollY > scrollThreshold) {
      scrollTopButton.classList.add("scroll-top--visible");
    } else {
      scrollTopButton.classList.remove("scroll-top--visible");
    }
  }
  header?.classList.toggle("header--scrolled", window.scrollY > 16);
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setCurrentYear() {
  const yearElement = document.getElementById("currentYear");
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear().toString();
  }
}

function validateFormField(field) {
  const errorElement = contactForm?.querySelector(`[data-error-for="${field.name}"]`);
  if (!errorElement) return true;

  if (!field.value.trim()) {
    errorElement.textContent = "Este campo es obligatorio.";
    return false;
  }

  if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
    errorElement.textContent = "Ingresa un correo electrónico válido.";
    return false;
  }

  errorElement.textContent = "";
  return true;
}

function handleFormSubmit(event) {
  event.preventDefault();
  if (!contactForm) return;

  const fields = Array.from(contactForm.elements).filter(
    (element) => element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement,
  );
  const isValid = fields.every((field) => validateFormField(field));

  if (isValid) {
    if (successMessage) {
      successMessage.textContent = "¡Gracias por tu mensaje! Me comunicaré contigo pronto.";
    }
    contactForm.reset();
  } else if (successMessage) {
    successMessage.textContent = "";
  }
}

function handleClickOutside(event) {
  if (!navMenu || !navToggle) return;
  const isMenuOpen = navMenu.classList.contains("nav__menu--open");
  if (!isMenuOpen) return;
  if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
    closeMobileMenu();
  }
}

function handleKeydown(event) {
  if (event.key === "Escape") {
    closeMobileMenu();
  }
}

function initializeSectionObserver() {
  if (!sections.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNavigation(entry.target.id);
        }
      });
    },
    {
      threshold: 0.55,
    },
  );
  sections.forEach((section) => observer.observe(section));
}

function initializeEventListeners() {
  navToggle?.addEventListener("click", handleNavToggle);
  navMenu?.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  themeToggle?.addEventListener("click", toggleTheme);
  prefersDark.addEventListener("change", (event) => {
    applyTheme(event.matches ? "dark" : "light");
  });

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("keydown", handleKeydown);
  document.addEventListener("click", handleClickOutside);
  scrollTopButton?.addEventListener("click", scrollToTop);

  if (contactForm) {
    contactForm.addEventListener("submit", handleFormSubmit);
    contactForm.querySelectorAll("input, textarea").forEach((field) => {
      field.addEventListener("blur", () => validateFormField(field));
    });
  }
}

resolveInitialTheme();
initializeSectionObserver();
initializeEventListeners();
setCurrentYear();
handleScroll();
