/* =========================================================
   PORTFÓLIO — LUCAS MARÇAL (@Marcal21)
   Sincronização automática da pasta do Google Drive na Estante
   de Troféus + Projetos (Imagem e Vídeo) + Formação
   ========================================================= */

const STORAGE_KEY = "lucas-marcal-infra-portfolio-v3";
const IDB_NAME = "lucas-marcal-portfolio-media-db";
const IDB_STORE = "mediaFiles";

// Configuração da pasta pública do Google Drive onde você sobe os certificados:
// 1. Deixe a pasta compartilhada como "Qualquer pessoa com o link (Leitor)".
// 2. A API Key já está configurada para listar automaticamente todo arquivo novo enviado à pasta.
const driveConfig = {
  folderId: "1fvGRCOO_KAacd58xhYrLSQQ9rCMyok-7",
  folderUrl: "https://drive.google.com/drive/folders/1fvGRCOO_KAacd58xhYrLSQQ9rCMyok-7?usp=drive_link",
  googleDriveApiKey: "AIzaSyA703nJvukwrFrXNc54lfyGMqKTMmSMC8g"
};

// Links e contatos profissionais
const profileLinks = {
  whatsapp: "", // Ex.: "5511999999999" (com DDI 55 e DDD, sem espaços ou traços)
  whatsappMessage: "Olá Lucas, vi seu portfólio de Redes e Infraestrutura de TI e gostaria de conversar.",
  linkedin: "", // Cole aqui a URL completa do seu perfil no LinkedIn (ex.: "https://www.linkedin.com/in/seu-usuario/")
  github: "https://github.com/Marcal21",
  email: "lucas.marcal@outlook.com.br"
};

// Formações acadêmicas: cada item (graduação, pós-graduação etc.) renderiza o logoUrl da faculdade correspondente.
const initialEducation = [
  {
    id: "grad-redes-fatec-osasco",
    status: "GRADUAÇÃO EM ANDAMENTO",
    course: "Redes de Computadores",
    institution: "Faculdade de Tecnologia de Osasco — Fatec Osasco (Prefeito Hirant Sanazar)",
    detail: "Foco acadêmico em arquitetura de redes, conectividade, serviços de rede e infraestrutura de TI",
    logoUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRU5zdw_wctc8eG6FRz8TTlnvRmoOyVRmc8m_AFLpL-Lw&s=10",
    logoFallbackText: "FATEC"
  }
];

// Lista de backup exibida caso a pasta esteja vazia ou ainda sem permissões públicas
const fallbackCertificates = [
  {
    id: "cert-planejamento-estrategico",
    title: "Planejamento Estratégico",
    issuer: "Sebrae · UNIFESO",
    trophyStyle: "gold",
    driveUrl: driveConfig.folderUrl
  }
];

// Projetos e laboratórios iniciais
const initialProjects = [
  {
    id: "lab-monitoramento-rede",
    title: "Laboratório de Monitoramento de Rede com Zabbix e WhatsUp Gold",
    category: "Laboratório de Estudo",
    description: "Ambiente de laboratório voltado ao estudo de verificação de disponibilidade, coleta de métricas de hosts e equipamentos de rede e análise de alertas.",
    tech: ["Zabbix", "WhatsUp Gold", "Monitoramento", "Diagnóstico de Rede"],
    link: "https://github.com/Marcal21",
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
    link: "https://github.com/Marcal21",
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
    link: "https://github.com/Marcal21",
    mediaType: "image",
    mediaUrl: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=900&q=80",
    hasLocalFile: false
  }
];

const projectGrid = document.getElementById("projectGrid");
const emptyState = document.getElementById("emptyState");
const educationList = document.getElementById("educationList");
const dialog = document.getElementById("projectDialog");
const form = document.getElementById("projectForm");
const feedback = document.getElementById("formFeedback");

const trophyCabinet = document.getElementById("trophyCabinet");
const driveSyncStatus = document.getElementById("driveSyncStatus");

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
// Utilitários de sanitização, links e formatação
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
// Formação Acadêmica com Logotipo da Instituição
// =========================================================
function renderEducationList(items = initialEducation) {
  if (!educationList) return;
  educationList.innerHTML = "";

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "education-card glass-card";

    const logoBox = document.createElement("div");
    const fallbackLabel = escapeHTML(item.logoFallbackText || "INST");
    const hasLogoUrl = item.logoUrl && isSafeHttpOrRelativeUrl(item.logoUrl);

    if (hasLogoUrl) {
      logoBox.className = "education-logo-box";
      const img = document.createElement("img");
      img.src = item.logoUrl.trim();
      img.alt = `Logotipo da instituição ${item.institution}`;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        logoBox.classList.add("is-fallback");
        logoBox.innerHTML = `<span class="education-logo-fallback">${fallbackLabel}</span>`;
      });
      logoBox.appendChild(img);
    } else {
      logoBox.className = "education-logo-box is-fallback";
      logoBox.setAttribute("aria-hidden", "true");
      logoBox.innerHTML = `<span class="education-logo-fallback">${fallbackLabel}</span>`;
    }

    const body = document.createElement("div");
    body.className = "education-body";
    body.innerHTML = `
      <span class="education-status">${escapeHTML(item.status || "FORMAÇÃO")}</span>
      <h3>${escapeHTML(item.course)}</h3>
      <p>${escapeHTML(item.institution)}</p>
      ${item.detail ? `<span class="education-detail">${escapeHTML(item.detail)}</span>` : ""}
    `;

    card.appendChild(logoBox);
    card.appendChild(body);
    educationList.appendChild(card);
  });
}

// =========================================================
// Estante de Troféus Sincronizada Automaticamente com o Drive
// =========================================================
function cleanCertificateFileName(fileName = "") {
  return String(fileName)
    .replace(/\.(pdf|png|jpg|jpeg|webp)$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function createTrophySVG(style = "gold", uniqueId = "t1") {
  const palette = style === "silver"
    ? { mainStart: "#e2e8f0", mainMid: "#94a3b8", mainEnd: "#475569", accent: "#38bdf8" }
    : style === "obsidian"
      ? { mainStart: "#334155", mainMid: "#1e293b", mainEnd: "#0f172a", accent: "#22d3ee" }
      : { mainStart: "#fde68a", mainMid: "#f59e0b", mainEnd: "#b45309", accent: "#67e8f9" };

  const gradId = `trophyGrad-${uniqueId}`;

  return `
    <svg class="trophy-svg" viewBox="0 0 96 104" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${palette.mainStart}" />
          <stop offset="52%" stop-color="${palette.mainMid}" />
          <stop offset="100%" stop-color="${palette.mainEnd}" />
        </linearGradient>
      </defs>
      <!-- Alças -->
      <path d="M26 24 H15 C12 24 11 46 28 50" fill="none" stroke="${palette.mainMid}" stroke-width="5" stroke-linecap="round" />
      <path d="M70 24 H81 C84 24 85 46 68 50" fill="none" stroke="${palette.mainMid}" stroke-width="5" stroke-linecap="round" />
      <!-- Bojo do troféu -->
      <path d="M26 16 H70 C70 42 58 56 48 60 C38 56 26 42 26 16 Z" fill="url(#${gradId})" stroke="${palette.accent}" stroke-width="1.2" />
      <!-- Estrela central -->
      <polygon points="48,23 51.4,30.2 59.2,31.2 53.5,36.6 54.9,44.4 48,40.6 41.1,44.4 42.5,36.6 36.8,31.2 44.6,30.2" fill="#070e1a" opacity="0.72" />
      <!-- Haste -->
      <rect x="43" y="60" width="10" height="16" rx="2" fill="url(#${gradId})" />
      <ellipse cx="48" cy="76" rx="15" ry="4" fill="${palette.mainEnd}" />
      <!-- Base -->
      <rect x="26" y="80" width="44" height="16" rx="4" fill="#091221" stroke="${palette.accent}" stroke-width="1.4" />
      <rect x="34" y="85" width="28" height="6" rx="2" fill="${palette.accent}" opacity="0.75" />
    </svg>
  `;
}

async function fetchCertificatesFromDriveFolder() {
  if (!driveConfig.googleDriveApiKey || !driveConfig.folderId) {
    return null;
  }

  const query = encodeURIComponent(
    `'${driveConfig.folderId}' in parents and trashed = false and mimeType != 'application/vnd.google-apps.folder'`
  );
  const fields = encodeURIComponent("files(id,name,webViewLink,createdTime)");
  const orderBy = encodeURIComponent("createdTime desc");
  const apiUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&orderBy=${orderBy}&pageSize=50&key=${encodeURIComponent(driveConfig.googleDriveApiKey)}`;

  const response = await fetch(apiUrl);
  if (!response.ok) {
    throw new Error(`Falha ao consultar pasta do Drive (${response.status})`);
  }

  const data = await response.json();
  const files = Array.isArray(data.files) ? data.files : [];
  const styles = ["gold", "silver", "obsidian"];

  return files.map((file, index) => ({
    id: file.id,
    title: cleanCertificateFileName(file.name),
    issuer: "Credencial Verificada",
    trophyStyle: styles[index % styles.length],
    driveUrl: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`
  }));
}

function renderShelfList(certs) {
  if (!trophyCabinet) return;
  trophyCabinet.innerHTML = "";

  const perShelf = 3;
  for (let i = 0; i < certs.length; i += perShelf) {
    const chunk = certs.slice(i, i + perShelf);
    const shelf = document.createElement("div");
    shelf.className = "cabinet-shelf";

    const spotlights = document.createElement("div");
    spotlights.className = "shelf-spotlights";
    spotlights.setAttribute("aria-hidden", "true");
    spotlights.innerHTML = "<i></i><i></i><i></i>";

    const row = document.createElement("div");
    row.className = "shelf-row";

    chunk.forEach((cert, idx) => {
      const safeHref = cert.driveUrl && /^https?:\/\//i.test(cert.driveUrl.trim())
        ? escapeHTML(cert.driveUrl.trim())
        : driveConfig.folderUrl;

      const cardLink = document.createElement("a");
      cardLink.className = "trophy-card";
      cardLink.href = safeHref;
      cardLink.target = "_blank";
      cardLink.rel = "noopener noreferrer";
      cardLink.setAttribute("aria-label", `Abrir certificado ${cert.title}`);

      cardLink.innerHTML = `
        ${createTrophySVG(cert.trophyStyle || "gold", `${cert.id}-${idx}`)}
        <h3 class="trophy-title">${escapeHTML(cert.title)}</h3>
        <span class="trophy-issuer">${escapeHTML(cert.issuer || "Credencial Digital")}</span>
      `;

      row.appendChild(cardLink);
    });

    shelf.appendChild(spotlights);
    shelf.appendChild(row);
    trophyCabinet.appendChild(shelf);
  }
}

async function initTrophyCabinet() {
  if (!trophyCabinet) return;

  try {
    const driveCerts = await fetchCertificatesFromDriveFolder();
    if (driveCerts && driveCerts.length > 0) {
      renderShelfList(driveCerts);
      if (driveSyncStatus) {
        driveSyncStatus.querySelector("span").textContent = `${driveCerts.length} certificado(s) sincronizado(s)`;
      }
      return;
    }
  } catch (error) {
    console.warn("Usando lista local de certificados:", error);
  }

  renderShelfList(fallbackCertificates);
}

// =========================================================
// Renderização dos cards de Projetos (Imagem ou Vídeo)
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
// Modal de Projetos: alternância Imagem / Vídeo e pré-visualização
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

renderEducationList(initialEducation);
initTrophyCabinet();
renderProjects();
updateScrollUI();
