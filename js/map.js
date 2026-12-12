/* ============================================================================
   MAPA INTERATIVO — RIO DE JANEIRO & ROTA DOS 454 KM
   ============================================================================ */

window.MapController = (() => {
  let currentShipProgress = 0;
  let animFrame = null;

  function init() {
    renderWaypoints();
    renderFooterPills();
    bindMinigamePin();
    syncShipToProgress(true);
  }

  function getAppState() {
    return window.AppState;
  }

  // Cria os marcadores dourados diretamente dentro do SVG
  function renderWaypoints() {
    const layer = document.getElementById("map-waypoints-layer");
    if (!layer) return;
    layer.innerHTML = "";

    const stops = window.STORY_DATA.mapStops;
    const visited = getAppState().visitedStops;
    const svgNS = "http://www.w3.org/2000/svg";

    stops.forEach((stop, index) => {
      const isVisited = visited.includes(stop.id);
      const isAvailable = index === 0 || visited.includes(stops[index - 1].id);

      const g = document.createElementNS(svgNS, "g");
      g.setAttribute("class", "map-waypoint");
      g.setAttribute("transform", `translate(${stop.x}, ${stop.y})`);
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `${stop.label} — ${stop.subtitle}`);

      // Anel pulsante caso esteja disponível para ser descoberto
      if (isAvailable && !isVisited) {
        const pulse = document.createElementNS(svgNS, "circle");
        pulse.setAttribute("r", "18");
        pulse.setAttribute("fill", "none");
        pulse.setAttribute("stroke", "#f0d78c");
        pulse.setAttribute("stroke-width", "2");
        pulse.setAttribute("class", "pulse-ring");
        g.appendChild(pulse);
      }

      const outer = document.createElementNS(svgNS, "circle");
      outer.setAttribute("r", "14");
      outer.setAttribute("class", "waypoint-core");
      outer.setAttribute(
        "fill",
        isVisited ? "#d4af37" : isAvailable ? "#153559" : "#0b1a2d"
      );
      outer.setAttribute(
        "stroke",
        isVisited || isAvailable ? "#f0d78c" : "#516b87"
      );
      outer.setAttribute("stroke-width", "2.4");
      g.appendChild(outer);

      const num = document.createElementNS(svgNS, "text");
      num.setAttribute("x", "0");
      num.setAttribute("y", "4");
      num.setAttribute("text-anchor", "middle");
      num.setAttribute("font-family", "Cinzel");
      num.setAttribute("font-size", "11");
      num.setAttribute("font-weight", "700");
      num.setAttribute("fill", isVisited ? "#06101d" : "#f4ead5");
      num.textContent = isVisited ? "✓" : String(stop.order);
      g.appendChild(num);

      const label = document.createElementNS(svgNS, "text");
      label.setAttribute("x", "0");
      label.setAttribute("y", "-21");
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-family", "Cinzel");
      label.setAttribute("font-size", "11");
      label.setAttribute("font-weight", "700");
      label.setAttribute("fill", isVisited || isAvailable ? "#f8ebd0" : "#7e97b2");
      label.textContent = stop.label.toUpperCase();
      g.appendChild(label);

      const openHandler = () => handleStopClick(stop, isAvailable || isVisited);
      g.addEventListener("click", openHandler);
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHandler();
        }
      });

      layer.appendChild(g);
    });
  }

  function renderFooterPills() {
    const container = document.getElementById("map-steps-pills");
    if (!container) return;
    container.innerHTML = "";

    const stops = window.STORY_DATA.mapStops;
    const visited = getAppState().visitedStops;

    stops.forEach((stop, index) => {
      const isVisited = visited.includes(stop.id);
      const isAvailable = index === 0 || visited.includes(stops[index - 1].id);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `step-pill ${isVisited ? "visited" : isAvailable ? "available" : ""}`;
      btn.textContent = `${stop.order}. ${stop.label} (${stop.kmAtStop} km)`;
      btn.addEventListener("click", () => handleStopClick(stop, isAvailable || isVisited));
      container.appendChild(btn);
    });

    const conclusionBtn = document.getElementById("btn-open-conclusion");
    if (conclusionBtn) {
      conclusionBtn.classList.toggle("hidden", !visited.includes("destino"));
    }
  }

  function bindMinigamePin() {
    const pin = document.getElementById("map-minigame-pin");
    if (!pin) return;
    const go = () => {
      window.NauticalAudio.playSfx("click");
      window.switchView("minigame");
    };
    pin.addEventListener("click", go);
    pin.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  }

  function handleStopClick(stop, canOpen) {
    if (!canOpen) {
      window.NauticalAudio.playSfx("click");
      window.openStoryModal({
        eyebrow: "ROTA BLOQUEADA TEMPORARIAMENTE",
        title: "Navegue Etapa por Etapa",
        distance: "Mantenha o curso da viagem",
        paragraphs: [
          `Antes de atracar em "${stop.label}", visite a etapa anterior na carta náutica para guiar o navio em segurança.`
        ],
        primaryLabel: "Entendido",
        hideDiaryBtn: true
      });
      return;
    }

    window.NauticalAudio.playSfx("chime");

    // Marca parada como visitada e desbloqueia capítulos do diário
    const isNewVisit = !getAppState().visitedStops.includes(stop.id);
    if (isNewVisit) {
      getAppState().visitedStops.push(stop.id);
    }

    const toUnlock = [stop.unlocksDiaryId];
    if (stop.alsoUnlocksDiaryId) toUnlock.push(stop.alsoUnlocksDiaryId);

    toUnlock.forEach((diaryId) => {
      if (diaryId && !getAppState().unlockedDiaryIds.includes(diaryId)) {
        getAppState().unlockedDiaryIds.push(diaryId);
      }
    });

    window.saveAppState();
    renderWaypoints();
    renderFooterPills();
    window.DiaryController.render();
    window.updateDistanceHud();
    syncShipToProgress(false);

    window.openStoryModal({
      eyebrow: `ETAPA ${stop.order} DE 4 • ${stop.subtitle.toUpperCase()}`,
      title: stop.label,
      distance: `Distância simbolizada: ${stop.kmAtStop} / ${window.STORY_DATA.meta.distanceKm} km`,
      paragraphs: stop.paragraphs,
      diaryId: stop.unlocksDiaryId,
      primaryLabel: stop.isFinal ? "✨ Abrir Mensagem Final" : "Continuar Navegação",
      onPrimary: () => {
        if (stop.isFinal) {
          window.showConclusionScreen();
        }
      }
    });
  }

  // Calcula o progresso mais distante atingido e anima o navio na curva do SVG
  function syncShipToProgress(instant = false) {
    const stops = window.STORY_DATA.mapStops;
    const visited = getAppState().visitedStops;

    let targetProgress = 0;
    stops.forEach((s) => {
      if (visited.includes(s.id) && s.routeProgress > targetProgress) {
        targetProgress = s.routeProgress;
      }
    });

    const routePath = document.getElementById("nautical-route-bg");
    const progressPath = document.getElementById("nautical-route-progress");
    const ship = document.getElementById("map-ship");
    if (!routePath || !progressPath || !ship) return;

    const totalLength = routePath.getTotalLength();
    progressPath.style.strokeDasharray = `${totalLength}`;

    if (instant) {
      currentShipProgress = targetProgress;
      placeShipAt(routePath, progressPath, ship, totalLength, currentShipProgress);
      return;
    }

    if (animFrame) cancelAnimationFrame(animFrame);
    const startProgress = currentShipProgress;
    const startTime = performance.now();
    const duration = 1150;

    const tick = (now) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      currentShipProgress = startProgress + (targetProgress - startProgress) * eased;
      placeShipAt(routePath, progressPath, ship, totalLength, currentShipProgress);

      if (elapsed < 1) {
        animFrame = requestAnimationFrame(tick);
      }
    };
    animFrame = requestAnimationFrame(tick);
  }

  function placeShipAt(routePath, progressPath, ship, totalLength, progress) {
    const dist = totalLength * progress;
    const pt = routePath.getPointAtLength(dist);
    const ahead = routePath.getPointAtLength(Math.min(totalLength, dist + 2));
    const angle = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI;

    ship.setAttribute("transform", `translate(${pt.x}, ${pt.y}) rotate(${angle * 0.25})`);
    progressPath.style.strokeDashoffset = `${totalLength * (1 - progress)}`;
  }

  return { init, renderWaypoints, renderFooterPills, syncShipToProgress };
})();