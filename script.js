const STORAGE_KEY = "lucas-marcal-portfolio-projects-v1";

// Exemplos iniciais. Edite ou remova estes itens para refletir somente projetos que você realizou.
const initialProjects = [
  {
    id: "sample-1",
    title: "Provisionamento de dispositivos corporativos",
    category: "Acadêmico",
    description: "Estudo comparativo de abordagens de provisionamento de equipamentos, considerando implantação local, ferramentas de gestão e provisionamento em nuvem.",
    tech: ["Windows Autopilot", "Intune", "SCCM", "Infraestrutura"],
    link: "",
    image: ""
  },
  {
    id: "sample-2",
    title: "Laboratório de DHCP e conectividade",
    category: "Redes",
    description: "Ambiente de laboratório para estudar distribuição automática de endereços IP, segmentação de rede e comunicação entre máquinas virtuais.",
    tech: ["Windows Server", "DHCP", "pfSense", "Ubuntu", "VirtualBox"],
    link: "",
    image: ""
  },
  {
    id: "sample-3",
    title: "Estudo de monitoramento de infraestrutura",
    category: "Monitoramento",
    description: "Estudo prático dos conceitos de monitoramento de disponibilidade e coleta de informações de ativos de rede.",
    tech: ["Zabbix", "SNMP", "ICMP", "Redes"],
    link: "",
    image: ""
  }
];

const projectGrid = document.getElementById("projectGrid");
const emptyState = document.getElementById("emptyState");
const dialog = document.getElementById("projectDialog");
const form = document.getElementById("projectForm");
const feedback = document.getElementById("formFeedback");

function getProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? initialProjects : JSON.parse(saved);
  } catch (error) {
    console.error("Não foi possível carregar os projetos:", error);
    return initialProjects;
  }
}

function saveProjects(projects) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[character]));
}

function renderProjects() {
  const projects = getProjects();
  projectGrid.innerHTML = "";
  emptyState.classList.toggle("hidden", projects.length !== 0);

  projects.forEach(project => {
    const card = document.createElement("article");
    card.className = "project-card";
    const tech = (project.tech || []).filter(Boolean).map(item => `<span>${escapeHTML(item.trim())}</span>`).join("");
    const cover = project.image
      ? `<div class="project-cover"><img src="${escapeHTML(project.image)}" alt="" loading="lazy" onerror="this.remove()"></div>`
      : `<div class="project-cover"><span>⌘</span></div>`;
    const link = project.link
      ? `<a class="project-link" href="${escapeHTML(project.link)}" target="_blank" rel="noopener noreferrer">Ver projeto ↗</a>`
      : `<span class="project-link">Projeto em destaque</span>`;

    card.innerHTML = `${cover}
      <div class="project-body">
        <span class="project-category">${escapeHTML(project.category || "Projeto")}</span>
        <h3>${escapeHTML(project.title)}</h3>
        <p>${escapeHTML(project.description)}</p>
        <div class="project-tech">${tech}</div>
        <div class="project-actions">${link}<button class="delete-project" type="button" data-delete="${escapeHTML(project.id)}" aria-label="Excluir ${escapeHTML(project.title)}">Excluir</button></div>
      </div>`;
    projectGrid.appendChild(card);
  });
}

document.getElementById("openProjectForm").addEventListener("click", () => {
  feedback.textContent = "";
  form.reset();
  dialog.showModal();
});
function closeDialog() { dialog.close(); }
document.getElementById("closeProjectForm").addEventListener("click", closeDialog);
document.getElementById("cancelProjectForm").addEventListener("click", closeDialog);

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const project = {
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    title: data.get("title").trim(),
    category: data.get("category"),
    tech: data.get("tech").split(",").map(item => item.trim()).filter(Boolean),
    description: data.get("description").trim(),
    link: data.get("link").trim(),
    image: data.get("image").trim()
  };

  if (project.link && !/^https?:\/\//i.test(project.link)) {
    feedback.textContent = "O link precisa começar com http:// ou https://.";
    return;
  }

  const projects = getProjects();
  projects.unshift(project);
  try {
    saveProjects(projects);
    renderProjects();
    closeDialog();
  } catch (error) {
    feedback.textContent = "Não foi possível salvar. Verifique o armazenamento do navegador.";
  }
});

projectGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  if (!confirm("Deseja realmente excluir este projeto deste navegador?")) return;
  const projects = getProjects().filter(project => project.id !== button.dataset.delete);
  saveProjects(projects);
  renderProjects();
});

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

document.getElementById("year").textContent = new Date().getFullYear();
renderProjects();

// Personalize estes links antes de publicar.
const profileLinks = {
  linkedin: "https://www.linkedin.com/",
  github: "https://github.com/",
  email: "seuemail@exemplo.com"
};
document.getElementById("linkedinLink").href = profileLinks.linkedin;
document.getElementById("githubLink").href = profileLinks.github;
document.getElementById("emailLink").href = `mailto:${profileLinks.email}`;
