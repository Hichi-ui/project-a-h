/* ============================================================================
   DIÁRIO DE BORDO — REGISTROS DA VIAGEM
   ============================================================================ */

window.DiaryController = (() => {
  let currentEntryIndex = 0;

  function init() {
    document.getElementById("btn-diary-prev")?.addEventListener("click", () => {
      if (currentEntryIndex > 0) {
        selectEntry(currentEntryIndex - 1);
      }
    });

    document.getElementById("btn-diary-next")?.addEventListener("click", () => {
      const entries = window.STORY_DATA.diaryEntries;
      if (currentEntryIndex < entries.length - 1) {
        const nextEntry = entries[currentEntryIndex + 1];
        if (isUnlocked(nextEntry.id)) {
          selectEntry(currentEntryIndex + 1);
        }
      }
    });

    render();
  }

  function isUnlocked(id) {
    return window.AppState.unlockedDiaryIds.includes(id);
  }

  function openEntryById(id) {
    const idx = window.STORY_DATA.diaryEntries.findIndex((e) => e.id === id);
    if (idx !== -1 && isUnlocked(id)) {
      currentEntryIndex = idx;
      render();
    }
  }

  function selectEntry(index) {
    const entry = window.STORY_DATA.diaryEntries[index];
    if (!entry || !isUnlocked(entry.id)) return;

    window.NauticalAudio.playSfx("page");
    const card = document.getElementById("diary-page-card");
    if (card) {
      card.classList.add("turning");
      setTimeout(() => {
        currentEntryIndex = index;
        renderPageOnly();
        renderChapterButtons();
        card.classList.remove("turning");
      }, 190);
    } else {
      currentEntryIndex = index;
      render();
    }
  }

  function render() {
    renderChapterButtons();
    renderPageOnly();
    updateBadgeCount();
  }

  function renderChapterButtons() {
    const list = document.getElementById("diary-chapters-list");
    if (!list) return;
    list.innerHTML = "";

    window.STORY_DATA.diaryEntries.forEach((entry, idx) => {
      const unlocked = isUnlocked(entry.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chapter-btn ${idx === currentEntryIndex ? "active" : ""} ${
        unlocked ? "" : "locked"
      }`;

      btn.innerHTML = `
        <span class="chapter-code">${entry.code} ${unlocked ? "• ABERTO" : "• LACRADO"}</span>
        <span class="chapter-name">${entry.title}</span>
        ${
          unlocked
            ? ""
            : `<span class="chapter-lock-note">Visite "${entry.unlockHint}" no mapa</span>`
        }
      `;

      if (unlocked) {
        btn.addEventListener("click", () => selectEntry(idx));
      }
      list.appendChild(btn);
    });
  }

  function renderPageOnly() {
    const entries = window.STORY_DATA.diaryEntries;
    const entry = entries[currentEntryIndex];
    if (!entry) return;

    const unlocked = isUnlocked(entry.id);
    const codeEl = document.getElementById("diary-entry-code");
    const coordsEl = document.getElementById("diary-entry-coords");
    const titleEl = document.getElementById("diary-entry-title");
    const subEl = document.getElementById("diary-entry-subtitle");
    const bodyEl = document.getElementById("diary-entry-body");
    const sigEl = document.getElementById("diary-signature");

    if (!unlocked) {
      if (codeEl) codeEl.textContent = "REGISTRO LACRADO";
      if (coordsEl) coordsEl.textContent = "Coordenadas ocultas";
      if (titleEl) titleEl.textContent = "Diário Aguardando Embarque";
      if (subEl) subEl.textContent = "Visite o Porto de Partida no mapa para abrir o primeiro capítulo.";
      if (bodyEl) {
        bodyEl.innerHTML =
          "<p>As páginas deste diário se revelam à medida que o navio avança pela Carta Náutica do Rio de Janeiro.</p>";
      }
    } else {
      if (codeEl) codeEl.textContent = entry.code;
      if (coordsEl) coordsEl.textContent = entry.coords;
      if (titleEl) titleEl.textContent = entry.title;
      if (subEl) subEl.textContent = entry.subtitle;
      if (bodyEl) {
        bodyEl.innerHTML = entry.paragraphs.map((p) => `<p>${p}</p>`).join("");
      }
    }

    if (sigEl) sigEl.textContent = window.STORY_DATA.meta.signatureText;

    const prevBtn = document.getElementById("btn-diary-prev");
    const nextBtn = document.getElementById("btn-diary-next");
    if (prevBtn) prevBtn.disabled = currentEntryIndex === 0;
    if (nextBtn) {
      const nextEntry = entries[currentEntryIndex + 1];
      nextBtn.disabled = !nextEntry || !isUnlocked(nextEntry.id);
    }
  }

  function updateBadgeCount() {
    const badge = document.getElementById("diary-badge");
    if (badge) {
      const total = window.STORY_DATA.diaryEntries.length;
      const unlocked = window.AppState.unlockedDiaryIds.length;
      badge.textContent = `${unlocked}/${total}`;
    }
  }

  return { init, render, openEntryById };
})();