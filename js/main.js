/* ============================================================================
   CONTROLADOR PRINCIPAL — ALÉM DO HORIZONTE
   Gerencia: Tela Inicial, LocalStorage, Navegação, Modais e Conclusão.
   ============================================================================ */

const STORAGE_KEY = "alemDoHorizonte_v1";

window.AppState = {
  started: false,
  visitedStops: [],
  unlockedDiaryIds: [],
  minigameWon: false,
  conclusionSeen: false
};

window.saveAppState = function () {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(window.AppState));
  } catch (err) {
    console.warn("Não foi possível salvar no LocalStorage:", err);
  }
};

function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      window.AppState = { ...window.AppState, ...parsed };
    }
  } catch (err) {
    console.warn("Erro ao ler progresso salvo:", err);
  }
}

/* --------------------------------------------------------------------------
   NAVEGAÇÃO ENTRE TELAS
   -------------------------------------------------------------------------- */
window.switchView = function (viewName) {
  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.view === viewName);
  });

  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });
};

window.updateDistanceHud = function () {
  const hud = document.getElementById("hud-distance");
  if (!hud) return;

  const visited = window.AppState.visitedStops;
  let maxKm = 0;
  window.STORY_DATA.mapStops.forEach((stop) => {
    if (visited.includes(stop.id) && stop.kmAtStop > maxKm) {
      maxKm = stop.kmAtStop;
    }
  });

  hud.textContent = `Travessia: ${maxKm} / ${window.STORY_DATA.meta.distanceKm} km`;
};

/* --------------------------------------------------------------------------
   MODAL DE PERGAMINHO
   -------------------------------------------------------------------------- */
let modalPrimaryCallback = null;
let modalDiaryId = null;

window.openStoryModal = function ({
  eyebrow,
  title,
  distance,
  paragraphs,
  diaryId = null,
  primaryLabel = "Continuar",
  onPrimary = null,
  hideDiaryBtn = false
}) {
  const modal = document.getElementById("story-modal");
  if (!modal) return;

  document.getElementById("modal-eyebrow").textContent = eyebrow || "";
  document.getElementById("modal-title").textContent = title || "";
  document.getElementById("modal-distance").textContent = distance || "";
  document.getElementById("modal-body").innerHTML = (paragraphs || [])
    .map((p) => `<p>${p}</p>`)
    .join("");

  const primaryBtn = document.getElementById("modal-btn-primary");
  const diaryBtn = document.getElementById("modal-btn-diary");

  primaryBtn.textContent = primaryLabel;
  modalPrimaryCallback = onPrimary;
  modalDiaryId = diaryId;

  diaryBtn.classList.toggle("hidden", hideDiaryBtn || !diaryId);
  modal.classList.remove("hidden");
};

function closeStoryModal() {
  document.getElementById("story-modal")?.classList.add("hidden");
}

/* --------------------------------------------------------------------------
   TELA DE CONCLUSÃO FINAL (CONEXÃO COM A GARRAFA FÍSICA)
   -------------------------------------------------------------------------- */
window.showConclusionScreen = function () {
  window.AppState.conclusionSeen = true;
  window.saveAppState();
  window.NauticalAudio.playSfx("victory");

  const data = window.STORY_DATA.conclusion;
  document.getElementById("conclusion-title").textContent = data.title;
  document.getElementById("conclusion-highlight").textContent = data.highlight;
  document.getElementById("conclusion-message").innerHTML = data.paragraphs
    .map((p) => `<p>${p}</p>`)
    .join("");

  document.getElementById("conclusion-screen")?.classList.remove("hidden");
};

/* --------------------------------------------------------------------------
   CENÁRIO DA TELA INICIAL (ESTRELAS + BÚSSOLA INTERATIVA)
   -------------------------------------------------------------------------- */
function populateStarfield() {
  const container = document.getElementById("starfield");
  if (!container) return;

  const count = 75;
  for (let i = 0; i < count; i++) {
    const star = document.createElement("span");
    star.className = "star";
    const size = (Math.random() * 2.2 + 1).toFixed(1);
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 74}%`;
    star.style.setProperty("--dur", `${(Math.random() * 3 + 2).toFixed(1)}s`);
    container.appendChild(star);
  }
}

function bindInteractiveCompass() {
  const splash = document.getElementById("splash-screen");
  const needle = document.getElementById("splash-compass-needle");
  if (!splash || !needle) return;

  splash.addEventListener("pointermove", (e) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const angle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
    needle.style.animation = "none";
    needle.style.transform = `rotate(${angle.toFixed(1)}deg)`;
  });
}

/* --------------------------------------------------------------------------
   INICIALIZAÇÃO GERAL
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  loadAppState();
  populateStarfield();
  bindInteractiveCompass();

  // Sincroniza dados personalizados na tela inicial
  document.getElementById("hero-quote").textContent = window.STORY_DATA.splash.quote;
  document.getElementById("splash-distance").textContent = `${window.STORY_DATA.meta.distanceKm} KM`;

  const resumeHint = document.getElementById("splash-resume-hint");
  if (window.AppState.started && window.AppState.visitedStops.length > 0) {
    resumeHint.textContent = "Progresso da travessia salvo — clique acima para continuar de onde parou.";
  }

  // Botões de áudio (Tela Inicial + App)
  document.getElementById("splash-audio-btn")?.addEventListener("click", () => {
    window.NauticalAudio.toggle();
  });
  document.getElementById("app-audio-btn")?.addEventListener("click", () => {
    window.NauticalAudio.toggle();
  });

  // Botão "INICIAR VIAGEM"
  document.getElementById("btn-start")?.addEventListener("click", () => {
    window.AppState.started = true;
    window.saveAppState();

    // Inicia áudio suave automaticamente ao clicar (gesto do usuário)
    if (!window.NauticalAudio.isPlaying) {
      window.NauticalAudio.play();
    }
    window.NauticalAudio.playSfx("chime");

    const splash = document.getElementById("splash-screen");
    const appShell = document.getElementById("app-shell");

    splash.classList.add("fade-out");
    setTimeout(() => {
      splash.classList.add("hidden");
      appShell.classList.remove("hidden");
      window.MapController.syncShipToProgress(true);
    }, 650);
  });

  // Abas principais
  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      window.NauticalAudio.playSfx("click");
      window.switchView(tab.dataset.view);
    });
  });

  // Modal listeners
  document.getElementById("modal-close-x")?.addEventListener("click", closeStoryModal);
  document.getElementById("story-modal")?.addEventListener("click", (e) => {
    if (e.target.id === "story-modal") closeStoryModal();
  });

  document.getElementById("modal-btn-primary")?.addEventListener("click", () => {
    window.NauticalAudio.playSfx("click");
    const cb = modalPrimaryCallback;
    closeStoryModal();
    if (typeof cb === "function") cb();
  });

  document.getElementById("modal-btn-diary")?.addEventListener("click", () => {
    window.NauticalAudio.playSfx("page");
    const targetId = modalDiaryId;
    closeStoryModal();
    window.switchView("diary");
    if (targetId) window.DiaryController.openEntryById(targetId);
  });

  // Botões da tela de conclusão
  document.getElementById("btn-open-conclusion")?.addEventListener("click", () => {
    window.showConclusionScreen();
  });
  document.getElementById("btn-conclusion-back")?.addEventListener("click", () => {
    document.getElementById("conclusion-screen")?.classList.add("hidden");
    window.switchView("map");
  });
  document.getElementById("btn-conclusion-diary")?.addEventListener("click", () => {
    document.getElementById("conclusion-screen")?.classList.add("hidden");
    window.switchView("diary");
    window.DiaryController.openEntryById("reg-005");
  });

  // Reiniciar progresso manualmente
  document.getElementById("btn-reset-progress")?.addEventListener("click", () => {
    if (confirm("Deseja reiniciar toda a viagem desde o Porto de Partida?")) {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    }
  });

  // Inicializa os módulos
  window.MapController.init();
  window.DiaryController.init();
  window.BottleMinigame.init();
  window.updateDistanceHud();
});

/* ============================================================================
   ATALHO SECRETO PARA TESTES DO CRIADOR (CONSOLE DO NAVEGADOR)
   ----------------------------------------------------------------------------
   Antes de entregar o QR Code, você pode abrir o Console (F12) e rodar:
   - AlemDoHorizonteDebug.unlockAll()  -> Desbloqueia tudo para testar os textos
   - AlemDoHorizonteDebug.reset()      -> Zera tudo antes de gerar o link final
   ============================================================================ */
window.AlemDoHorizonteDebug = {
  unlockAll() {
    window.AppState.started = true;
    window.AppState.visitedStops = ["porto", "pao-de-acucar", "horizonte", "destino"];
    window.AppState.unlockedDiaryIds = ["reg-001", "reg-002", "reg-003", "reg-004", "reg-005"];
    window.AppState.minigameWon = true;
    window.saveAppState();
    window.location.reload();
  },
  reset() {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  }
};