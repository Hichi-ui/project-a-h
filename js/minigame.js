/* ============================================================================
   MINIGAME — A GARRAFA PERDIDA
   ============================================================================
   Mecânica intuitiva e acessível:
   - Controle o veleiro com Setas/WASD, botões na tela ou arrastando o dedo.
   - Desvie suavemente dos recifes (batidas apenas empurram o barco sem Game Over).
   - Recolha os 3 fragmentos brilhantes e alcance a garrafa à deriva.
   ============================================================================ */

window.BottleMinigame = (() => {
  const WIDTH = 640;
  const HEIGHT = 400;

  let canvas, ctx;
  let running = false;
  let won = false;
  let rafId = null;

  const keys = { up: false, down: false, left: false, right: false };
  let pointerTarget = null;

  let boat, fragments, rocks, bottle, wakeParticles, ripples;
  let collectedCount = 0;
  let statusMessage = "Pronto para zarpar";

  function init() {
    canvas = document.getElementById("bottle-game-canvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");

    bindControls();
    resetWorld();
    drawFrame(0);

    // Se já completou antes, libera o botão de reler a carta da garrafa
    if (window.AppState.minigameWon) {
      document.getElementById("btn-game-read-letter")?.classList.remove("hidden");
    }
  }

  function resetWorld() {
    won = false;
    collectedCount = 0;
    pointerTarget = null;
    wakeParticles = [];
    ripples = [];

    boat = { x: 64, y: HEIGHT / 2, vx: 0, vy: 0, angle: 0, radius: 15 };

    fragments = [
      { x: 185, y: 88, collected: false, phase: 0.4 },
      { x: 345, y: 312, collected: false, phase: 1.7 },
      { x: 470, y: 112, collected: false, phase: 2.9 }
    ];

    rocks = [
      { x: 185, y: 215, r: 24 },
      { x: 295, y: 120, r: 22 },
      { x: 395, y: 218, r: 27 },
      { x: 505, y: 292, r: 22 }
    ];

    bottle = { x: 575, y: 205, r: 19, phase: 0 };

    updateHud("Colete os 3 fragmentos brilhantes!");
  }

  function bindControls() {
    window.addEventListener("keydown", (e) => {
      if (["ArrowUp", "w", "W"].includes(e.key)) keys.up = true;
      if (["ArrowDown", "s", "S"].includes(e.key)) keys.down = true;
      if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = true;
      if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = true;
    });

    window.addEventListener("keyup", (e) => {
      if (["ArrowUp", "w", "W"].includes(e.key)) keys.up = false;
      if (["ArrowDown", "s", "S"].includes(e.key)) keys.down = false;
      if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = false;
      if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = false;
    });

    // D-Pad tátil para celular
    document.querySelectorAll(".dpad-btn").forEach((btn) => {
      const dir = btn.dataset.dir;
      const start = (e) => {
        e.preventDefault();
        keys[dir] = true;
      };
      const end = (e) => {
        e.preventDefault();
        keys[dir] = false;
      };
      btn.addEventListener("pointerdown", start);
      btn.addEventListener("pointerup", end);
      btn.addEventListener("pointerleave", end);
      btn.addEventListener("pointercancel", end);
    });

    // Arrastar/tocar diretamente no mar para guiar o barco
    const setPointer = (e) => {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = WIDTH / rect.width;
      const scaleY = HEIGHT / rect.height;
      pointerTarget = {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    };

    canvas.addEventListener("pointerdown", setPointer);
    canvas.addEventListener("pointermove", (e) => {
      if (e.buttons > 0 || e.pointerType === "touch") setPointer(e);
    });
    canvas.addEventListener("pointerup", () => {
      pointerTarget = null;
    });

    document.getElementById("btn-game-start")?.addEventListener("click", startGame);
    document.getElementById("btn-game-restart")?.addEventListener("click", () => {
      resetWorld();
      startGame();
    });
    document.getElementById("btn-game-read-letter")?.addEventListener("click", openBottleLetter);
  }

  function startGame() {
    window.NauticalAudio.playSfx("click");
    if (won) resetWorld();
    running = true;
    document.getElementById("game-overlay")?.classList.add("hidden");
    updateHud("Navegue até os fragmentos dourados");
    if (rafId) cancelAnimationFrame(rafId);
    loop();
  }

  function loop(timestamp = 0) {
    if (!running) return;
    update();
    drawFrame(timestamp);
    rafId = requestAnimationFrame(loop);
  }

  function update() {
    const accel = 0.28;
    const friction = 0.91;

    if (keys.up) boat.vy -= accel;
    if (keys.down) boat.vy += accel;
    if (keys.left) boat.vx -= accel;
    if (keys.right) boat.vx += accel;

    if (pointerTarget) {
      const dx = pointerTarget.x - boat.x;
      const dy = pointerTarget.y - boat.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        boat.vx += (dx / dist) * accel * 1.15;
        boat.vy += (dy / dist) * accel * 1.15;
      }
    }

    boat.vx *= friction;
    boat.vy *= friction;

    boat.x = Math.max(20, Math.min(WIDTH - 20, boat.x + boat.vx));
    boat.y = Math.max(20, Math.min(HEIGHT - 20, boat.y + boat.vy));

    const speed = Math.hypot(boat.vx, boat.vy);
    if (speed > 0.25) {
      boat.angle = Math.atan2(boat.vy, boat.vx);
      if (Math.random() < 0.45) {
        wakeParticles.push({
          x: boat.x - Math.cos(boat.angle) * 12,
          y: boat.y - Math.sin(boat.angle) * 12,
          r: 2.2,
          alpha: 0.55
        });
      }
    }

    // Colisão suave com recifes (rebote gentil)
    rocks.forEach((rock) => {
      const dx = boat.x - rock.x;
      const dy = boat.y - rock.y;
      const dist = Math.hypot(dx, dy);
      const minDist = boat.radius + rock.r;
      if (dist < minDist && dist > 0) {
        const nx = dx / dist;
        const ny = dy / dist;
        boat.x = rock.x + nx * minDist;
        boat.y = rock.y + ny * minDist;
        boat.vx = nx * 2.2;
        boat.vy = ny * 2.2;
        ripples.push({ x: rock.x + nx * rock.r, y: rock.y + ny * rock.r, r: 4, alpha: 0.7 });
      }
    });

    // Coleta dos 3 fragmentos
    fragments.forEach((frag, idx) => {
      if (!frag.collected && Math.hypot(boat.x - frag.x, boat.y - frag.y) < 25) {
        frag.collected = true;
        collectedCount++;
        window.NauticalAudio.playSfx("chime");
        ripples.push({ x: frag.x, y: frag.y, r: 6, alpha: 0.9 });
        const notes = window.STORY_DATA.minigame.fragmentsNotes;
        updateHud(notes[collectedCount - 1] || `Fragmento ${collectedCount}/3 coletado!`);
      }
    });

    // Verifica chegada na garrafa
    const bottleDist = Math.hypot(boat.x - bottle.x, boat.y - bottle.y);
    if (bottleDist < boat.radius + bottle.r) {
      if (collectedCount < 3) {
        updateHud(`Faltam ${3 - collectedCount} fragmento(s) antes de abrir a garrafa!`);
      } else {
        handleVictory();
      }
    }

    wakeParticles.forEach((p) => {
      p.r += 0.14;
      p.alpha -= 0.015;
    });
    wakeParticles = wakeParticles.filter((p) => p.alpha > 0);

    ripples.forEach((rp) => {
      rp.r += 0.85;
      rp.alpha -= 0.025;
    });
    ripples = ripples.filter((rp) => rp.alpha > 0);
  }

  function handleVictory() {
    running = false;
    won = true;
    window.NauticalAudio.playSfx("victory");

    window.AppState.minigameWon = true;
    window.saveAppState();

    updateHud("Garrafa encontrada! Carta secreta desbloqueada.");

    const overlay = document.getElementById("game-overlay");
    const title = document.getElementById("game-overlay-title");
    const text = document.getElementById("game-overlay-text");
    const readBtn = document.getElementById("btn-game-read-letter");
    const startBtn = document.getElementById("btn-game-start");

    if (title) title.textContent = "A Garrafa Foi Resgatada!";
    if (text) {
      text.textContent =
        "Você reuniu todos os fragmentos em meio às ondas e encontrou a carta secreta que flutuava no oceano.";
    }
    if (startBtn) startBtn.querySelector("span").textContent = "NAVEGAR NOVAMENTE";
    readBtn?.classList.remove("hidden");
    overlay?.classList.remove("hidden");

    setTimeout(openBottleLetter, 450);
  }

  function openBottleLetter() {
    const mg = window.STORY_DATA.minigame;
    window.openStoryModal({
      eyebrow: "CARTA SECRETA DO MAR ABERTO",
      title: mg.unlockedLetterTitle,
      distance: mg.unlockedLetterSubtitle,
      paragraphs: mg.unlockedLetterParagraphs,
      primaryLabel: "Guardar no Coração",
      hideDiaryBtn: true
    });
  }

  function updateHud(msg) {
    statusMessage = msg;
    const fragEl = document.getElementById("game-fragments");
    const statusEl = document.getElementById("game-status");
    if (fragEl) fragEl.textContent = `${collectedCount} / 3`;
    if (statusEl) statusEl.textContent = statusMessage;
  }

  function drawFrame(time) {
    if (!ctx) return;

    // Oceano noturno gradiente
    const grad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    grad.addColorStop(0, "#08172b");
    grad.addColorStop(0.55, "#0e2948");
    grad.addColorStop(1, "#071424");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Reflexos de luar na água
    ctx.strokeStyle = "rgba(155, 206, 255, 0.08)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      const y = 32 + i * 32;
      const offset = Math.sin(time * 0.0015 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(40 + offset, y);
      ctx.quadraticCurveTo(WIDTH / 2, y + 6, WIDTH - 40 - offset, y);
      ctx.stroke();
    }

    // Rastro do barco
    wakeParticles.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(183, 220, 255, ${p.alpha})`;
      ctx.fill();
    });

    // Ondas de colisão/coleta
    ripples.forEach((rp) => {
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(240, 215, 140, ${rp.alpha})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    });

    // Recifes / rochas marítimas
    rocks.forEach((rock) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(rock.x, rock.y, rock.r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(93, 169, 233, 0.22)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
      ctx.fillStyle = "#1d2d3d";
      ctx.fill();
      ctx.strokeStyle = "#4b627a";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    });

    // Fragmentos brilhantes
    fragments.forEach((frag) => {
      if (frag.collected) return;
      const bob = Math.sin(time * 0.004 + frag.phase) * 3.5;
      ctx.save();
      ctx.translate(frag.x, frag.y + bob);

      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(240, 215, 140, 0.16)";
      ctx.fill();

      ctx.fillStyle = "#f4ead5";
      ctx.strokeStyle = "#d4af37";
      ctx.lineWidth = 1.5;
      ctx.fillRect(-7, -9, 14, 18);
      ctx.strokeRect(-7, -9, 14, 18);
      ctx.restore();
    });

    // Garrafa perdida
    const bottleBob = Math.sin(time * 0.003) * 4;
    ctx.save();
    ctx.translate(bottle.x, bottle.y + bottleBob);
    ctx.beginPath();
    ctx.arc(0, 0, collectedCount === 3 ? 28 : 20, 0, Math.PI * 2);
    ctx.fillStyle =
      collectedCount === 3
        ? "rgba(240, 215, 140, 0.24)"
        : "rgba(93, 169, 233, 0.14)";
    ctx.fill();

    // Silhueta da garrafa
    ctx.rotate(-0.35);
    ctx.fillStyle = "rgba(183, 220, 255, 0.35)";
    ctx.strokeStyle = collectedCount === 3 ? "#f0d78c" : "#9bd0ff";
    ctx.lineWidth = 2;
    ctx.fillRect(-13, -7, 22, 14);
    ctx.strokeRect(-13, -7, 22, 14);
    ctx.fillRect(9, -4, 7, 8);
    ctx.strokeRect(9, -4, 7, 8);
    ctx.restore();

    // Pequeno veleiro do jogador
    ctx.save();
    ctx.translate(boat.x, boat.y);
    ctx.rotate(boat.angle);

    // Casco
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.quadraticCurveTo(4, 10, -14, 8);
    ctx.lineTo(-14, -8);
    ctx.quadraticCurveTo(4, -10, 16, 0);
    ctx.fillStyle = "#192d46";
    ctx.strokeStyle = "#f0d78c";
    ctx.lineWidth = 1.8;
    ctx.fill();
    ctx.stroke();

    // Vela
    ctx.beginPath();
    ctx.moveTo(-2, -11);
    ctx.quadraticCurveTo(10, 0, -2, 11);
    ctx.closePath();
    ctx.fillStyle = "#f4ead5";
    ctx.fill();

    // Lanterna na proa
    ctx.beginPath();
    ctx.arc(11, 0, 2.3, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe28a";
    ctx.fill();
    ctx.restore();
  }

  return { init };
})();