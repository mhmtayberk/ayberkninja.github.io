const EFFECT_DURATION = 26000;
const MAX_EFFECT_DURATION = 40000;
const FADE_DURATION = 1400;
const JUMP_DURATION = 760;
const TRUCE_HITS = 6;
const COLORS = {
  ink: "#071014",
  inkSoft: "#10282d",
  panel: "rgba(0, 17, 13, 0.88)",
  cyan: "#08caca",
  cyanBright: "#a8ffff",
  cyanMuted: "#72b6b5",
  green: "#42b983",
  orange: "#f78e66",
  snow: "#e9ffff",
  snowShade: "#b7dddd",
  shadow: "#648f91"
};

let activeEffect = null;

function celebrationYear() {
  const today = new Date();
  return today.getMonth() === 11 ? today.getFullYear() + 1 : today.getFullYear();
}

function createFlakes(width, height) {
  const count = width < 700 ? 46 : 82;

  return Array.from({ length: count }, (_, index) => ({
    x: (index * 97.3) % width,
    y: (index * 53.7) % height,
    size: index % 9 === 0 ? 5 : index % 3 === 0 ? 3 : 2,
    speed: 19 + (index % 7) * 7,
    drift: 6 + (index % 5) * 3,
    phase: index * 0.67
  }));
}

function drawNinja(context, x, y, scale, moving, elapsed, facing, throwing, stunned) {
  const block = (color, left, top, width, height) => {
    context.fillStyle = color;
    context.fillRect(left * scale, top * scale, width * scale, height * scale);
  };

  context.save();
  context.translate(
    Math.round(x + (facing < 0 ? 22 * scale : 0) + (stunned ? Math.sin(elapsed / 24) * scale : 0)),
    Math.round(y + (moving ? Math.sin(elapsed / 95) * scale * 0.45 : 0))
  );
  context.scale(facing, 1);

  block("rgba(7, 16, 20, 0.34)", 3, 21, 16, 1);

  block(COLORS.ink, 7, 0, 9, 1);
  block(COLORS.ink, 5, 1, 13, 8);
  block(COLORS.inkSoft, 4, 3, 15, 4);
  block(COLORS.ink, 5, 7, 13, 3);
  block(COLORS.cyan, 5, 4, 13, 3);
  block(COLORS.ink, 7, 5, 9, 2);
  block(COLORS.orange, 8, 5, 2, 1);
  block(COLORS.orange, 13, 5, 2, 1);
  block(COLORS.cyanBright, 8, 4, 7, 1);
  block(COLORS.inkSoft, 6, 1, 3, 1);

  block(COLORS.cyan, 18, 3, 3, 1);
  block(COLORS.cyanMuted, 19, 4, 3, 1);
  block(COLORS.cyan, 18, 5, 2, 1);

  block(COLORS.ink, 7, 9, 10, 8);
  block(COLORS.inkSoft, 9, 10, 7, 6);
  block(COLORS.orange, 7, 14, 10, 2);
  block(COLORS.ink, 9, 14, 2, 2);

  block(COLORS.ink, 4, 10, 4, 7);
  block(COLORS.inkSoft, 3, 12, 3, 4);
  block(COLORS.snowShade, 3, 16, 3, 2);
  if (throwing) {
    block(COLORS.ink, 17, 10, 5, 3);
    block(COLORS.snowShade, 21, 10, 2, 3);
  } else {
    block(COLORS.ink, 17, 10, 3, 6);
    block(COLORS.inkSoft, 19, 14, 2, 3);
  }

  if (moving && Math.floor(elapsed / 140) % 2 === 0) {
    block(COLORS.ink, 7, 16, 5, 5);
    block(COLORS.ink, 14, 16, 5, 3);
    block(COLORS.inkSoft, 17, 19, 4, 2);
  } else {
    block(COLORS.ink, 7, 16, 5, 5);
    block(COLORS.ink, 14, 16, 5, 5);
    block(COLORS.inkSoft, 5, 20, 7, 2);
    block(COLORS.inkSoft, 14, 20, 7, 2);
  }
  if (stunned) {
    block(COLORS.snow, 6, -1, 11, 1);
    block(COLORS.snowShade, 9, -2, 6, 1);
    block(COLORS.cyanBright, 3, 7, 2, 2);
    block(COLORS.cyanBright, 18, 7, 2, 2);
  }
  context.restore();
}

function drawSnowman(context, x, y, scale, impact, angry, elapsed, truce) {
  const block = (color, left, top, width, height) => {
    context.fillStyle = color;
    context.fillRect(left * scale, top * scale, width * scale, height * scale);
  };

  context.save();
  const shake = angry
    ? Math.sin(elapsed / 34) * scale * 0.8
    : Math.sin(impact * Math.PI * 8) * Math.max(0, 1 - impact) * scale;
  context.translate(Math.round(x + shake), Math.round(y));

  block("rgba(7, 16, 20, 0.3)", 2, 22, 17, 1);
  if (angry) {
    block(COLORS.inkSoft, 0, 7, 3, 2);
    block(COLORS.inkSoft, 2, 9, 2, 4);
    block(COLORS.inkSoft, 19, 8, 3, 2);
    block(COLORS.inkSoft, 18, 10, 2, 3);
    const steamOffset = Math.floor(elapsed / 140) % 2;
    block(COLORS.snowShade, 2, 2 - steamOffset, 2, 1);
    block(COLORS.snowShade, 1, 0 - steamOffset, 1, 1);
    block(COLORS.snowShade, 18, 2 - steamOffset, 2, 1);
    block(COLORS.snowShade, 20, 0 - steamOffset, 1, 1);
  } else {
    block(COLORS.inkSoft, 0, 13, 3, 2);
    block(COLORS.inkSoft, 1, 11, 2, 2);
    block(COLORS.inkSoft, 18, 12, 3, 2);
    block(COLORS.inkSoft, 20, 10, 2, 2);
  }

  block(COLORS.shadow, 5, 10, 11, 1);
  block(COLORS.shadow, 3, 11, 15, 2);
  block(COLORS.shadow, 2, 13, 18, 2);
  block(COLORS.shadow, 1, 15, 20, 5);
  block(COLORS.shadow, 2, 20, 18, 2);
  block(COLORS.snow, 5, 11, 11, 1);
  block(COLORS.snow, 4, 12, 13, 2);
  block(COLORS.snow, 3, 14, 16, 2);
  block(COLORS.snow, 2, 16, 18, 3);
  block(COLORS.snow, 4, 19, 14, 2);
  block(COLORS.cyanBright, 4, 13, 3, 1);
  block(COLORS.snowShade, 16, 16, 3, 3);

  block(COLORS.shadow, 6, 2, 10, 1);
  block(COLORS.shadow, 4, 3, 14, 6);
  block(COLORS.shadow, 5, 9, 12, 3);
  block(COLORS.snow, 6, 3, 10, 1);
  block(COLORS.snow, 5, 4, 12, 5);
  block(COLORS.snow, 6, 9, 10, 2);
  block(COLORS.cyanBright, 6, 4, 3, 1);
  block(COLORS.snowShade, 15, 7, 2, 2);

  block(COLORS.ink, 6, 0, 11, 2);
  block(COLORS.inkSoft, 8, 0, 7, 1);
  block(COLORS.ink, 4, 2, 15, 2);
  block(COLORS.cyan, 7, 2, 9, 1);

  block(COLORS.cyan, 4, 10, 14, 2);
  block(COLORS.cyanMuted, 6, 10, 10, 1);
  block(COLORS.cyan, 15, 12, 3, 5);
  block(COLORS.cyanMuted, 16, 15, 2, 1);

  if (angry) {
    block(COLORS.orange, 7, 5, 3, 1);
    block(COLORS.orange, 13, 5, 3, 1);
    block(COLORS.ink, 8, 6, 2, 1);
    block(COLORS.ink, 13, 6, 2, 1);
    block(COLORS.ink, 9, 9, 5, 1);
    block(COLORS.snow, 10, 9, 1, 1);
    block(COLORS.snow, 12, 9, 1, 1);
  } else {
    block(COLORS.ink, 8, 5, 2, 2);
    block(COLORS.ink, 14, 5, 2, 2);
    block(COLORS.ink, 9, 9, 1, 1);
    block(COLORS.ink, 11, 10, 3, 1);
    block(COLORS.ink, 15, 9, 1, 1);
  }
  block(COLORS.orange, 11, 7, 5, 1);
  block(COLORS.orange, 11, 8, 3, 1);
  block(COLORS.ink, 10, 15, 2, 2);
  block(COLORS.ink, 10, 19, 2, 2);
  if (truce) {
    block(COLORS.inkSoft, 21, 4, 1, 17);
    block(COLORS.snow, 22, 4, 7, 5);
    block(COLORS.cyan, 22, 8, 7, 1);
    block(COLORS.ink, 24, 5, 1, 2);
    block(COLORS.ink, 26, 5, 1, 2);
  }
  context.restore();
}

function drawTerminal(context, width, elapsed, year, reducedMotion) {
  const compact = width < 620;
  const panelWidth = Math.min(width - 32, compact ? 340 : 430);
  const panelX = 16;
  const panelY = 18;
  const lineHeight = compact ? 18 : 20;
  const lines = [
    { at: 0, text: "> ./winter_protocol --force", color: COLORS.cyanMuted },
    { at: 650, text: "[OK] perimeter bypassed", color: COLORS.green },
    { at: 1350, text: "[OK] payload deployed: SNOW", color: COLORS.green },
    { at: 2200, text: `[OK] system rollover: ${year}`, color: COLORS.orange }
  ];
  const visibleLines = reducedMotion ? lines : lines.filter(line => elapsed >= line.at);
  const panelHeight = 34 + lines.length * lineHeight;

  context.fillStyle = COLORS.panel;
  context.fillRect(panelX, panelY, panelWidth, panelHeight);
  context.strokeStyle = "rgba(8, 202, 202, 0.62)";
  context.lineWidth = 1;
  context.strokeRect(panelX + 0.5, panelY + 0.5, panelWidth - 1, panelHeight - 1);

  context.fillStyle = COLORS.cyan;
  context.fillRect(panelX, panelY, 5, panelHeight);
  context.font = `${compact ? 11 : 12}px monospace`;
  context.textBaseline = "top";

  visibleLines.forEach((line, index) => {
    context.fillStyle = line.color;
    context.fillText(line.text, panelX + 18, panelY + 15 + index * lineHeight);
  });

  if (!reducedMotion && elapsed < 3000 && Math.floor(elapsed / 280) % 2 === 0) {
    const cursorY = panelY + 16 + visibleLines.length * lineHeight;
    context.fillStyle = COLORS.cyan;
    context.fillRect(panelX + 18, cursorY, 7, 2);
  }
}

function drawMessage(context, width, height, elapsed, year, reducedMotion) {
  if (!reducedMotion && elapsed < 7400) return;

  const compact = width < 620;
  const reveal = reducedMotion ? 1 : Math.min(1, (elapsed - 7400) / 650);
  const title = `HAPPY NEW YEAR // ${year}`;
  const x = width / 2;
  const y = Math.max(width < 760 ? 225 : 190, height * 0.38);

  context.save();
  context.globalAlpha *= reveal;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `bold ${compact ? 18 : 28}px monospace`;
  context.fillStyle = COLORS.ink;
  context.fillText(title, x + 3, y + 3);
  context.fillStyle = COLORS.cyan;
  context.fillText(title, x, y);
  context.font = `${compact ? 10 : 12}px monospace`;
  context.fillStyle = COLORS.orange;
  context.fillText("ACCESS GRANTED", x, y + (compact ? 27 : 38));
  context.restore();
}

function drawControls(context, state, elapsed) {
  if (elapsed < 2600) return;

  const { width } = state;
  const compact = width < 760;
  const panelWidth = Math.min(width - 32, compact ? 350 : 520);
  const panelX = compact ? 16 : width - panelWidth - 16;
  const panelY = compact ? 138 : 18;
  const panelHeight = compact ? 64 : 48;

  context.fillStyle = "rgba(0, 17, 13, 0.78)";
  context.fillRect(panelX, panelY, panelWidth, panelHeight);
  context.strokeStyle = "rgba(247, 142, 102, 0.58)";
  context.strokeRect(panelX + 0.5, panelY + 0.5, panelWidth - 1, panelHeight - 1);
  context.font = `${compact ? 10 : 11}px monospace`;
  context.textBaseline = "top";
  context.fillStyle = COLORS.orange;
  context.fillText(
    `HITS ${String(state.snowmanHits).padStart(2, "0")}  DODGES ${String(state.dodges).padStart(2, "0")}  COMBO x${state.combo}`,
    panelX + 12,
    panelY + 9
  );
  context.fillStyle = COLORS.snow;
  context.fillText(
    compact
      ? "MOVE A/D  ·  JUMP W  ·  THROW TAP/F"
      : "MOVE A/D OR ←/→  ·  JUMP W/↑  ·  THROW CLICK/F  ·  EXIT ESC",
    panelX + 12,
    panelY + (compact ? 36 : 28)
  );
}

function drawSnowmanReaction(context, state, snowmanX, snowmanY, scale, elapsed) {
  if (!state.reaction || elapsed >= state.angryUntil) return;

  const remaining = state.angryUntil - elapsed;
  const alpha = Math.min(1, remaining / 260);
  const fontSize = state.width < 620 ? 10 : 12;
  context.save();
  context.font = `bold ${fontSize}px monospace`;
  const bubbleWidth = Math.ceil(context.measureText(state.reaction).width) + 24;
  const bubbleHeight = fontSize + 22;
  const bubbleX = Math.max(12, Math.min(state.width - bubbleWidth - 12, snowmanX - bubbleWidth + 18 * scale));
  const bubbleY = Math.max(204, snowmanY - bubbleHeight - 18);

  context.globalAlpha *= alpha;
  context.fillStyle = "rgba(7, 16, 20, 0.94)";
  context.fillRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight);
  context.strokeStyle = COLORS.orange;
  context.lineWidth = 2;
  context.strokeRect(bubbleX + 1, bubbleY + 1, bubbleWidth - 2, bubbleHeight - 2);
  context.fillStyle = COLORS.orange;
  context.fillRect(bubbleX + bubbleWidth - 22, bubbleY + bubbleHeight, 10, 5);
  context.fillRect(bubbleX + bubbleWidth - 17, bubbleY + bubbleHeight + 5, 5, 5);
  context.fillStyle = COLORS.snow;
  context.textBaseline = "top";
  context.fillText(state.reaction, bubbleX + 12, bubbleY + 11);
  context.restore();
}

function drawTruceBanner(context, state, elapsed) {
  if (!state.truce || elapsed < state.truceAt + 350) return;

  const compact = state.width < 620;
  const alpha = Math.min(1, (elapsed - state.truceAt - 350) / 420);
  const text = "CEASEFIRE // ACCEPTED";
  const x = state.width / 2;
  const y = Math.max(compact ? 270 : 245, state.height * 0.47);

  context.save();
  context.globalAlpha *= alpha;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `bold ${compact ? 15 : 20}px monospace`;
  context.fillStyle = COLORS.ink;
  context.fillText(text, x + 2, y + 2);
  context.fillStyle = COLORS.snow;
  context.fillText(text, x, y);
  context.font = `${compact ? 9 : 11}px monospace`;
  context.fillStyle = COLORS.cyan;
  context.fillText(
    `FINAL SCORE  HITS ${state.snowmanHits}  DODGES ${state.dodges}  BEST COMBO x${state.maxCombo}`,
    x,
    y + (compact ? 25 : 31)
  );
  context.restore();
}

function effectElapsed(state) {
  return performance.now() - state.startTime - state.pausedDuration;
}

function jumpOffset(state, elapsed) {
  const progress = (elapsed - state.jumpStartedAt) / JUMP_DURATION;
  if (progress < 0 || progress > 1) return 0;
  return -Math.sin(progress * Math.PI) * Math.min(112, state.height * 0.16);
}

function fireSnowball(state, targetX, targetY) {
  if (state.truce) return;

  const elapsed = effectElapsed(state);
  const scale = state.width < 620 ? 3 : 4;
  const safeX = Math.max(10, Math.min(state.width - 10, targetX));
  const safeY = Math.max(140, Math.min(state.height - 24, targetY));
  state.facing = safeX < state.ninjaX + 8 * scale ? -1 : 1;
  const startX = state.ninjaX + (state.facing > 0 ? 21 : 1) * scale;
  const startY = state.height - state.groundHeight - 11 * scale;
  const distance = Math.hypot(safeX - startX, safeY - startY);

  state.shots.push({
    startX,
    startY,
    targetX: safeX,
    targetY: safeY,
    startedAt: elapsed,
    duration: Math.max(430, Math.min(850, distance * 1.15))
  });
  state.throwUntil = elapsed + 240;
  state.duration = Math.min(MAX_EFFECT_DURATION, Math.max(state.duration, elapsed + 6000));
}

function launchCounterSnowball(state, elapsed, snowman, scale, baseNinjaY) {
  if (state.truce) return;

  const startX = snowman.x + scale * 3;
  const startY = snowman.y + scale * 9;
  const targetX = state.ninjaX + scale * 11;
  const targetY = baseNinjaY + scale * 11;
  const distance = Math.hypot(targetX - startX, targetY - startY);

  state.incomingShots.push({
    startX,
    startY,
    targetX,
    targetY,
    startedAt: elapsed,
    duration: Math.max(620, Math.min(1050, distance * 0.72))
  });
  state.returnFireAt = 0;
  state.reaction = "CATCH THIS.";
  state.angryUntil = elapsed + 1200;
}

function drawCounterProjectiles(context, state, elapsed, scale, ninja) {
  const activeShots = [];

  state.incomingShots.forEach(shot => {
    const progress = Math.min(1, (elapsed - shot.startedAt) / shot.duration);
    const x = shot.startX + (shot.targetX - shot.startX) * progress;
    const y = shot.startY + (shot.targetY - shot.startY) * progress
      - Math.sin(progress * Math.PI) * Math.min(100, Math.abs(shot.targetX - shot.startX) * 0.15);
    const ballSize = scale * 2;
    const hitsNinja = x + ballSize >= ninja.x
      && x <= ninja.x + ninja.width
      && y + ballSize >= ninja.y
      && y <= ninja.y + ninja.height;

    context.fillStyle = COLORS.orange;
    context.fillRect(Math.round(x + scale), Math.round(y + scale), ballSize, ballSize);
    context.fillStyle = COLORS.snow;
    context.fillRect(Math.round(x), Math.round(y), ballSize, ballSize);

    if (hitsNinja) {
      state.ninjaHitUntil = elapsed + 900;
      state.combo = 0;
      state.bursts.push({ x, y, startedAt: elapsed });
      state.reaction = "TAG. YOU'RE IT.";
      state.angryUntil = elapsed + 1400;
      return;
    }

    if (progress < 1) {
      activeShots.push(shot);
      return;
    }

    state.dodges += 1;
    state.bursts.push({ x: shot.targetX, y: shot.targetY, startedAt: elapsed });
    state.reaction = "MISSED?!";
    state.angryUntil = elapsed + 1200;
  });

  state.incomingShots = activeShots;
}

function drawProjectiles(context, state, elapsed, scale, snowman) {
  const activeShots = [];

  state.shots.forEach(shot => {
    const progress = Math.min(1, (elapsed - shot.startedAt) / shot.duration);
    const x = shot.startX + (shot.targetX - shot.startX) * progress;
    const y = shot.startY + (shot.targetY - shot.startY) * progress
      - Math.sin(progress * Math.PI) * Math.min(110, Math.abs(shot.targetX - shot.startX) * 0.18);

    context.fillStyle = COLORS.shadow;
    context.fillRect(Math.round(x + scale), Math.round(y + scale), scale * 2, scale * 2);
    context.fillStyle = COLORS.snow;
    context.fillRect(Math.round(x), Math.round(y), scale * 2, scale * 2);

    if (progress < 1) {
      activeShots.push(shot);
      return;
    }

    const hitSnowman = Math.hypot(
      shot.targetX - (snowman.x + snowman.width / 2),
      shot.targetY - (snowman.y + snowman.height / 2)
    ) < Math.max(58, snowman.width * 0.9);
    if (hitSnowman) {
      const reactions = [
        "HEY! WATCH THE SCARF!",
        "THAT WAS COLD.",
        "YOU PICKED THE WRONG SNOWMAN.",
        "MY TURN."
      ];
      state.hitUntil = elapsed + 650;
      state.angryUntil = elapsed + 2300;
      state.reaction = reactions[state.snowmanHits % reactions.length];
      state.snowmanHits += 1;
      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);

      if (state.snowmanHits >= TRUCE_HITS) {
        state.truce = true;
        state.truceAt = elapsed;
        state.reaction = "TRUCE?";
        state.angryUntil = elapsed + 4500;
        state.incomingShots = [];
        state.returnFireAt = 0;
        state.duration = Math.min(MAX_EFFECT_DURATION, Math.max(state.duration, elapsed + 7000));
      } else if (state.snowmanHits >= 2 && !state.returnFireAt && state.incomingShots.length === 0) {
        state.returnFireAt = elapsed + 650;
      }
    }
    state.bursts.push({ x: shot.targetX, y: shot.targetY, startedAt: elapsed });
  });
  state.shots = activeShots;

  state.bursts = state.bursts.filter(burst => {
    const age = elapsed - burst.startedAt;
    if (age > 520) return false;

    context.save();
    context.globalAlpha *= Math.max(0, 1 - age / 520);
    for (let index = 0; index < 8; index += 1) {
      const angle = (Math.PI * 2 * index) / 8;
      const distance = age * 0.035 * (1 + (index % 3) * 0.18);
      context.fillStyle = index % 3 === 0 ? COLORS.cyanMuted : COLORS.snow;
      context.fillRect(
        Math.round(burst.x + Math.cos(angle) * distance),
        Math.round(burst.y + Math.sin(angle) * distance),
        scale,
        scale
      );
    }
    context.restore();
    return true;
  });
}

function drawScene(context, state, elapsed, reducedMotion) {
  const { width, height, flakes } = state;
  const fadeStart = state.duration - FADE_DURATION;
  const opacity = reducedMotion
    ? 1
    : elapsed > fadeStart
      ? Math.max(0, (state.duration - elapsed) / FADE_DURATION)
      : 1;

  context.clearRect(0, 0, width, height);
  context.save();
  context.globalAlpha = opacity;

  const snowfallProgress = reducedMotion ? 1 : Math.min(1, elapsed / 1500);
  flakes.forEach(flake => {
    const time = reducedMotion ? 8 : elapsed / 1000;
    const x = (flake.x + Math.sin(time + flake.phase) * flake.drift + width) % width;
    const y = reducedMotion
      ? flake.y
      : (flake.y + time * flake.speed) % (height + 24) - 12;
    context.globalAlpha = opacity * snowfallProgress * (0.48 + (flake.size / 10));
    context.fillStyle = flake.size >= 5 ? COLORS.cyanMuted : COLORS.snow;
    if (flake.size >= 5) {
      context.fillRect(Math.round(x + 2), Math.round(y - 1), 1, 7);
      context.fillRect(Math.round(x - 1), Math.round(y + 2), 7, 1);
    } else {
      context.fillRect(Math.round(x), Math.round(y), flake.size, flake.size);
    }
  });

  context.globalAlpha = opacity;
  const groundHeight = reducedMotion ? 18 : Math.min(18, Math.max(0, (elapsed - 1800) / 150));
  state.groundHeight = groundHeight;
  context.fillStyle = "rgba(233, 255, 255, 0.88)";
  context.fillRect(0, height - groundHeight, width, groundHeight);
  context.fillStyle = "rgba(8, 202, 202, 0.42)";
  context.fillRect(0, height - groundHeight, width, 2);

  const spriteScale = width < 620 ? 3 : 4;
  const ninjaWidth = 22 * spriteScale;
  const baseNinjaY = height - groundHeight - 22 * spriteScale;
  const ninjaY = baseNinjaY + jumpOffset(state, elapsed);
  const stunned = !reducedMotion && elapsed < state.ninjaHitUntil;
  const movement = (state.keys.has("ArrowRight") || state.keys.has("d") ? 1 : 0)
    - (state.keys.has("ArrowLeft") || state.keys.has("a") ? 1 : 0);
  const frameSeconds = Math.min(0.05, Math.max(0, (elapsed - state.lastElapsed) / 1000));
  if (!reducedMotion && !stunned && movement) {
    state.facing = movement;
    state.ninjaX = Math.max(
      8,
      Math.min(width - ninjaWidth - 8, state.ninjaX + movement * 220 * frameSeconds)
    );
  }
  state.lastElapsed = elapsed;
  drawNinja(
    context,
    state.ninjaX,
    ninjaY,
    spriteScale,
    Boolean(movement),
    elapsed,
    state.facing,
    elapsed < state.throwUntil,
    stunned
  );

  const snowmanScale = width < 620 ? 3 : 4;
  const snowmanX = width - 22 * snowmanScale - (width < 620 ? 12 : 42);
  const snowmanY = height - groundHeight - 23 * snowmanScale;
  const snowmanReveal = reducedMotion ? 1 : Math.min(1, Math.max(0, (elapsed - 2300) / 900));

  context.save();
  context.globalAlpha *= snowmanReveal;
  const impact = reducedMotion || elapsed >= state.hitUntil
    ? 0
    : Math.max(0, 1 - (state.hitUntil - elapsed) / 650);
  const angry = !reducedMotion && !state.truce && elapsed < state.angryUntil;
  drawSnowman(context, snowmanX, snowmanY, snowmanScale, impact, angry, elapsed, state.truce);
  context.restore();

  if (!reducedMotion) {
    const snowman = {
      x: snowmanX,
      y: snowmanY,
      width: 22 * snowmanScale,
      height: 23 * snowmanScale
    };
    drawProjectiles(context, state, elapsed, spriteScale, snowman);
    if (state.returnFireAt && elapsed >= state.returnFireAt) {
      launchCounterSnowball(state, elapsed, snowman, snowmanScale, baseNinjaY);
    }
    drawCounterProjectiles(context, state, elapsed, spriteScale, {
      x: state.ninjaX + spriteScale * 3,
      y: ninjaY + spriteScale * 2,
      width: spriteScale * 17,
      height: spriteScale * 20
    });
    drawSnowmanReaction(context, state, snowmanX, snowmanY, snowmanScale, elapsed);
  }

  drawTerminal(context, width, elapsed, state.year, reducedMotion);
  if (!reducedMotion) drawControls(context, state, elapsed);
  drawMessage(context, width, height, elapsed, state.year, reducedMotion);
  if (!reducedMotion) drawTruceBanner(context, state, elapsed);

  context.restore();
}

function createEffect() {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    canvas,
    context,
    width: 0,
    height: 0,
    flakes: [],
    keys: new Set(),
    shots: [],
    incomingShots: [],
    bursts: [],
    year: celebrationYear(),
    duration: EFFECT_DURATION,
    ninjaX: null,
    facing: 1,
    groundHeight: 0,
    lastElapsed: 0,
    hitUntil: 0,
    angryUntil: 0,
    throwUntil: 0,
    ninjaHitUntil: 0,
    jumpStartedAt: -JUMP_DURATION,
    returnFireAt: 0,
    snowmanHits: 0,
    dodges: 0,
    combo: 0,
    maxCombo: 0,
    truce: false,
    truceAt: 0,
    reaction: "",
    pointerX: 0,
    pointerY: 0,
    frame: 0,
    startTime: performance.now(),
    pausedAt: 0,
    pausedDuration: 0,
    staticTimer: 0
  };

  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.zIndex = "2147483646";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = reducedMotion ? "none" : "auto";
  canvas.style.cursor = reducedMotion ? "default" : "crosshair";
  canvas.style.imageRendering = "pixelated";
  document.body.append(canvas);

  const resize = () => {
    const density = Math.min(window.devicePixelRatio || 1, 2);
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    const maxNinjaX = state.width - 22 * (state.width < 620 ? 3 : 4) - 8;
    state.ninjaX = state.ninjaX === null
      ? Math.max(18, Math.min(state.width * 0.18, maxNinjaX))
      : Math.min(state.ninjaX, maxNinjaX);
    if (!state.pointerX) {
      const scale = state.width < 620 ? 3 : 4;
      state.pointerX = state.width - 11 * scale - (state.width < 620 ? 12 : 42);
      state.pointerY = state.height - 12 * scale;
    }
    canvas.width = Math.round(state.width * density);
    canvas.height = Math.round(state.height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    context.imageSmoothingEnabled = false;
    state.flakes = createFlakes(state.width, state.height);
  };

  const destroy = () => {
    if (state.frame) window.cancelAnimationFrame(state.frame);
    if (state.staticTimer) window.clearTimeout(state.staticTimer);
    window.removeEventListener("resize", resize);
    document.removeEventListener("keydown", onKeyDown, true);
    document.removeEventListener("keyup", onKeyUp, true);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.remove();
    if (activeEffect === state) activeEffect = null;
  };

  const onKeyDown = event => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === "Escape") {
      destroy();
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "a", "d", "w", "f", " "].includes(key)) return;

    event.preventDefault();
    if ((key === "f" || key === " ") && !event.repeat) {
      fireSnowball(state, state.pointerX, state.pointerY);
      return;
    }
    if ((key === "w" || key === "ArrowUp") && !event.repeat) {
      const elapsed = effectElapsed(state);
      if (elapsed - state.jumpStartedAt >= JUMP_DURATION && elapsed >= state.ninjaHitUntil) {
        state.jumpStartedAt = elapsed;
        state.duration = Math.min(MAX_EFFECT_DURATION, Math.max(state.duration, elapsed + 6000));
      }
      return;
    }
    state.keys.add(key);
  };

  const onKeyUp = event => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    state.keys.delete(key);
  };

  const onPointerMove = event => {
    state.pointerX = event.clientX;
    state.pointerY = event.clientY;
  };

  const onPointerDown = event => {
    if (event.button !== 0) return;
    event.preventDefault();
    state.pointerX = event.clientX;
    state.pointerY = event.clientY;
    fireSnowball(state, state.pointerX, state.pointerY);
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      state.pausedAt = performance.now();
      state.keys.clear();
      if (state.frame) window.cancelAnimationFrame(state.frame);
      state.frame = 0;
      return;
    }

    if (state.pausedAt) {
      state.pausedDuration += performance.now() - state.pausedAt;
      state.pausedAt = 0;
    }
    state.frame = window.requestAnimationFrame(render);
  };

  const render = now => {
    const elapsed = now - state.startTime - state.pausedDuration;
    drawScene(context, state, elapsed, false);

    if (elapsed >= state.duration) {
      destroy();
      return;
    }
    state.frame = window.requestAnimationFrame(render);
  };

  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("keydown", onKeyDown, true);
  document.addEventListener("keyup", onKeyUp, true);
  document.addEventListener("visibilitychange", onVisibilityChange);
  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("pointerdown", onPointerDown);

  if (reducedMotion) {
    drawScene(context, state, EFFECT_DURATION / 2, true);
    state.staticTimer = window.setTimeout(destroy, 6000);
  } else {
    state.frame = window.requestAnimationFrame(render);
  }

  state.destroy = destroy;
  return state;
}

export function launchNewYearSequence() {
  if (activeEffect?.destroy) activeEffect.destroy();
  activeEffect = createEffect();
}
