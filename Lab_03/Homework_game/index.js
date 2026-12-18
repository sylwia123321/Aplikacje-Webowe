const cvs = document.getElementById("gameCanvas");
const cctx = cvs.getContext("2d");

const GROUND_HEIGHT = 100;
const FAST_FORWARD_POINTS = 5;

const ASSETS_BASE = "assets";
const FB_BASE = `${ASSETS_BASE}/Flappy Bird`;
const SFX_BASE = `${ASSETS_BASE}/Sound Efects`;
const UI_BASE = `${ASSETS_BASE}/UI`;

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

function loadSound(baseName, volume = 0.45) {
  const audio = new Audio();
  audio.volume = volume;
  const oggSrc = `${SFX_BASE}/${baseName}.ogg`;
  const wavSrc = `${SFX_BASE}/${baseName}.wav`;
  audio.src = oggSrc;
  audio.addEventListener(
    "error",
    () => {
      if (audio.src.endsWith(".ogg")) {
        audio.src = wavSrc;
      }
    },
    { once: true },
  );
  return audio;
}

// Grafiki
const backgroundGraphic = loadImage(`${FB_BASE}/background-day.png`);
const baseGraphic = loadImage(`${FB_BASE}/base.png`);
const pipeGraphic = loadImage(`${FB_BASE}/pipe-green.png`);

const birdFrames = [
  loadImage(`${FB_BASE}/yellowbird-downflap.png`),
  loadImage(`${FB_BASE}/yellowbird-midflap.png`),
  loadImage(`${FB_BASE}/yellowbird-upflap.png`),
];

const messageGraphic = loadImage(`${UI_BASE}/message.png`);
const gameOverGraphic = loadImage(`${UI_BASE}/gameover.png`);

// Efekty dźwiękowe
const sfxWing = loadSound("wing", 0.35);
const sfxPoint = loadSound("point", 0.4);
const sfxHit = loadSound("hit", 0.5);
const sfxDie = loadSound("die", 0.45);
const sfxSwoosh = loadSound("swoosh", 0.35);

function playSfx(sound) {
  try {
    sound.currentTime = 0;
    sound.play().catch(() => {});
  } catch (_) {}
}

const imagesToTrack = [
  backgroundGraphic,
  baseGraphic,
  pipeGraphic,
  ...birdFrames,
  messageGraphic,
  gameOverGraphic,
];

let settledAssets = 0;
const requiredAssets = imagesToTrack.length;
let loopStarted = false;

function checkAssetSettled() {
  settledAssets++;
  if (settledAssets === requiredAssets && !loopStarted) {
    loopStarted = true;
    mainLoop();
  }
}

imagesToTrack.forEach((img) => {
  img.onload = checkAssetSettled;
  img.onerror = checkAssetSettled;
});

setTimeout(() => {
  if (!loopStarted) {
    loopStarted = true;
    mainLoop();
  }
}, 1500);

let currentMode = "READY";
let currentPoints = 0;
let priorPoints = 0;
let bestScoreAtRunStart = 0;
let newRecordAchieved = false;
let baseScrollX = 0;
let diedSoundPlayed = false;

const restartButton = {
  x: cvs.width / 2 - 110,
  y: cvs.height / 2 + 145,
  width: 220,
  height: 42,
};

function loadLeaderboard() {
  const data = localStorage.getItem("flappyHighScores");
  return data ? JSON.parse(data) : [];
}

function getBestScore() {
  const topScores = loadLeaderboard();
  return topScores.length > 0 ? topScores[0] : 0;
}

function storeLeaderboard(points) {
  let list = loadLeaderboard();
  list.push(points);
  list.sort((a, b) => b - a);
  list = list.slice(0, 5);
  localStorage.setItem("flappyHighScores", JSON.stringify(list));
}

const avatar = {
  posX: 60,
  posY: 160,
  boxWidth: 34,
  boxHeight: 24,
  pullDown: 0.6,
  jumpForce: -9.2,
  speedY: 0,
  activeFrame: 1, // 0: downflap, 1: midflap, 2: upflap
  frameCounter: 0,
};

const obstacles = [];
const pickups = [];
let tickTimer = 0;
let pickupSpawnTimer = 0;
const obsWidth = 52;
const obsGap = 160;

let transparentTimer = 0;

let isFastForwarding = false;
let fastForwardTargetPoints = 0;
let fastForwardAnimTimer = 0;

let celebrationTimer = 0;
let celebrationAngle = 0;

function beginActiveGame() {
  bestScoreAtRunStart = getBestScore();
  newRecordAchieved = false;
  diedSoundPlayed = false;
  currentMode = "ACTIVE";
  playSfx(sfxSwoosh);
  avatar.speedY = avatar.jumpForce;
  playSfx(sfxWing);
}

function resetMatch() {
  priorPoints = currentPoints;
  storeLeaderboard(currentPoints);

  avatar.posX = 60;
  avatar.posY = 160;
  avatar.speedY = 0;
  avatar.activeFrame = 1;
  avatar.frameCounter = 0;

  obstacles.length = 0;
  pickups.length = 0;
  currentPoints = 0;
  tickTimer = 0;
  pickupSpawnTimer = 0;
  baseScrollX = 0;
  diedSoundPlayed = false;

  transparentTimer = 0;
  isFastForwarding = false;
  fastForwardTargetPoints = 0;
  fastForwardAnimTimer = 0;

  celebrationTimer = 0;
  celebrationAngle = 0;
  newRecordAchieved = false;

  bestScoreAtRunStart = getBestScore();
  currentMode = "ACTIVE";
  playSfx(sfxSwoosh);
}

function finishRunAndCheckRecord() {
  if (!diedSoundPlayed) {
    diedSoundPlayed = true;
    playSfx(sfxDie);
  }

  const previousBest = bestScoreAtRunStart;
  storeLeaderboard(currentPoints);

  if (currentPoints > 0 && currentPoints > previousBest) {
    newRecordAchieved = true;
    celebrationTimer = 0;
    celebrationAngle = 0;
    currentMode = "CELEBRATING";
  } else {
    newRecordAchieved = false;
    currentMode = "OVER";
  }
}

function hitObstacle() {
  if (currentMode !== "ACTIVE") return;
  playSfx(sfxHit);
  currentMode = "FALLING";
  avatar.speedY = Math.max(avatar.speedY, 2);
}

function spawnPickup() {
  const types = ["transparent", "fastForward"];
  const type = types[Math.floor(Math.random() * types.length)];
  const minY = 90;
  const maxY = cvs.height - GROUND_HEIGHT - 90;
  const yPos = Math.floor(Math.random() * (maxY - minY + 1)) + minY;

  pickups.push({
    x: cvs.width + 20,
    y: yPos,
    radius: 14,
    type,
  });
}

function activatePickup(type) {
  playSfx(sfxPoint);
  if (type === "transparent") {
    transparentTimer = 300;
  } else if (type === "fastForward") {
    isFastForwarding = true;
    fastForwardAnimTimer = 45;
    fastForwardTargetPoints = currentPoints + FAST_FORWARD_POINTS;
    avatar.speedY = 0;
  }
}

window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    if (currentMode === "READY") {
      beginActiveGame();
    } else if (currentMode === "ACTIVE" && !isFastForwarding) {
      avatar.speedY = avatar.jumpForce;
      playSfx(sfxWing);
    } else if (currentMode === "CONGRATS") {
      currentMode = "OVER";
    } else if (currentMode === "OVER") {
      resetMatch();
    }
    e.preventDefault();
  }
});

cvs.addEventListener("click", (e) => {
  if (currentMode !== "OVER") return;

  const rect = cvs.getBoundingClientRect();
  const scaleX = cvs.width / rect.width;
  const scaleY = cvs.height / rect.height;
  const clickX = (e.clientX - rect.left) * scaleX;
  const clickY = (e.clientY - rect.top) * scaleY;

  if (
    clickX >= restartButton.x &&
    clickX <= restartButton.x + restartButton.width &&
    clickY >= restartButton.y &&
    clickY <= restartButton.y + restartButton.height
  ) {
    resetMatch();
  }
});

function updateState() {
  if (currentMode === "FALLING") {
    avatar.pullDown = 0.85;
    avatar.speedY += avatar.pullDown;
    avatar.posY += avatar.speedY;

    const floorY = cvs.height - GROUND_HEIGHT - avatar.boxHeight;
    if (avatar.posY >= floorY) {
      avatar.posY = floorY;
      avatar.pullDown = 0.6;
      finishRunAndCheckRecord();
    }
    return;
  }

  if (currentMode === "CELEBRATING") {
    celebrationTimer++;
    celebrationAngle += (Math.PI * 2) / 60;
    if (celebrationTimer >= 180) {
      currentMode = "CONGRATS";
    }
    return;
  }

  if (currentMode !== "ACTIVE") return;

  baseScrollX = (baseScrollX + 3.6) % cvs.width;

  if (transparentTimer > 0) {
    transparentTimer--;
  }

  avatar.frameCounter++;
  if (avatar.frameCounter % 7 === 0) {
    avatar.activeFrame = (avatar.activeFrame + 1) % birdFrames.length;
  }

  if (isFastForwarding) {
    fastForwardAnimTimer--;
    avatar.posX += 7;
    if (avatar.posX > cvs.width * 0.65) {
      avatar.posX = cvs.width * 0.65;
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      obstacles[i].xPos -= 14;
      if (!obstacles[i].counted && obstacles[i].xPos + obsWidth < avatar.posX) {
        obstacles[i].counted = true;
      }
      if (obstacles[i].xPos + obsWidth < 0) {
        obstacles.splice(i, 1);
      }
    }

    if (
      currentPoints < fastForwardTargetPoints &&
      fastForwardAnimTimer % 7 === 0
    ) {
      currentPoints++;
      playSfx(sfxPoint);
    }

    if (fastForwardAnimTimer <= 0) {
      currentPoints = Math.max(currentPoints, fastForwardTargetPoints);
      isFastForwarding = false;
      avatar.posX = 60;
      avatar.speedY = 0;
    }
    return;
  }

  avatar.speedY += avatar.pullDown;
  avatar.posY += avatar.speedY;

  const floorY = cvs.height - GROUND_HEIGHT - avatar.boxHeight;
  if (avatar.posY >= floorY) {
    avatar.posY = floorY;
    finishRunAndCheckRecord();
    return;
  }

  if (avatar.posY < 0) {
    avatar.posY = 0;
    avatar.speedY = 0;
  }

  tickTimer++;
  if (tickTimer % 85 === 0) {
    const minH = 50;
    const maxH = cvs.height - GROUND_HEIGHT - 100 - obsGap;
    const topH = Math.floor(Math.random() * (maxH - minH + 1)) + minH;
    const isMoving = Math.random() < 0.35;

    obstacles.push({
      xPos: cvs.width,
      upperH: topH,
      baseUpperH: topH,
      lowerY: topH + obsGap,
      counted: false,
      moving: isMoving,
      movePhase: Math.random() * Math.PI * 2,
      moveRange: 28,
    });
  }

  pickupSpawnTimer++;
  if (pickupSpawnTimer >= 360) {
    spawnPickup();
    pickupSpawnTimer = 0;
  }

  for (let i = pickups.length - 1; i >= 0; i--) {
    pickups[i].x -= 3.6;

    const dx = avatar.posX + avatar.boxWidth / 2 - pickups[i].x;
    const dy = avatar.posY + avatar.boxHeight / 2 - pickups[i].y;
    const dist = Math.hypot(dx, dy);

    if (
      dist <
      pickups[i].radius + Math.max(avatar.boxWidth, avatar.boxHeight) / 2
    ) {
      activatePickup(pickups[i].type);
      pickups.splice(i, 1);
      continue;
    }

    if (pickups[i].x + pickups[i].radius < 0) {
      pickups.splice(i, 1);
    }
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.xPos -= 3.6;

    if (obs.moving) {
      obs.movePhase += 0.04;
      const offset = Math.sin(obs.movePhase) * obs.moveRange;
      const clampedTop = Math.max(
        40,
        Math.min(
          cvs.height - GROUND_HEIGHT - 80 - obsGap,
          obs.baseUpperH + offset,
        ),
      );
      obs.upperH = clampedTop;
      obs.lowerY = clampedTop + obsGap;
    }

    if (!obs.counted && obs.xPos + obsWidth < avatar.posX) {
      currentPoints++;
      obs.counted = true;
      playSfx(sfxPoint);
    }

    const hitsPipe =
      avatar.posX < obs.xPos + obsWidth &&
      avatar.posX + avatar.boxWidth > obs.xPos &&
      (avatar.posY < obs.upperH || avatar.posY + avatar.boxHeight > obs.lowerY);

    if (hitsPipe && transparentTimer === 0) {
      hitObstacle();
      return;
    }

    if (obs.xPos + obsWidth < 0) {
      obstacles.splice(i, 1);
    }
  }
}

function drawGround() {
  const groundY = cvs.height - GROUND_HEIGHT;

  if (baseGraphic.complete && baseGraphic.naturalWidth > 0) {
    cctx.drawImage(
      baseGraphic,
      -baseScrollX,
      groundY,
      cvs.width,
      GROUND_HEIGHT,
    );
    cctx.drawImage(
      baseGraphic,
      cvs.width - baseScrollX,
      groundY,
      cvs.width,
      GROUND_HEIGHT,
    );
  } else {
    cctx.fillStyle = "#ded895";
    cctx.fillRect(0, groundY, cvs.width, GROUND_HEIGHT);
    cctx.fillStyle = "#73bf2e";
    cctx.fillRect(0, groundY, cvs.width, 16);
  }
}

function drawPipePair(obs) {
  cctx.save();
  if (transparentTimer > 0) {
    cctx.globalAlpha = 0.35;
  }

  if (pipeGraphic.complete && pipeGraphic.naturalWidth > 0) {
    const pipeHeight = 320;

    cctx.save();
    cctx.translate(obs.xPos + obsWidth / 2, obs.upperH);
    cctx.scale(1, -1);
    cctx.drawImage(pipeGraphic, -obsWidth / 2, 0, obsWidth, pipeHeight);
    cctx.restore();

    cctx.drawImage(
      pipeGraphic,
      obs.xPos,
      obs.lowerY,
      obsWidth,
      Math.max(pipeHeight, cvs.height - obs.lowerY),
    );
  } else {
    cctx.fillStyle = "#2ecc71";
    cctx.fillRect(obs.xPos, 0, obsWidth, obs.upperH);
    cctx.fillRect(obs.xPos, obs.lowerY, obsWidth, cvs.height - obs.lowerY);
  }

  cctx.restore();
}

function renderGraphics() {
  if (backgroundGraphic.complete && backgroundGraphic.naturalWidth > 0) {
    cctx.drawImage(backgroundGraphic, 0, 0, cvs.width, cvs.height);
  } else {
    cctx.fillStyle = "#70c5ce";
    cctx.fillRect(0, 0, cvs.width, cvs.height);
  }

  obstacles.forEach((obs) => {
    drawPipePair(obs);
  });

  drawGround();

  pickups.forEach((p) => {
    cctx.save();
    cctx.beginPath();
    cctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    cctx.fillStyle = p.type === "transparent" ? "#00e5ff" : "#ffab00";
    cctx.fill();
    cctx.lineWidth = 2;
    cctx.strokeStyle = "#ffffff";
    cctx.stroke();

    cctx.fillStyle = "#000000";
    cctx.font = "bold 11px 'Courier New', monospace";
    cctx.textAlign = "center";
    cctx.textBaseline = "middle";
    cctx.fillText(p.type === "transparent" ? "GHOST" : "FF", p.x, p.y);
    cctx.restore();
  });

  cctx.save();
  cctx.translate(
    avatar.posX + avatar.boxWidth / 2,
    avatar.posY + avatar.boxHeight / 2,
  );

  if (currentMode === "CELEBRATING") {
    cctx.rotate(celebrationAngle);
  } else {
    const tiltAngle = Math.min(
      Math.PI / 2,
      Math.max(-Math.PI / 4, avatar.speedY * 0.1),
    );
    cctx.rotate(tiltAngle);
  }

  if (isFastForwarding) {
    cctx.globalAlpha = 0.75;
  }

  const selectedImage = birdFrames[avatar.activeFrame] || birdFrames[1];
  if (
    selectedImage &&
    selectedImage.complete &&
    selectedImage.naturalWidth > 0
  ) {
    cctx.drawImage(
      selectedImage,
      -avatar.boxWidth / 2,
      -avatar.boxHeight / 2,
      avatar.boxWidth,
      avatar.boxHeight,
    );
  } else {
    cctx.fillStyle = "#f1c40f";
    cctx.fillRect(
      -avatar.boxWidth / 2,
      -avatar.boxHeight / 2,
      avatar.boxWidth,
      avatar.boxHeight,
    );
  }
  cctx.restore();

  cctx.save();
  cctx.font = "bold 28px 'Courier New', monospace";
  cctx.textAlign = "right";
  cctx.textBaseline = "top";
  cctx.strokeStyle = "#000000";
  cctx.lineWidth = 4;
  cctx.strokeText(currentPoints, cvs.width - 16, 14);
  cctx.fillStyle = "#ffffff";
  cctx.fillText(currentPoints, cvs.width - 16, 14);
  cctx.restore();

  if (currentMode === "ACTIVE") {
    cctx.save();
    cctx.font = "bold 13px 'Courier New', monospace";
    cctx.textAlign = "left";
    cctx.textBaseline = "top";
    if (transparentTimer > 0) {
      cctx.fillStyle = "#000000";
      cctx.fillText(
        `PRZEZROCZYSTE: ${(transparentTimer / 60).toFixed(1)}s`,
        14,
        16,
      );
    }
    if (isFastForwarding) {
      cctx.fillStyle = "#000000";
      cctx.fillText("PRZYSPIESZENIE", 14, 34);
    }
    cctx.restore();
  }

  if (currentMode === "READY") {
    cctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    cctx.fillRect(0, 0, cvs.width, cvs.height);

    if (messageGraphic.complete && messageGraphic.naturalWidth > 0) {
      const msgWidth = 184;
      const msgHeight =
        (messageGraphic.naturalHeight / messageGraphic.naturalWidth) * msgWidth;
      cctx.drawImage(
        messageGraphic,
        cvs.width / 2 - msgWidth / 2,
        cvs.height / 2 - msgHeight / 2 - 25,
        msgWidth,
        msgHeight,
      );
    } else {
      cctx.fillStyle = "#ffffff";
      cctx.font = "bold 34px 'Courier New', monospace";
      cctx.textAlign = "center";
      cctx.fillText("FLAPPY BIRD", cvs.width / 2, cvs.height / 2 - 45);
    }

    cctx.fillStyle = "#ffffff";
    cctx.font = "17px 'Courier New', monospace";
    cctx.textAlign = "center";
    cctx.fillText(
      "Naciśnij SPACJĘ, aby zacząć",
      cvs.width / 2,
      cvs.height / 2 + 125,
    );
  }

  if (currentMode === "CONGRATS") {
    cctx.fillStyle = "rgba(0, 0, 0, 0.78)";
    cctx.fillRect(0, 0, cvs.width, cvs.height);

    cctx.fillStyle = "#00ffcc";
    cctx.font = "bold 32px 'Courier New', monospace";
    cctx.textAlign = "center";
    cctx.fillText("GRATULACJE!", cvs.width / 2, cvs.height / 2 - 40);

    cctx.fillStyle = "#ffffff";
    cctx.font = "20px 'Courier New', monospace";
    cctx.fillText("Nowy rekord pobity!", cvs.width / 2, cvs.height / 2 + 5);
    cctx.fillText(
      `Twój wynik: ${currentPoints}`,
      cvs.width / 2,
      cvs.height / 2 + 40,
    );

    cctx.font = "15px 'Courier New', monospace";
    cctx.fillStyle = "#cccccc";
    cctx.fillText(
      "Naciśnij SPACJĘ, aby przejść dalej",
      cvs.width / 2,
      cvs.height / 2 + 95,
    );
  }

  if (currentMode === "OVER") {
    cctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    cctx.fillRect(0, 0, cvs.width, cvs.height);

    const ranking = loadLeaderboard();
    const topScore = ranking.length > 0 ? ranking[0] : 0;

    cctx.textAlign = "center";
    if (gameOverGraphic.complete && gameOverGraphic.naturalWidth > 0) {
      const goWidth = 192;
      const goHeight =
        (gameOverGraphic.naturalHeight / gameOverGraphic.naturalWidth) *
        goWidth;
      cctx.drawImage(
        gameOverGraphic,
        cvs.width / 2 - goWidth / 2,
        cvs.height / 2 - 190,
        goWidth,
        goHeight,
      );
    } else {
      cctx.fillStyle = "#ffffff";
      cctx.font = "bold 34px 'Courier New', monospace";
      cctx.fillText("Game Over", cvs.width / 2, cvs.height / 2 - 155);
    }

    cctx.fillStyle = "#ffffff";
    cctx.font = "17px 'Courier New', monospace";
    cctx.fillText(
      `Najlepszy wynik: ${topScore}`,
      cvs.width / 2,
      cvs.height / 2 - 110,
    );
    cctx.fillText(
      `Poprzedni wynik: ${priorPoints}`,
      cvs.width / 2,
      cvs.height / 2 - 82,
    );

    cctx.font = "bold 16px 'Courier New', monospace";
    cctx.fillText("Top 5 wyników:", cvs.width / 2, cvs.height / 2 - 45);

    cctx.font = "15px 'Courier New', monospace";
    ranking.forEach((val, idx) => {
      cctx.fillText(
        `${idx + 1}. ${val}`,
        cvs.width / 2,
        cvs.height / 2 - 18 + idx * 22,
      );
    });

    // Przycisk /Zagraj ponownie/
    cctx.fillStyle = "#2ecc71";
    cctx.fillRect(
      restartButton.x,
      restartButton.y,
      restartButton.width,
      restartButton.height,
    );
    cctx.strokeStyle = "#ffffff";
    cctx.lineWidth = 2;
    cctx.strokeRect(
      restartButton.x,
      restartButton.y,
      restartButton.width,
      restartButton.height,
    );

    cctx.fillStyle = "#000000";
    cctx.font = "bold 16px 'Courier New', monospace";
    cctx.fillText(
      "Zagraj ponownie",
      cvs.width / 2,
      restartButton.y + restartButton.height / 2 + 5,
    );
  }
}

function mainLoop() {
  updateState();
  renderGraphics();
  requestAnimationFrame(mainLoop);
}
