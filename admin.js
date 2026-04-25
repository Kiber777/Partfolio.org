const adminPanel = document.querySelector(".admin-page-panel");
const adminNotes = document.querySelector("[data-admin-notes]");
const adminSave = document.querySelector("[data-admin-save]");
const adminMessage = document.querySelector("[data-admin-message]");
const adminLogout = document.querySelector("[data-admin-logout]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const colorOptions = document.querySelectorAll("[data-color-value]");
const colorSave = document.querySelector("[data-color-save]");
const colorMessage = document.querySelector("[data-color-message]");
const colorModal = document.querySelector("[data-color-modal]");
const colorModalOpen = document.querySelector("[data-open-color-modal]");
const colorModalClose = document.querySelectorAll("[data-close-color-modal]");
const projectTitle = document.querySelector('[data-project-field="title"]');
const projectUrl = document.querySelector('[data-project-field="url"]');
const projectDescription = document.querySelector('[data-project-field="description"]');
const projectAddButton = document.querySelector("[data-project-add]");
const projectList = document.querySelector("[data-project-list]");
const projectMessage = document.querySelector('[data-section-message="projects"]');

const ADMIN_SESSION_KEY = "portfolio-admin-session";
const ADMIN_NOTES_KEY = "portfolio-admin-notes";
const ADMIN_LOGIN_PAGE = "index.html";
const THEME_STORAGE_KEY = "portfolio-theme";
const TEXT_COLOR_STORAGE_KEY = "portfolio-text-color";
const PROJECTS_STORAGE_KEY = "portfolio-projects";
const MAX_PROJECTS = 6;

const defaultProjects = [];

let selectedColor = localStorage.getItem(TEXT_COLOR_STORAGE_KEY) || "#f8efe8";
let projects = readProjects();

function readProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);

    if (!raw) {
      return [...defaultProjects];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed.slice(0, MAX_PROJECTS) : [...defaultProjects];
  } catch (error) {
    return [...defaultProjects];
  }
}

function saveProjects() {
  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects.slice(0, MAX_PROJECTS)));
}

function renderProjects() {
  if (!projectList) {
    return;
  }

  projectList.innerHTML = "";

  projects.slice(0, MAX_PROJECTS).forEach((project, index) => {
    const item = document.createElement("article");
    item.className = "admin-project-item";
    item.innerHTML = `
      <div>
        <strong>${String(index + 1).padStart(2, "0")}. ${project.title}</strong>
        <p>${project.description}</p>
        <p>${project.url}</p>
      </div>
      <button class="admin-project-remove" type="button" data-project-remove="${index}">O'chirish</button>
    `;
    projectList.appendChild(item);
  });
}

function clearProjectInputs() {
  if (projectTitle) {
    projectTitle.value = "";
  }

  if (projectUrl) {
    projectUrl.value = "";
  }

  if (projectDescription) {
    projectDescription.value = "";
  }
}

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

const syncActiveColor = () => {
  colorOptions.forEach((option) => {
    option.classList.toggle("is-active", option.dataset.colorValue === selectedColor);
  });
};

const openColorModal = () => {
  if (!colorModal) {
    return;
  }

  colorModal.hidden = false;
  document.body.style.overflow = "hidden";
};

const closeColorModal = () => {
  if (!colorModal) {
    return;
  }

  colorModal.hidden = true;
  document.body.style.overflow = "";
};

const applyTheme = (theme) => {
  document.body.dataset.theme = theme;

  if (themeToggle) {
    themeToggle.textContent = theme === "light" ? "Dark" : "Brown";
    themeToggle.setAttribute("aria-label", theme === "light" ? "Dark temaga o'tish" : "Brown temaga o'tish");
  }
};

if (localStorage.getItem(ADMIN_SESSION_KEY) !== "active") {
  window.location.href = ADMIN_LOGIN_PAGE;
}

applyTheme(localStorage.getItem(THEME_STORAGE_KEY) || "dark");
applyTextColor(selectedColor);
syncActiveColor();
renderProjects();

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    applyTheme(nextTheme);
  });
}

if (colorModalOpen) {
  colorModalOpen.addEventListener("click", openColorModal);
}

if (colorModalClose.length) {
  colorModalClose.forEach((item) => {
    item.addEventListener("click", closeColorModal);
  });
}

if (colorOptions.length) {
  colorOptions.forEach((option) => {
    option.addEventListener("click", () => {
      selectedColor = option.dataset.colorValue || selectedColor;
      applyTextColor(selectedColor);
      syncActiveColor();

      if (colorMessage) {
        colorMessage.textContent = "";
      }
    });
  });
}

if (colorSave) {
  colorSave.addEventListener("click", () => {
    localStorage.setItem(TEXT_COLOR_STORAGE_KEY, selectedColor);

    if (colorMessage) {
      colorMessage.textContent = "Rang saqlandi.";
    }

    closeColorModal();
  });
}

if (projectAddButton) {
  projectAddButton.addEventListener("click", () => {
    const title = projectTitle ? projectTitle.value.trim() : "";
    const url = projectUrl ? projectUrl.value.trim() : "";
    const description = projectDescription ? projectDescription.value.trim() : "";

    if (!title || !url || !description) {
      if (projectMessage) {
        projectMessage.textContent = "Nom, tavsif va linkni to'ldiring.";
      }
      return;
    }

    if (projects.length >= MAX_PROJECTS) {
      if (projectMessage) {
        projectMessage.textContent = "Ko'pi bilan 6 ta loyiha qo'shish mumkin.";
      }
      return;
    }

    projects.push({ title, url, description });
    saveProjects();
    renderProjects();
    clearProjectInputs();

    if (projectMessage) {
      projectMessage.textContent = "Loyiha bosh sahifaga qo'shildi.";
    }
  });
}

if (projectList) {
  projectList.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-project-remove]");

    if (!removeButton) {
      return;
    }

    const index = Number(removeButton.dataset.projectRemove);
    projects = projects.filter((_, projectIndex) => projectIndex !== index);
    saveProjects();
    renderProjects();

    if (projectMessage) {
      projectMessage.textContent = "Loyiha o'chirildi.";
    }
  });
}



if (adminNotes) {
  const savedNotes = localStorage.getItem(ADMIN_NOTES_KEY);

  if (savedNotes) {
    adminNotes.value = savedNotes;
  }
}

if (adminSave && adminNotes) {
  adminSave.addEventListener("click", () => {
    localStorage.setItem(ADMIN_NOTES_KEY, adminNotes.value);

    if (adminMessage) {
      adminMessage.textContent = "Eslatmalar saqlandi.";
    }
  });
}

if (adminLogout) {
  adminLogout.addEventListener("click", () => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    window.location.href = ADMIN_LOGIN_PAGE;
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && colorModal && !colorModal.hidden) {
    closeColorModal();
  }
});

// ── Xabarlar qutisi ───────────────────────────────────────────────
const MESSAGES_STORAGE_KEY = "portfolio-messages";
const messagesBox = document.querySelector("[data-messages-box]");

function readMessages() {
  try {
    return JSON.parse(localStorage.getItem(MESSAGES_STORAGE_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

function renderMessages() {
  if (!messagesBox) return;
  const messages = readMessages();

  if (messages.length === 0) {
    messagesBox.innerHTML = `<p style="opacity:0.45;font-size:0.88em;padding:8px 0;">Hali xabar yo'q.</p>`;
    return;
  }

  messagesBox.innerHTML = messages.map((msg) => `
    <article data-message-id="${msg.id}" style="
      border:1px solid rgba(255,255,255,0.1);
      border-radius:10px;
      padding:14px 14px 10px;
      margin-bottom:10px;
      position:relative;
    ">
      <button
        data-delete-message="${msg.id}"
        title="O'chirish"
        style="
          position:absolute;top:10px;right:10px;
          background:transparent;border:none;cursor:pointer;
          color:#ff6b6b;font-size:1.1em;line-height:1;padding:2px 6px;
          border-radius:4px;
        ">✕</button>

      <p style="font-weight:700;margin:0 0 2px;">${msg.name}</p>
      <p style="font-size:0.82em;opacity:0.55;margin:0 0 8px;">${msg.email} · ${msg.date}</p>
      <p style="font-size:0.9em;margin:0;white-space:pre-wrap;opacity:0.85;">${msg.message}</p>
    </article>
  `).join("");
}

if (messagesBox) {
  renderMessages();

  messagesBox.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-delete-message]");
    if (!btn) return;
    const id = Number(btn.dataset.deleteMessage);
    const messages = readMessages().filter((m) => m.id !== id);
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
    renderMessages();
  });
}