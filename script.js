/* =========================================================
   PORTFÓLIO — LUCAS MARÇAL
   Interatividade, animações, navegação e projetos/labs
   ========================================================= */

const STORAGE_KEY = "lucas-marcal-infra-portfolio-v1";

// Atualize estes links com seus dados reais antes de publicar no GitHub Pages.
const profileLinks = {
  linkedin: "https://www.linkedin.com/",
  github: "https://github.com/",
  email: "contato@lucasmarcal.dev"
};

// Projetos e laboratórios iniciais (identificados como estudos ou em desenvolvimento)
const initialProjects = [
  {
    id: "lab-monitoramento-rede",
    title: "Laboratório de Monitoramento de Rede com Zabbix e WhatsUp Gold",
    category: "Laboratório de Estudo",
    description: "Ambiente de laboratório voltado ao estudo de verificação de disponibilidade, coleta de métricas de hosts e equipamentos de rede e análise de alertas.",
    tech: ["Zabbix", "WhatsUp Gold", "Monitoramento", "Diagnóstico de Rede"],
    link: "",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "lab-ad-windows-server-vdi",
    title: "Laboratório de Windows Server, Active Directory e VDI",
    category: "Laboratório de Estudo",
    description: "Cenário prático para testar estrutura de domínio, políticas, autenticação, serviços de rede e conceitos de desktop virtualizado em ambiente de estudos.",
    tech: ["Windows Server", "Active Directory", "VDI", "VPN"],
    link: "",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "dev-intune-autopilot-sccm",
    title: "Estudo de Provisionamento de Endpoints (Intune, Autopilot e SCCM)",
    category: "Projeto em Desenvolvimento",
    description: "Compilação de fluxos, notas técnicas e testes comparativos sobre implantação e gerenciamento de dispositivos integrados ao Microsoft 365.",
    tech: ["Microsoft Intune", "Windows Autopilot", "SCCM", "Microsoft 365"],
    link: "",
    image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=900&q=80"
  }
];

const projectGrid = document.getElementById("projectGrid");
const emptyState = document.getElementById("emptyState");
const dialog = document.getElementById("projectDialog");
const form = document.getElementById("projectForm");
const feedback = document.getElementById("formFeedback");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

function getProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return initialProjects;
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : initialProjects;
  } catch (error) {
    console.error("Erro ao ler projetos do armazenamento local:", error);
    return initialProjects;
  }
}

function saveProjects(projects) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function renderProjects() {
  const projects = getProjects();
  projectGrid.innerHTML = "";
  emptyState.classList.toggle("hidden", projects.length !== 0);

  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const techBadges = (project.tech || [])
      .filter(Boolean)
      .map((item) => `<span>${escapeHTML(String(item).trim())}</span>`)
      .join("");

    const safeImage = project.image && /^https?:\/\//i.test(project.image.trim())
      ? escapeHTML(project.image.trim())
      : "";

    const coverContent = safeImage
      ? `<img src="${safeImage}" alt="Imagem ilustrativa de infraestrutura para ${escapeHTML(project.title)}" loading="lazy">`
      : `<span class="project-cover-fallback" aria-hidden="true">&lt;/&gt;</span>`;

    const safeLink = project.link && /^https?:\/\//i.test(project.link.trim())
      ? escapeHTML(project.link.trim())
      : "";

    const actionLink = safeLink
      ? `<a class="project-link" href="${safeLink}" target="_blank" rel="noopener noreferrer">Ver no GitHub <span aria-hidden="true">↗</span></a>`
      : `<span class="project-link-muted">Link do GitHub a adicionar</span>`;

    card.innerHTML = `
      <div class="project-cover">
        ${coverContent}
      </div>
      <div class="project-body">
        <span class="project-category">${escapeHTML(project.category || "Laboratório de Estudo")}</span>
        <h3>${escapeHTML(project.title)}</h3>
        <p>${escapeHTML(project.description)}</p>
        <div class="project-tech">${techBadges}</div>
        <div class="project-actions">
          ${actionLink}
          <button class="delete-project" type="button" data-delete="${escapeHTML(project.id)}" aria-label="Remover ${escapeHTML(project.title)}">
            Remover
          </button>
        </div>
      </div>
    `;

    const imgEl = card.querySelector(".project-cover img");
    if (imgEl) {
      imgEl.addEventListener("error", () => {
        imgEl.replaceWith(createCoverFallback());
      });
    }

    projectGrid.appendChild(card);
  });
}

function createCoverFallback() {
  const span = document.createElement("span");
  span.className = "project-cover-fallback";
  span.setAttribute("aria-hidden", "true");
  span.textContent = "NET // LAB";
  return span;
}

// Modal de adição de projetos
const openBtn = document.getElementById("openProjectForm");
const closeBtn = document.getElementById("closeProjectForm");
const cancelBtn = document.getElementById("cancelProjectForm");

function closeProjectDialog() {
  if (dialog.open) {
    dialog.close();
  }
}

openBtn.addEventListener("click", () => {
  feedback.textContent = "";
  form.reset();
  dialog.showModal();
});

closeBtn.addEventListener("click", closeProjectDialog);
cancelBtn.addEventListener("click", closeProjectDialog);

dialog.addEventListener("click", (event) => {
  const rect = dialog.getBoundingClientRect();
  const clickedOutside =
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom;
  if (clickedOutside) {
    closeProjectDialog();
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(form);

  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "Laboratório de Estudo").trim();
  const techRaw = String(formData.get("tech") || "");
  const description = String(formData.get("description") || "").trim();
  const link = String(formData.get("link") || "").trim();
  const image = String(formData.get("image") || "").trim();

  if (!title || !description) {
    feedback.textContent = "Preencha o nome e a descrição do projeto ou laboratório.";
    return;
  }

  if (link && !/^https?:\/\//i.test(link)) {
    feedback.textContent = "O link do GitHub deve começar com http:// ou https://.";
    return;
  }

  if (image && !/^https?:\/\//i.test(image)) {
    feedback.textContent = "A URL da imagem deve começar com http:// ou https://.";
    return;
  }

  const newProject = {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `proj-${Date.now()}`,
    title,
    category,
    tech: techRaw.split(",").map((item) => item.trim()).filter(Boolean),
    description,
    link,
    image
  };

  const updatedProjects = [newProject, ...getProjects()];

  try {
    saveProjects(updatedProjects);
    renderProjects();
    closeProjectDialog();
  } catch (error) {
    console.error("Erro ao salvar projeto:", error);
    feedback.textContent = "Não foi possível salvar no navegador. Verifique o espaço disponível.";
  }
});

projectGrid.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest("[data-delete]");
  if (!deleteBtn) return;

  const projectId = deleteBtn.getAttribute("data-delete");
  const filtered = getProjects().filter((item) => item.id !== projectId);
  saveProjects(filtered);
  renderProjects();
});

// Menu mobile e fechamento automático
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.querySelectorAll("a").forEach((anchor) => {
  anchor.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.focus();
  }
});

// Barra de progresso de leitura, header e destaque da seção ativa
const progressBar = document.getElementById("readingProgressBar");
const topbar = document.getElementById("topbar");
const navSectionLinks = Array.from(nav.querySelectorAll('a[href^="#"]:not(.nav-contact)'));
const observedSections = navSectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function updateScrollUI() {
  const scrollTop = window.scrollY || window.pageYOffset;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

  if (progressBar) {
    progressBar.style.width = `${progress}%`;
  }

  if (topbar) {
    topbar.classList.toggle("scrolled", scrollTop > 24);
  }

  const triggerLine = scrollTop + window.innerHeight * 0.35;
  let currentId = "";

  observedSections.forEach((sec) => {
    if (sec.offsetTop <= triggerLine) {
      currentId = `#${sec.id}`;
    }
  });

  navSectionLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === currentId);
  });
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
window.addEventListener("resize", updateScrollUI, { passive: true });

// Efeito sutil de profundidade no diagrama de rede (respeitando movimento reduzido)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const heroVisual = document.getElementById("heroVisual");

if (heroVisual && !prefersReducedMotion) {
  const depthElements = heroVisual.querySelectorAll("[data-depth]");

  heroVisual.addEventListener("pointermove", (event) => {
    const rect = heroVisual.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;

    depthElements.forEach((el) => {
      const factor = parseFloat(el.getAttribute("data-depth") || "0.05");
      const moveX = (-relX * 140 * factor).toFixed(1);
      const moveY = (-relY * 140 * factor).toFixed(1);

      if (el.classList.contains("network-core")) {
        el.style.transform = `translate(calc(-50% + ${moveX}px), calc(-50% + ${moveY}px))`;
      } else if (el.classList.contains("orbit-one")) {
        el.style.transform = `translate(calc(-50% + ${moveX}px), calc(-50% + ${moveY}px)) rotate(-18deg)`;
      } else if (el.classList.contains("orbit-two")) {
        el.style.transform = `translate(calc(-50% + ${moveX}px), calc(-50% + ${moveY}px)) rotate(32deg)`;
      } else {
        el.style.transform = `translate(${moveX}px, ${moveY}px)`;
      }
    });
  });

  heroVisual.addEventListener("pointerleave", () => {
    depthElements.forEach((el) => {
      el.style.transform = "";
    });
  });
}

// Animação suave de entrada das seções ao rolar
const revealItems = document.querySelectorAll(".reveal-on-scroll");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((el) => el.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  revealItems.forEach((el) => observer.observe(el));
}

// Ano atual e links profissionais
document.getElementById("year").textContent = String(new Date().getFullYear());
document.getElementById("linkedinLink").href = profileLinks.linkedin;
document.getElementById("githubLink").href = profileLinks.github;
document.getElementById("emailLink").href = `mailto:${profileLinks.email}`;

renderProjects();
updateScrollUI();
