const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const revealItems = document.querySelectorAll(".reveal");
const counterItems = document.querySelectorAll("[data-count]");

const stackTrack = document.querySelector(".stack-track");
const stackLabel = document.querySelector(".card-bottom strong");
const adminTriggers = document.querySelectorAll("[data-open-admin]");
const adminModal = document.querySelector("[data-admin-modal]");
const adminLoginForm = document.querySelector("[data-admin-login]");
const adminMessage = document.querySelector("[data-admin-message]");
const adminCloseButtons = document.querySelectorAll("[data-admin-close]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";
const ADMIN_SESSION_KEY = "portfolio-admin-session";
const ADMIN_PAGE_URL = "admin.html";
const THEME_STORAGE_KEY = "portfolio-theme";
const TEXT_COLOR_STORAGE_KEY = "portfolio-text-color";
const PROJECTS_STORAGE_KEY = "portfolio-projects";
const projectsContainer = document.querySelector("[data-projects-container]");

const defaultProjects = [
  {
    title: "Portfolio sayti",
    description: "Premium shaxsiy brend sahifasi, ochilish animatsiyalari va ishonchli chaqiriq oqimi bilan.",
    url: "#"
  },
  {
    title: "SaaS landing",
    description: "Mahsulot qiymatini tez ko'rsatadigan, backend integratsiyaga tayyor animatsiyali sahifa.",
    url: "#"
  },
  {
    title: "Biznes platforma",
    description: "Boshqaruv paneli, autentifikatsiya va ma'lumotlar oqimi bilan ishlaydigan to'liq loyiha ko'rinishi.",
    url: "#"
  },
  {
    title: "Yangi loyiha",
    description: "Bu joyga admin panel orqali to'rtinchi loyihangiz ulanadi.",
    url: "#"
  },
  {
    title: "Yangi loyiha",
    description: "Bu joyga admin panel orqali beshinchi loyihangiz ulanadi.",
    url: "#"
  },
  {
    title: "Yangi loyiha",
    description: "Bu joyga admin panel orqali oltinchi loyihangiz ulanadi.",
    url: "#"
  }
];

const hexToRgb = (hex) => {
  const normalized = hex.replace("#", "");
  const value = normalized.length === 3
    ? normalized.split("").map((char) => char + char).join("")
    : normalized;

  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);

  return { r, g, b };
};

const mixWithWhite = (hex, ratio = 0.35) => {
  const { r, g, b } = hexToRgb(hex);
  const mix = (channel) => Math.round(channel + (255 - channel) * ratio);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
};

const applyTextColor = (hex) => {
  if (!hex) {
    document.documentElement.style.removeProperty("--text");
    document.documentElement.style.removeProperty("--muted");
    document.documentElement.style.removeProperty("--label-text");
    document.documentElement.style.removeProperty("--field-text");
    document.documentElement.style.removeProperty("--message-text");
    document.documentElement.style.removeProperty("--button-text");
    return;
  }

  const soft = mixWithWhite(hex, 0.26);
  const softer = mixWithWhite(hex, 0.38);

  document.documentElement.style.setProperty("--text", hex);
  document.documentElement.style.setProperty("--muted", soft);
  document.documentElement.style.setProperty("--label-text", soft);
  document.documentElement.style.setProperty("--field-text", softer);
  document.documentElement.style.setProperty("--message-text", soft);
  document.documentElement.style.setProperty("--button-text", hex);
};

const applyTheme = (theme) => {
  document.body.dataset.theme = theme;

  if (themeToggle) {
    themeToggle.textContent = theme === "light" ? "Dark" : "Brown";
    themeToggle.setAttribute("aria-label", theme === "light" ? "Dark temaga o'tish" : "Brown temaga o'tish");
  }
};

const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "dark";
applyTheme(savedTheme);
applyTextColor(localStorage.getItem(TEXT_COLOR_STORAGE_KEY));

if (projectsContainer) {
  let projects = defaultProjects;

  try {
    const storedProjects = JSON.parse(localStorage.getItem(PROJECTS_STORAGE_KEY) || "null");

    if (Array.isArray(storedProjects) && storedProjects.length) {
      projects = storedProjects.slice(0, 6);
    }
  } catch (error) {
    projects = defaultProjects;
  }

  projectsContainer.innerHTML = projects.map((project, index) => `
    <article class="work-card">
      <span>${String(index + 1).padStart(2, "0")}</span>
      <h3>${project.title}</h3>
      <p>${project.description}</p>
      <a class="work-link" href="${project.url || "#"}" target="_blank" rel="noreferrer">Ko'rish</a>
    </article>
  `).join("");
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    applyTheme(nextTheme);
  });
}

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

if (revealItems.length) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  revealItems.forEach((item) => {
    revealObserver.observe(item);
  });
}

if (counterItems.length) {
  const animateCounter = (element) => {
    const target = Number(element.dataset.count || 0);
    const suffix = element.textContent.replace(/[0-9]/g, "");
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      element.textContent = `${current}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.7 }
  );

  counterItems.forEach((item) => {
    counterObserver.observe(item);
  });
}



if (stackTrack) {
  const syncMarquee = () => {
    const firstGroup = stackTrack.querySelector(".stack-group");

    if (!firstGroup) {
      return;
    }

    const groupWidth = firstGroup.getBoundingClientRect().width;
    const duration = Math.max(groupWidth / 90, 12);

    stackTrack.style.setProperty("--marquee-distance", `${groupWidth}px`);
    stackTrack.style.setProperty("--marquee-duration", `${duration}s`);
  };

  syncMarquee();
  window.addEventListener("resize", syncMarquee);
}

if (stackLabel) {
  stackLabel.textContent = "HTML, CSS va JavaScript";
}

const openAdminModal = () => {
  if (!adminModal) {
    return;
  }

  adminModal.hidden = false;
  document.body.style.overflow = "hidden";
};

const closeAdminModal = () => {
  if (!adminModal) {
    return;
  }

  adminModal.hidden = true;
  document.body.style.overflow = "";
};

if (adminTriggers.length) {
  adminTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();

      if (localStorage.getItem(ADMIN_SESSION_KEY) === "active") {
        window.location.href = ADMIN_PAGE_URL;
        return;
      }

      openAdminModal();
    });
  });
}

if (adminCloseButtons.length) {
  adminCloseButtons.forEach((button) => {
    button.addEventListener("click", closeAdminModal);
  });
}

if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(adminLoginForm);
    const username = String(formData.get("username") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "").trim();

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      localStorage.setItem(ADMIN_SESSION_KEY, "active");

      if (adminMessage) {
        adminMessage.textContent = "";
      }

      adminLoginForm.reset();
      window.location.href = ADMIN_PAGE_URL;
      return;
    }

    if (adminMessage) {
      adminMessage.textContent = "Login yoki parol noto'g'ri.";
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && adminModal && !adminModal.hidden) {
    closeAdminModal();
  }
});
const MESSAGES_STORAGE_KEY = "portfolio-messages";
const contactForm = document.querySelector(".contact-form-card");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) return;

    let messages = [];
    try {
      messages = JSON.parse(localStorage.getItem(MESSAGES_STORAGE_KEY) || "[]");
    } catch (e) { messages = []; }

    messages.unshift({
      id: Date.now(),
      name,
      email,
      message,
      date: new Date().toLocaleString("uz-UZ")
    });

    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
    contactForm.reset();

    // Yuborildi xabari
    const btn = contactForm.querySelector("[type=submit]");
    const original = btn.textContent;
    btn.textContent = "Yuborildi ✓";
    btn.disabled = true;
    setTimeout(() => { btn.textContent = original; btn.disabled = false; }, 3000);
  });
}