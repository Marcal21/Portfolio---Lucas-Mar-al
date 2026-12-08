/* =========================================================
   PORTFÓLIO — LUCAS MARÇAL
   Interatividade, suporte a Imagens e Vídeos (Upload + URL),
   IndexedDB + localStorage, animações e navegação
   ========================================================= */

const STORAGE_KEY = "lucas-marcal-infra-portfolio-v2";
const IDB_NAME = "lucas-marcal-portfolio-media-db";
const IDB_STORE = "mediaFiles";

// Atualize estes links com seus dados reais antes de publicar no GitHub Pages.
// Para o WhatsApp, informe DDI + DDD + número (ex.: "5511999999999").
const profileLinks = {
  whatsapp: "5511965415546",
  whatsappMessage: "Olá Lucas, vi seu portfólio de Redes e Infraestrutura de TI e gostaria de conversar.",
  linkedin: "https://www.linkedin.com/",
  github: "https://github.com/Marcal21",
  email: "marcal.lucas21@gmail.com"
};

// Projetos e laboratórios iniciais.
// Você pode usar tanto mediaType: "image" quanto mediaType: "video" (arquivo .mp4/.webm na raiz ou link YouTube/Vimeo).
const initialProjects = [
  {
    id: "lab-monitoramento-rede",
    title: "Laboratório de Monitoramento de Rede com Zabbix e WhatsUp Gold",
    category: "Laboratório de Estudo",
    description: "Ambiente de laboratório voltado ao estudo de verificação de disponibilidade, coleta de métricas de hosts e equipamentos de rede e análise de alertas.",
    tech: ["Zabbix", "WhatsUp Gold", "Monitoramento", "Diagnóstico de Rede"],
    link: "",
    mediaType: "image",
    mediaUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
    hasLocalFile: false
  },
  {
    id: "lab-ad-windows-server-vdi",
    title: "Laboratório de Windows Server, Active Directory e VDI",
    category: "Laboratório de Estudo",
    description: "Cenário prático para testar estrutura de domínio, políticas, autenticação, serviços de rede e conceitos de desktop virtualizado em ambiente de estudos.",
    tech: ["Windows Server", "Active Directory", "VDI", "VPN"],
    link: "",
    mediaType: "image",
    mediaUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80",
    hasLocalFile: false
  },
  {
    id: "dev-intune-autopilot-sccm",
    title: "Estudo de Provisionamento de Endpoints (Intune, Autopilot e SCCM)",
    category: "Projeto em Desenvolvimento",
    description: "Compilação de fluxos, notas técnicas e testes comparativos sobre implantação e gerenciamento de dispositivos integrados ao Microsoft 365.",
    tech: ["Microsoft Intune", "Windows Autopilot", "SCCM", "Microsoft 365"],
    link: "",
    mediaType: "image",
    mediaUrl: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=900&q=80",
    hasLocalFile: false
  }
];

const projectGrid = document.getElementById("projectGrid");
const emptyState = document.getElementById("emptyState");
const dialog = document.getElementById("projectDialog");
const form = document.getElementById("projectForm");
const feedback = document.getElementById("formFeedback");

const mediaFileInput = document.getElementById("mediaFileInput");
const mediaUrlInput = document.getElementById("mediaUrlInput");
const mediaPreviewBox = document.getElementById("mediaPreviewBox");
const fileInputTitle = document.getElementById("fileInputTitle");
const fileInputHint = document.getElementById("fileInputHint");
const urlInputTitle = document.getElementById("urlInputTitle");

const activeObjectUrls = new Set();

function registerObjectUrl(blob) {
  const url = URL.createObjectURL(blob);
  activeObjectUrls.add(url);
  return url;
}

function revokeAllObjectUrls() {
  activeObjectUrls.forEach((url) => URL.revokeObjectURL(url));
  activeObjectUrls.clear();
}

// =========================================================
// IndexedDB para armazenar arquivos locais (Imagens e Vídeos)
// =========================================================
function openMediaDB() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB não suportado neste navegador."));
      return;
    }
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveLocalMediaBlob(id, file) {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(file, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getLocalMediaBlob(id) {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function deleteLocalMediaBlob(id) {
  try {
    const db = await openMediaDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (error) {
    console.warn("Aviso ao remover mídia local:", error);
  }
}

// =========================================================
// Utilitários de sanitização e conversão de links de vídeo
// =========================================================
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

function isSafeHttpOrRelativeUrl(url = "") {
  const trimmed = String(url).trim();
  return /^(https?:\/\/|\.\/|\.\.\/)/i.test(trimmed);
}

function getEmbedVideoUrl(url = "") {
  const trimmed = String(url).trim();
  if (!trimmed) return "";

  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`;
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  return "";
}

function buildWhatsAppUrl(phoneOrUrl = "", message = "") {
  const raw = String(phoneOrUrl || "").trim();
  if (/^https?:\/\//i.test(raw)) {
    return raw;
  }
  const digits = raw.replace(/\D/g, "");
  if (!digits) {
    return "https://wa.me/";
  }
  const encodedMsg = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${encodedMsg}`;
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

function createCoverFallback(label = "NET // LAB") {
  const span = document.createElement("span");
  span.className = "project-cover-fallback";
  span.setAttribute("aria-hidden", "true");
  span.textContent = label;
  return span;
}

// =========================================================
// Renderização dos cards (Imagem ou Vídeo)
// =========================================================
async function renderProjects() {
  revokeAllObjectUrls();
  const projects = getProjects();
  projectGrid.innerHTML = "";
  emptyState.classList.toggle("hidden", projects.length !== 0);

  for (const project of projects) {
    const card = document.createElement("article");
    card.className = "project-card";

    const mediaType = project.mediaType === "video" ? "video" : "image";
    const cover = document.createElement("div");
    cover.className = `project-cover ${mediaType === "image" ? "is-image" : "is-video"}`;

    const badge = document.createElement("span");
    badge.className = `media-pill ${mediaType === "video" ? "is-video" : ""}`;
    badge.textContent = mediaType === "video" ? "Vídeo" : "Imagem";
    cover.appendChild(badge);

    let resolvedSource = "";
    if (project.hasLocalFile) {
      try {
        const blob = await getLocalMediaBlob(project.id);
        if (blob) {
          resolvedSource = registerObjectUrl(blob);
        }
      } catch (error) {
        console.error("Erro ao carregar arquivo local:", error);
      }
    } else if (project.mediaUrl && isSafeHttpOrRelativeUrl(project.mediaUrl)) {
      resolvedSource = project.mediaUrl.trim();
    }

    if (mediaType === "video") {
      const embedUrl = !project.hasLocalFile ? getEmbedVideoUrl(resolvedSource) : "";
      if (embedUrl) {
        const iframe = document.createElement("iframe");
        iframe.src = embedUrl;
        iframe.title = `Vídeo de demonstração: ${project.title}`;
        iframe.loading = "lazy";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        cover.appendChild(iframe);
      } else if (resolvedSource) {
        const video = document.createElement("video");
        video.src = resolvedSource;
        video.controls = true;
        video.preload = "metadata";
        video.playsInline = true;
        video.setAttribute("aria-label", `Vídeo do projeto ${project.title}`);
        video.addEventListener("error", () => {
          video.replaceWith(createCoverFallback("VIDEO // LAB"));
        });
        cover.appendChild(video);
      } else {
        cover.appendChild(createCoverFallback("VIDEO // LAB"));
      }
    } else {
      if (resolvedSource) {
        const img = document.createElement("img");
        img.src = resolvedSource;
        img.alt = `Imagem ilustrativa do projeto ${project.title}`;
        img.loading = "lazy";
        img.addEventListener("error", () => {
          img.replaceWith(createCoverFallback("NET // LAB"));
        });
        cover.appendChild(img);
      } else {
        cover.appendChild(createCoverFallback("NET // LAB"));
      }
    }

    const body = document.createElement("div");
    body.className = "project-body";

    const techBadges = (project.tech || [])
      .filter(Boolean)
      .map((item) => `<span>${escapeHTML(String(item).trim())}</span>`)
      .join("");

    const safeLink = project.link && /^https?:\/\//i.test(project.link.trim())
      ? escapeHTML(project.link.trim())
      : "";

    const actionLink = safeLink
      ? `<a class="project-link" href="${safeLink}" target="_blank" rel="noopener noreferrer">Ver no GitHub <span aria-hidden="true">↗</span></a>`
      : `<span class="project-link-muted">Link do GitHub a adicionar</span>`;

    body.innerHTML = `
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
    `;

    card.appendChild(cover);
    card.appendChild(body);
    projectGrid.appendChild(card);
  }
}

// =========================================================
// Modal: alternância Imagem / Vídeo e pré-visualização
// =========================================================
function getSelectedMediaType() {
  const checked = form.querySelector('input[name="mediaType"]:checked');
  return checked ? checked.value : "image";
}

function updateMediaFieldsUI() {
  const type = getSelectedMediaType();
  mediaFileInput.value = "";
  mediaUrlInput.value = "";
  mediaPreviewBox.innerHTML = "";
  mediaPreviewBox.classList.add("hidden");

  if (type === "video") {
    mediaFileInput.accept = "video/*";
    fileInputTitle.textContent = "Carregar arquivo de vídeo do computador";
    fileInputHint.textContent = "Formatos aceitos: MP4, WebM ou OGG.";
    urlInputTitle.textContent = "Ou informe a URL do vídeo (YouTube, Vimeo ou .mp4)";
    mediaUrlInput.placeholder = "https://www.youtube.com/watch?v=... ou https://.../demo.mp4";
  } else {
    mediaFileInput.accept = "image/*";
    fileInputTitle.textContent = "Carregar arquivo de imagem do computador";
    fileInputHint.textContent = "Formatos aceitos: PNG, JPG, WebP ou GIF.";
    urlInputTitle.textContent = "Ou informe a URL da imagem (opcional)";
    mediaUrlInput.placeholder = "https://images.unsplash.com/...";
  }
}

function renderModalPreview() {
  const type = getSelectedMediaType();
  const file = mediaFileInput.files && mediaFileInput.files[0];
  const url = mediaUrlInput.value.trim();

  mediaPreviewBox.innerHTML = "";

  if (file) {
    const tempUrl = URL.createObjectURL(file);
    if (type === "video") {
      const video = document.createElement("video");
      video.src = tempUrl;
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      mediaPreviewBox.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = tempUrl;
      img.alt = "Pré-visualização da imagem selecionada";
      mediaPreviewBox.appendChild(img);
    }
    mediaPreviewBox.classList.remove("hidden");
    return;
  }

  if (url && /^https?:\/\//i.test(url)) {
    if (type === "video") {
      const embed = getEmbedVideoUrl(url);
      if (embed) {
        const iframe = document.createElement("iframe");
        iframe.src = embed;
        iframe.title = "Pré-visualização do vídeo";
        mediaPreviewBox.appendChild(iframe);
      } else {
        const video = document.createElement("video");
        video.src = url;
        video.controls = true;
        video.muted = true;
        video.playsInline = true;
        mediaPreviewBox.appendChild(video);
      }
    } else {
      const img = document.createElement("img");
      img.src = url;
      img.alt = "Pré-visualização da imagem";
      mediaPreviewBox.appendChild(img);
    }
    mediaPreviewBox.classList.remove("hidden");
    return;
  }

  mediaPreviewBox.classList.add("hidden");
}

form.querySelectorAll('input[name="mediaType"]').forEach((radio) => {
  radio.addEventListener("change", updateMediaFieldsUI);
});

mediaFileInput.addEventListener("change", () => {
  if (mediaFileInput.files && mediaFileInput.files.length > 0) {
    mediaUrlInput.value = "";
  }
  renderModalPreview();
});

mediaUrlInput.addEventListener("input", () => {
  if (mediaUrlInput.value.trim()) {
    mediaFileInput.value = "";
  }
  renderModalPreview();
});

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
  updateMediaFieldsUI();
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

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(form);

  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "Laboratório de Estudo").trim();
  const techRaw = String(formData.get("tech") || "");
  const description = String(formData.get("description") || "").trim();
  const link = String(formData.get("link") || "").trim();
  const mediaType = getSelectedMediaType();
  const mediaUrl = mediaUrlInput.value.trim();
  const file = mediaFileInput.files && mediaFileInput.files[0];

  if (!title || !description) {
    feedback.textContent = "Preencha o nome e a descrição do projeto ou laboratório.";
    return;
  }

  if (link && !/^https?:\/\//i.test(link)) {
    feedback.textContent = "O link do GitHub deve começar com http:// ou https://.";
    return;
  }

  if (!file && mediaUrl && !isSafeHttpOrRelativeUrl(mediaUrl)) {
    feedback.textContent = "A URL da mídia deve começar com http://, https:// ou ./";
    return;
  }

  const projectId = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `proj-${Date.now()}`;

  let hasLocalFile = false;

  if (file) {
    try {
      await saveLocalMediaBlob(projectId, file);
      hasLocalFile = true;
    } catch (error) {
      console.error("Erro ao salvar arquivo de mídia no IndexedDB:", error);
      feedback.textContent = "Não foi possível salvar o arquivo de mídia no navegador.";
      return;
    }
  }

  const newProject = {
    id: projectId,
    title,
    category,
    tech: techRaw.split(",").map((item) => item.trim()).filter(Boolean),
    description,
    link,
    mediaType,
    mediaUrl: hasLocalFile ? "" : mediaUrl,
    hasLocalFile
  };

  const updatedProjects = [newProject, ...getProjects()];

  try {
    saveProjects(updatedProjects);
    await renderProjects();
    closeProjectDialog();
  } catch (error) {
    console.error("Erro ao salvar metadados do projeto:", error);
    feedback.textContent = "Não foi possível salvar os dados do projeto no navegador.";
  }
});

projectGrid.addEventListener("click", async (event) => {
  const deleteBtn = event.target.closest("[data-delete]");
  if (!deleteBtn) return;

  const projectId = deleteBtn.getAttribute("data-delete");
  const currentList = getProjects();
  const targetProject = currentList.find((item) => item.id === projectId);

  if (targetProject && targetProject.hasLocalFile) {
    await deleteLocalMediaBlob(projectId);
  }

  const filtered = currentList.filter((item) => item.id !== projectId);
  saveProjects(filtered);
  await renderProjects();
});

// =========================================================
// Menu mobile, barra de progresso, profundidade e scroll reveal
// =========================================================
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
document.getElementById("whatsappLink").href = buildWhatsAppUrl(profileLinks.whatsapp, profileLinks.whatsappMessage);
document.getElementById("linkedinLink").href = profileLinks.linkedin;
document.getElementById("githubLink").href = profileLinks.github;
document.getElementById("emailLink").href = `mailto:${profileLinks.email}`;

renderProjects();
updateScrollUI();
