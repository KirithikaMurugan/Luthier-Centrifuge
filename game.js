// Core Game Engine for G0700 - Luthier Centrifuge
(function () {
  const { ORE_TYPES, LEVELS } = window.LuthierData;
  const Audio = window.LuthierAudio;

  // ---------- DOM REFERENCES ----------
  const screens = {
    menu: document.getElementById('screen-menu'),
    instructions: document.getElementById('screen-instructions'),
    gameplay: document.getElementById('screen-gameplay'),
    result: document.getElementById('screen-result')
  };

  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  const gameCanvas = document.getElementById('game-canvas');
  const ctx = gameCanvas.getContext('2d');
  const stageWrap = document.getElementById('stage-wrap');
  const stageBanner = document.getElementById('stage-banner');

  // Menu & Navigation elements
  const levelChipsEl = document.getElementById('level-chips');
  const levelPreviewName = document.getElementById('level-preview-name');
  const btnPlay = document.getElementById('btn-play');
  const btnInstructions = document.getElementById('btn-instructions');
  const btnSettings = document.getElementById('btn-settings');
  const btnInstrBack = document.getElementById('btn-instr-back');
  const btnInstrPlay = document.getElementById('btn-instr-play');

  // HUD elements
  const hudLevelLabel = document.getElementById('hud-level-label');
  const hudCollected = document.getElementById('hud-collected');
  const hudScore = document.getElementById('hud-score');
  const hudTimer = document.getElementById('hud-timer');
  const btnMute = document.getElementById('btn-mute');
  const btnRestart = document.getElementById('btn-restart');
  const btnPause = document.getElementById('btn-pause');

  // Telemetry elements
  const tempCard = document.getElementById('temp-card');
  const tempPhaseBadge = document.getElementById('temp-phase-badge');
  const tempGaugeThumb = document.getElementById('temp-gauge-thumb');
  const nextOreDot = document.getElementById('next-ore-dot');
  const nextOreName = document.getElementById('next-ore-name');
  const comboBadge = document.getElementById('combo-badge');
  const rpmValue = document.getElementById('rpm-value');
  const rpmGaugeFill = document.getElementById('rpm-gauge-fill');

  // Controls
  const routeBtns = [0, 1, 2, 3].map((i) => document.getElementById(`route-btn-${i}`));
  const routePills = [0, 1, 2, 3].map((i) => document.getElementById(`route-pill-${i}`));
  const btnRotateLeft = document.getElementById('btn-rotate-left');
  const btnRotateRight = document.getElementById('btn-rotate-right');
  const btnStartStop = document.getElementById('btn-start-stop');
  const powerText = document.getElementById('power-text');
  const speedSlider = document.getElementById('speed-slider');
  const speedSliderVal = document.getElementById('speed-slider-val');

  // Result screen elements
  const resultBadge = document.getElementById('result-badge');
  const resultTitle = document.getElementById('result-title');
  const resultSubtitle = document.getElementById('result-subtitle');
  const resScore = document.getElementById('res-score');
  const resCollected = document.getElementById('res-collected');
  const resAccuracy = document.getElementById('res-accuracy');
  const resStatus = document.getElementById('res-status');
  const btnNextLevel = document.getElementById('btn-next-level');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnResultMenu = document.getElementById('btn-result-menu');

  // Modals
  const modalSettings = document.getElementById('modal-settings');
  const btnSettingsClose = document.getElementById('btn-settings-close');
  const btnSettingsDone = document.getElementById('btn-settings-done');
  const btnSettingsMute = document.getElementById('btn-settings-mute');
  const btnSettingsHaptics = document.getElementById('btn-settings-haptics');
  const btnSettingsLabels = document.getElementById('btn-settings-labels');

  const modalPause = document.getElementById('modal-pause');
  const pauseLevelInfo = document.getElementById('pause-level-info');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseRestart = document.getElementById('btn-pause-restart');
  const btnPauseMute = document.getElementById('btn-pause-mute');
  const btnPauseMenu = document.getElementById('btn-pause-menu');

  // ---------- SETTINGS & APP STATE ----------
  let selectedMenuLevel = 1;
  let currentScreen = 'menu';
  let showRouteLabels = true;
  let totalCampaignScore = 0;

  // Starfield background particles
  const stars = Array.from({ length: 55 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.7 + Math.random() * 1.8,
    alpha: 0.25 + Math.random() * 0.65,
    twinkle: 0.6 + Math.random() * 2.2,
    phase: Math.random() * Math.PI * 2
  }));

  // ---------- GAMEPLAY STATE ----------
  const state = {
    active: false,
    paused: false,
    finishing: false,
    finishDelay: 0,
    levelIndex: 0,
    level: LEVELS[0],
    machineRunning: false,
    speedSetting: 2.5,
    drumAngle: 0,
    ringStep: 0,
    ringAngle: 0,
    selectedRoute: 0, // 0=Top, 1=Right, 2=Bottom, 3=Left
    score: 0,
    collected: 0,
    attempts: 0,
    combo: 0,
    timeLeft: 60,
    spawnTimer: 0.2,
    fretPhase: 0,
    tempTime: 0,
    tempValue: 0, // -1 (cold) to +1 (hot)
    tempPhase: 'normal',
    tempMultiplier: 1.0,
    stringCycleTimer: 0,
    routes: [
      { state: 'open', timer: 0 },
      { state: 'open', timer: 0 },
      { state: 'open', timer: 0 },
      { state: 'open', timer: 0 }
    ],
    drumOres: [],
    flyingOres: [],
    particles: [],
    floatingTexts: [],
    bannerTimer: 0
  };

  let canvasSize = 320;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let lastFrameTime = performance.now();

  // ---------- RESIZE HANDLING ----------
  function resizeCanvases() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    const appRect = bgCanvas.parentElement.getBoundingClientRect();
    bgCanvas.width = Math.max(1, Math.floor(appRect.width * dpr));
    bgCanvas.height = Math.max(1, Math.floor(appRect.height * dpr));

    const wrapRect = stageWrap.getBoundingClientRect();
    const minSide = Math.max(180, Math.floor(Math.min(wrapRect.width, wrapRect.height)));
    canvasSize = minSide;
    gameCanvas.style.width = `${minSide}px`;
    gameCanvas.style.height = `${minSide}px`;
    gameCanvas.width = Math.floor(minSide * dpr);
    gameCanvas.height = Math.floor(minSide * dpr);
  }

  window.addEventListener('resize', resizeCanvases);
  if (window.ResizeObserver) {
    new ResizeObserver(resizeCanvases).observe(stageWrap);
  }

  // ---------- SCREEN & MODAL CONTROLS ----------
  function showScreen(name) {
    currentScreen = name;
    Object.keys(screens).forEach((key) => {
      screens[key].classList.toggle('active', key === name);
    });
    if (name === 'gameplay') {
      requestAnimationFrame(resizeCanvases);
    }
    if (name !== 'gameplay') {
      Audio.stopHum();
    }
  }

  function syncAudioUI() {
    const muted = Audio.muted;
    btnMute.textContent = muted ? '🔇' : '🔊';
    btnSettingsMute.textContent = muted ? 'OFF' : 'ON';
    btnSettingsMute.classList.toggle('on', !muted);
    btnPauseMute.textContent = muted ? '🔇 SOUND: OFF' : '🔊 SOUND: ON';

    btnSettingsHaptics.textContent = Audio.haptics ? 'ON' : 'OFF';
    btnSettingsHaptics.classList.toggle('on', Audio.haptics);

    btnSettingsLabels.textContent = showRouteLabels ? 'ON' : 'OFF';
    btnSettingsLabels.classList.toggle('on', showRouteLabels);
    updateRouteButtons();
  }

  function toggleMute() {
    Audio.setMuted(!Audio.muted);
    if (!Audio.muted) {
      Audio.playClick();
    }
    syncAudioUI();
  }

  // ---------- MENU INTERACTIONS ----------
  levelChipsEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.level-chip');
    if (!chip) return;
    Audio.playClick();
    selectedMenuLevel = Number(chip.dataset.level);
    document.querySelectorAll('.level-chip').forEach((c) => {
      c.classList.toggle('selected', Number(c.dataset.level) === selectedMenuLevel);
    });
    const lvl = LEVELS[selectedMenuLevel - 1];
    levelPreviewName.textContent = lvl.title;
  });

  btnPlay.addEventListener('click', () => {
    Audio.playClick();
    totalCampaignScore = 0;
    startLevel(selectedMenuLevel - 1);
  });

  btnInstructions.addEventListener('click', () => {
    Audio.playClick();
    showScreen('instructions');
  });

  btnInstrBack.addEventListener('click', () => {
    Audio.playClick();
    showScreen('menu');
  });

  btnInstrPlay.addEventListener('click', () => {
    Audio.playClick();
    totalCampaignScore = 0;
    startLevel(selectedMenuLevel - 1);
  });

  btnSettings.addEventListener('click', () => {
    Audio.playClick();
    modalSettings.classList.add('open');
  });

  function closeSettings() {
    Audio.playClick();
    modalSettings.classList.remove('open');
  }
  btnSettingsClose.addEventListener('click', closeSettings);
  btnSettingsDone.addEventListener('click', closeSettings);

  btnSettingsMute.addEventListener('click', toggleMute);
  btnSettingsHaptics.addEventListener('click', () => {
    Audio.haptics = !Audio.haptics;
    Audio.playClick();
    Audio.vibrate(15);
    syncAudioUI();
  });
  btnSettingsLabels.addEventListener('click', () => {
    showRouteLabels = !showRouteLabels;
    Audio.playClick();
    syncAudioUI();
  });

  // ---------- LEVEL INITIALIZATION ----------
  function startLevel(levelIdx) {
    const lvl = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, levelIdx))];
    state.active = true;
    state.paused = false;
    state.finishing = false;
    state.finishDelay = 0;
    state.levelIndex = lvl.id - 1;
    state.level = lvl;
    state.machineRunning = false;
    state.speedSetting = Number(speedSlider.value) || 2.5;
    state.drumAngle = 0;
    state.ringStep = 0;
    state.ringAngle = 0;
    state.selectedRoute = 0;
    state.score = 0;
    state.collected = 0;
    state.attempts = 0;
    state.combo = 0;
    state.timeLeft = lvl.timeLimit;
    state.spawnTimer = 0.15;
    state.fretPhase = 0;
    state.tempTime = 0;
    state.tempValue = 0;
    state.tempPhase = 'normal';
    state.tempMultiplier = 1.0;
    state.stringCycleTimer = lvl.stringsEnabled ? 2.5 : 99;
    state.routes = [0, 1, 2, 3].map(() => ({ state: 'open', timer: 0 }));
    state.drumOres = [];
    state.flyingOres = [];
    state.particles = [];
    state.floatingTexts = [];

    // Seed initial mixed ores inside drum so player sees them immediately
    for (let i = 0; i < 3; i++) {
      spawnDrumOre();
    }

    modalPause.classList.remove('open');
    showScreen('gameplay');
    showBanner(lvl.banner, 4.2);
    updatePowerButton();
    updateHUD();
    updateRouteButtons();
  }

  function showBanner(text, seconds = 2.8) {
    stageBanner.textContent = text;
    stageBanner.classList.add('visible');
    state.bannerTimer = seconds;
  }

  function spawnDrumOre() {
    if (state.drumOres.length >= 6) return;
    const pool = state.level.ores;
    const type = pool[Math.floor(Math.random() * pool.length)];
    state.drumOres.push({
      type,
      orbitAngle: Math.random() * Math.PI * 2,
      orbitRadius: 0.25 + Math.random() * 0.45,
      charge: state.drumOres.length === 0 ? 0.25 : 0
    });
  }

  // ---------- GAMEPLAY CONTROLS ----------
  function updatePowerButton() {
    btnStartStop.classList.toggle('running', state.machineRunning);
    btnStartStop.classList.toggle('stopped', !state.machineRunning);
    powerText.textContent = state.machineRunning ? 'STOP' : 'START';
  }

  function toggleMachinePower() {
    if (!state.active || state.paused || state.finishing) return;
    state.machineRunning = !state.machineRunning;
    Audio.playClick();
    Audio.vibrate(16);
    updatePowerButton();
    if (state.machineRunning) {
      showBanner('Centrifuge Spinning!', 1.5);
    } else {
      Audio.stopHum();
    }
  }

  function rotateRing(delta) {
    if (!state.active || state.paused || state.finishing) return;
    state.ringStep += delta;
    Audio.playRotate();
    Audio.vibrate(10);
    updateRouteButtons();
  }

  function selectRoute(routeIndex) {
    if (!state.active || state.paused || state.finishing) return;
    state.selectedRoute = routeIndex;
    Audio.playClick();
    Audio.vibrate(10);
    updateRouteButtons();
  }

  btnStartStop.addEventListener('click', toggleMachinePower);
  btnRotateLeft.addEventListener('click', () => rotateRing(-1));
  btnRotateRight.addEventListener('click', () => rotateRing(1));

  routeBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectRoute(idx));
  });

  speedSlider.addEventListener('input', () => {
    state.speedSetting = Number(speedSlider.value);
    speedSliderVal.textContent = `${state.speedSetting.toFixed(1)}x`;
  });

  // Canvas direct tap to select nearest route
  gameCanvas.addEventListener('pointerdown', (e) => {
    if (!state.active || state.paused || state.finishing) return;
    const rect = gameCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const dist = Math.hypot(x, y);
    if (dist < rect.width * 0.16) {
      toggleMachinePower();
      return;
    }
    // Map angle to Top(0), Right(1), Bottom(2), Left(3)
    const angle = Math.atan2(y, x); // 0 = Right, -PI/2 = Top
    const deg = ((angle * 180) / Math.PI + 450) % 360; // 0 = Top
    const route = Math.floor((deg + 45) / 90) % 4;
    selectRoute(route);
  });

  // HUD quick actions
  btnMute.addEventListener('click', toggleMute);
  btnPauseMute.addEventListener('click', toggleMute);

  btnRestart.addEventListener('click', () => {
    Audio.playClick();
    startLevel(state.levelIndex);
  });

  btnPause.addEventListener('click', () => {
    if (!state.active || state.finishing) return;
    Audio.playClick();
    state.paused = true;
    Audio.stopHum();
    pauseLevelInfo.textContent = state.level.title;
    modalPause.classList.add('open');
  });

  btnResume.addEventListener('click', () => {
    Audio.playClick();
    state.paused = false;
    lastFrameTime = performance.now();
    modalPause.classList.remove('open');
  });

  btnPauseRestart.addEventListener('click', () => {
    Audio.playClick();
    startLevel(state.levelIndex);
  });

  btnPauseMenu.addEventListener('click', () => {
    Audio.playClick();
    state.active = false;
    state.paused = false;
    Audio.stopHum();
    modalPause.classList.remove('open');
    showScreen('menu');
  });

  // Result buttons
  btnNextLevel.addEventListener('click', () => {
    Audio.playClick();
    if (state.levelIndex + 1 < LEVELS.length) {
      startLevel(state.levelIndex + 1);
    } else {
      showScreen('menu');
    }
  });

  btnPlayAgain.addEventListener('click', () => {
    Audio.playClick();
    startLevel(state.levelIndex);
  });

  btnResultMenu.addEventListener('click', () => {
    Audio.playClick();
    showScreen('menu');
  });

  // ---------- HELPER: SLOT COLOR AT ROUTE ----------
  function getSlotIndexAtRoute(routeIndex) {
    // Rotating outer ring clockwise (+1 step) moves slot 0 from Top to Right.
    return (((routeIndex - state.ringStep) % 4) + 4) % 4;
  }

  function getOreTypeAtRoute(routeIndex) {
    const slotIdx = getSlotIndexAtRoute(routeIndex);
    return state.level.ringSlots[slotIdx];
  }

  function updateRouteButtons() {
    for (let i = 0; i < 4; i++) {
      const btn = routeBtns[i];
      const pill = routePills[i];
      const oreKey = getOreTypeAtRoute(i);
      const ore = ORE_TYPES[oreKey];
      const rState = state.routes[i].state;

      btn.classList.toggle('active', state.selectedRoute === i);
      btn.classList.toggle('blocked', rState === 'blocked');

      if (rState === 'blocked') {
        pill.textContent = 'BLOCKED';
        pill.style.background = 'rgba(244, 63, 94, 0.32)';
        pill.style.color = '#fda4af';
      } else if (rState === 'warning') {
        pill.textContent = 'TENSION!';
        pill.style.background = 'rgba(249, 115, 22, 0.32)';
        pill.style.color = '#fdba74';
      } else {
        pill.textContent = showRouteLabels ? ore.short : '●';
        pill.style.background = `${ore.color}30`;
        pill.style.color = ore.glow;
      }
    }
  }

  function updateHUD() {
    const lvl = state.level;
    hudLevelLabel.textContent = `LVL ${lvl.id}/${LEVELS.length}`;
    hudCollected.textContent = `${state.collected} / ${lvl.targetOres}`;
    hudScore.textContent = String(state.score);

    const secs = Math.max(0, Math.ceil(state.timeLeft));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    hudTimer.textContent = `${mm}:${ss}`;
    hudTimer.classList.toggle('warning', secs <= 10);

    // Next Ore indicator
    const lead = state.drumOres[0];
    if (lead) {
      const ore = ORE_TYPES[lead.type];
      nextOreDot.style.background = ore.color;
      nextOreDot.style.boxShadow = `0 0 10px ${ore.glow}`;
      nextOreName.textContent = ore.name;
      nextOreName.style.color = ore.glow;
    } else {
      nextOreDot.style.background = '#475569';
      nextOreDot.style.boxShadow = 'none';
      nextOreName.textContent = 'LOADING';
      nextOreName.style.color = '#94a3b8';
    }

    comboBadge.textContent = `x${Math.max(1, state.combo)}`;

    // Temperature gauge (-1..+1 mapped to 8%..92%)
    const thumbPct = 50 + state.tempValue * 42;
    tempGaugeThumb.style.left = `${thumbPct}%`;
    tempCard.classList.toggle('hot', state.tempPhase === 'hot');
    tempCard.classList.toggle('cold', state.tempPhase === 'cold');
    tempPhaseBadge.className = `phase-badge ${state.tempPhase}`;
    if (!lvl.tempEnabled) {
      tempPhaseBadge.textContent = 'STABLE';
    } else if (state.tempPhase === 'hot') {
      tempPhaseBadge.textContent = 'EXPANSION';
    } else if (state.tempPhase === 'cold') {
      tempPhaseBadge.textContent = 'CONTRACT';
    } else {
      tempPhaseBadge.textContent = 'OPTIMAL';
    }

    // RPM meter
    const effectiveSpeed = state.machineRunning ? state.speedSetting * state.tempMultiplier : 0;
    const rpm = Math.round(effectiveSpeed * 60);
    rpmValue.textContent = `${rpm} RPM`;
    rpmGaugeFill.style.width = `${Math.min(100, (effectiveSpeed / 6.5) * 100)}%`;
  }

  // ---------- SIMULATION UPDATE ----------
  function updateGameplay(dt) {
    const lvl = state.level;

    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) {
        stageBanner.classList.remove('visible');
      }
    }

    // Smoothly interpolate outer collector ring angle
    const targetRingAngle = state.ringStep * (Math.PI / 2);
    state.ringAngle += (targetRingAngle - state.ringAngle) * Math.min(1, dt * 13);

    // Fret harmonic wave moves continuously
    state.fretPhase = (state.fretPhase + dt * lvl.fretSpeed) % 1;

    // Temperature simulation
    if (lvl.tempEnabled) {
      state.tempTime += dt;
      state.tempValue = Math.sin((state.tempTime / lvl.tempPeriod) * Math.PI * 2);
      const prevPhase = state.tempPhase;
      if (state.tempValue > 0.35) {
        state.tempPhase = 'hot';
        state.tempMultiplier = 1.15 + (state.tempValue - 0.35) * 0.42;
      } else if (state.tempValue < -0.35) {
        state.tempPhase = 'cold';
        state.tempMultiplier = 0.85 - (-0.35 - state.tempValue) * 0.32;
      } else {
        state.tempPhase = 'normal';
        state.tempMultiplier = 1.0;
      }
      if (prevPhase !== state.tempPhase && state.tempPhase !== 'normal') {
        Audio.playTempShift(state.tempPhase === 'hot');
        showBanner(
          state.tempPhase === 'hot'
            ? 'Thermal Expansion: Speed Boost!'
            : 'Thermal Contraction: Drum Slowed!',
          2.1
        );
      }
    } else {
      state.tempValue = 0;
      state.tempPhase = 'normal';
      state.tempMultiplier = 1.0;
    }

    // String tension route obstacle simulation
    if (lvl.stringsEnabled && !state.finishing) {
      let routeChanged = false;
      for (let i = 0; i < 4; i++) {
        const r = state.routes[i];
        if (r.state === 'warning') {
          r.timer -= dt;
          if (r.timer <= 0) {
            r.state = 'blocked';
            r.timer = lvl.stringDuration;
            routeChanged = true;
          }
        } else if (r.state === 'blocked') {
          r.timer -= dt;
          if (r.timer <= 0) {
            r.state = 'open';
            r.timer = 0;
            routeChanged = true;
          }
        }
      }

      state.stringCycleTimer -= dt;
      if (state.stringCycleTimer <= 0) {
        state.stringCycleTimer = lvl.stringInterval;
        const activeCount = state.routes.filter((r) => r.state !== 'open').length;
        if (activeCount < lvl.maxBlockedRoutes) {
          const openIndices = [0, 1, 2, 3].filter((idx) => state.routes[idx].state === 'open');
          if (openIndices.length > 2) {
            const pick = openIndices[Math.floor(Math.random() * openIndices.length)];
            state.routes[pick].state = 'warning';
            state.routes[pick].timer = 1.6;
            routeChanged = true;
          }
        }
      }

      if (routeChanged) {
        updateRouteButtons();
      }
    }

    // Centrifuge drum & ore separation
    const speedFactor = (0.55 + state.speedSetting * 0.28) * state.tempMultiplier;
    Audio.updateHum(state.machineRunning && !state.finishing, speedFactor);

    if (state.machineRunning && !state.finishing) {
      state.drumAngle += dt * (1.8 + state.speedSetting * 0.95) * state.tempMultiplier;

      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnDrumOre();
        state.spawnTimer = Math.max(0.55, lvl.spawnInterval / Math.max(0.7, speedFactor));
      }

      // Spin ores inside the drum and charge lead ore
      state.drumOres.forEach((ore, idx) => {
        ore.orbitAngle += dt * (2.6 + state.speedSetting * 0.7) * state.tempMultiplier * (idx === 0 ? 1.2 : 1);
        if (idx === 0) {
          ore.charge += dt * lvl.separationRate * speedFactor;
        }
      });

      // Launch ready lead ore along selected route
      if (state.drumOres.length > 0 && state.drumOres[0].charge >= 1.0) {
        const ready = state.drumOres.shift();
        const resonant = state.fretPhase >= 0.32 && state.fretPhase <= 0.76;
        state.flyingOres.push({
          type: ready.type,
          route: state.selectedRoute,
          progress: 0, // 0 = drum rim, 1 = collector ring
          resonant,
          bounced: false
        });
        Audio.playLaunch();
        if (state.drumOres.length === 0) {
          spawnDrumOre();
        }
      }
    }

    // Update flying ores
    for (let i = state.flyingOres.length - 1; i >= 0; i--) {
      const f = state.flyingOres[i];
      if (!f.bounced) {
        f.progress += dt * 2.15;

        // Check string tension block at midpoint (progress ~ 0.56)
        if (f.progress >= 0.52 && f.progress <= 0.65 && state.routes[f.route].state === 'blocked') {
          f.bounced = true;
          state.attempts += 1;
          state.combo = 0;
          Audio.playMiss();
          Audio.vibrate(25);
          spawnRouteParticles(f.route, 0.56, '#fb7185', 14);
          spawnFloatingText(f.route, 0.56, 'STRING BLOCKED!', '#fda4af');
          state.flyingOres.splice(i, 1);
          continue;
        }

        // Reached outer collector ring
        if (f.progress >= 1.0) {
          resolveCollection(f);
          state.flyingOres.splice(i, 1);
        }
      }
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Floating texts
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const t = state.floatingTexts[i];
      t.y -= dt * 28;
      t.life -= dt;
      if (t.life <= 0) state.floatingTexts.splice(i, 1);
    }

    // Timer & win/lose check
    if (!state.finishing) {
      state.timeLeft -= dt;
      if (state.collected >= lvl.targetOres) {
        state.finishing = true;
        state.finishDelay = 0.55;
        state.machineRunning = false;
        updatePowerButton();
        Audio.stopHum();
      } else if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.finishing = true;
        state.finishDelay = 0.35;
        state.machineRunning = false;
        updatePowerButton();
        Audio.stopHum();
      }
    } else {
      state.finishDelay -= dt;
      if (state.finishDelay <= 0) {
        finishLevel(state.collected >= lvl.targetOres);
      }
    }

    updateHUD();
  }

  function resolveCollection(flyingOre) {
    state.attempts += 1;
    const expectedType = getOreTypeAtRoute(flyingOre.route);
    const oreInfo = ORE_TYPES[flyingOre.type];

    if (expectedType === flyingOre.type) {
      state.collected += 1;
      state.combo += 1;
      const base = 100;
      const comboBonus = Math.min(100, (state.combo - 1) * 20);
      const speedBonus = Math.round((state.speedSetting - 1) * 15);
      const fretBonus = flyingOre.resonant ? 50 : 0;
      const gained = base + comboBonus + speedBonus + fretBonus;
      state.score += gained;

      Audio.playCollect(state.combo, flyingOre.resonant);
      Audio.vibrate(14);
      spawnRouteParticles(flyingOre.route, 1.0, oreInfo.glow, flyingOre.resonant ? 22 : 14);
      spawnFloatingText(
        flyingOre.route,
        0.92,
        flyingOre.resonant ? `+${gained} RESONANCE!` : `+${gained}`,
        flyingOre.resonant ? '#fde68a' : oreInfo.glow
      );
    } else {
      state.combo = 0;
      Audio.playMiss();
      Audio.vibrate(28);
      spawnRouteParticles(flyingOre.route, 1.0, '#fb7185', 12);
      spawnFloatingText(
        flyingOre.route,
        0.92,
        expectedType === 'empty' ? 'SEALED SLOT!' : 'WRONG RING!',
        '#fda4af'
      );
    }
  }

  function routeCoords(routeIndex, normDist) {
    const cx = canvasSize / 2;
    const cy = canvasSize / 2;
    const drumR = canvasSize * 0.21;
    const ringR = canvasSize * 0.41;
    const r = drumR + (ringR - drumR) * normDist;
    const angle = -Math.PI / 2 + routeIndex * (Math.PI / 2);
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r
    };
  }

  function spawnRouteParticles(routeIndex, normDist, color, count) {
    const pos = routeCoords(routeIndex, normDist);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      state.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3.5,
        color,
        life: 0.4 + Math.random() * 0.35,
        maxLife: 0.75
      });
    }
  }

  function spawnFloatingText(routeIndex, normDist, text, color) {
    const pos = routeCoords(routeIndex, normDist);
    state.floatingTexts.push({
      x: pos.x,
      y: pos.y,
      text,
      color,
      life: 0.9,
      maxLife: 0.9
    });
  }

  function finishLevel(won) {
    state.active = false;
    Audio.stopHum();

    const lvl = state.level;
    const timeBonus = won ? Math.round(state.timeLeft * 10) : 0;
    const finalScore = state.score + timeBonus;
    if (won) totalCampaignScore += finalScore;

    const accuracy = state.attempts > 0 ? Math.min(100, Math.round((state.collected / state.attempts) * 100)) : 100;

    resultBadge.textContent = `STAGE ${lvl.id} OF ${LEVELS.length}`;
    resScore.textContent = String(finalScore);
    resCollected.textContent = `${state.collected} / ${lvl.targetOres}`;
    resAccuracy.textContent = `${accuracy}%`;

    if (won) {
      Audio.playLevelComplete();
      const isFinal = lvl.id === LEVELS.length;
      resultTitle.textContent = isFinal ? 'WORKSHOP MASTERED!' : 'LEVEL COMPLETE!';
      resultTitle.className = 'result-title win';
      resultSubtitle.textContent = isFinal
        ? `All 5 stages conquered! Campaign Score: ${totalCampaignScore}`
        : `Time Bonus +${timeBonus}! Ready for Stage ${lvl.id + 1}.`;
      resStatus.textContent = 'PASSED';
      resStatus.style.color = '#34d399';
      btnNextLevel.style.display = isFinal ? 'none' : 'inline-flex';
    } else {
      Audio.playLevelFail();
      resultTitle.textContent = 'TIME EXPIRED';
      resultTitle.className = 'result-title lose';
      resultSubtitle.textContent = 'Align matching collector rings and watch string blocks.';
      resStatus.textContent = 'RETRY';
      resStatus.style.color = '#fbbf24';
      btnNextLevel.style.display = 'none';
    }

    showScreen('result');
  }

  // ---------- 2D RENDERING ----------
  function drawBackground(nowSec) {
    const w = bgCanvas.width;
    const h = bgCanvas.height;
    bgCtx.clearRect(0, 0, w, h);

    // Subtle cosmic nebula glow
    const grad = bgCtx.createRadialGradient(w * 0.5, h * 0.35, w * 0.05, w * 0.5, h * 0.35, w * 0.75);
    grad.addColorStop(0, 'rgba(124, 58, 237, 0.16)');
    grad.addColorStop(0.5, 'rgba(37, 99, 235, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    bgCtx.fillStyle = grad;
    bgCtx.fillRect(0, 0, w, h);

    for (const s of stars) {
      const a = s.alpha * (0.55 + 0.45 * Math.sin(nowSec * s.twinkle + s.phase));
      bgCtx.fillStyle = `rgba(226, 232, 240, ${a.toFixed(3)})`;
      bgCtx.beginPath();
      bgCtx.arc(s.x * w, s.y * h, s.r * dpr, 0, Math.PI * 2);
      bgCtx.fill();
    }
  }

  function drawOreShape(c, x, y, radius, typeKey) {
    const ore = ORE_TYPES[typeKey];
    if (!ore || typeKey === 'empty') return;

    c.save();
    c.translate(x, y);
    c.shadowColor = ore.glow;
    c.shadowBlur = 12;
    c.fillStyle = ore.color;
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1.6;

    c.beginPath();
    if (ore.shape === 'diamond') {
      c.moveTo(0, -radius);
      c.lineTo(radius * 0.85, 0);
      c.lineTo(0, radius);
      c.lineTo(-radius * 0.85, 0);
      c.closePath();
    } else if (ore.shape === 'hex') {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
    } else if (ore.shape === 'triangle') {
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
        const px = Math.cos(a) * radius * 1.05;
        const py = Math.sin(a) * radius * 1.05;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
    } else {
      // Star
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? radius * 1.08 : radius * 0.52;
        const a = -Math.PI / 2 + (i * Math.PI) / 4;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
    }
    c.fill();
    c.stroke();
    c.restore();
  }

  function renderGameplay(nowSec) {
    if (currentScreen !== 'gameplay') return;

    ctx.save();
    ctx.scale(dpr, dpr);
    const s = canvasSize;
    const cx = s / 2;
    const cy = s / 2;
    ctx.clearRect(0, 0, s, s);

    const outerR = s * 0.425;
    const innerRingR = s * 0.355;
    const drumR = s * 0.205;

    // 1. Ambient Temperature Aura around machine
    if (state.level.tempEnabled) {
      const auraColor =
        state.tempPhase === 'hot'
          ? 'rgba(249, 115, 22, 0.22)'
          : state.tempPhase === 'cold'
          ? 'rgba(56, 189, 248, 0.22)'
          : 'rgba(139, 92, 246, 0.12)';
      const aura = ctx.createRadialGradient(cx, cy, drumR * 0.5, cx, cy, outerR * 1.12);
      aura.addColorStop(0, auraColor);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 1.12, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Soundboard Acoustic Base & Fret Bridges (4 radial channels)
    for (let r = 0; r < 4; r++) {
      const angle = -Math.PI / 2 + r * (Math.PI / 2);
      const isSelected = state.selectedRoute === r;
      const routeState = state.routes[r].state;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      // Channel track
      ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.18)' : 'rgba(30, 41, 88, 0.5)';
      ctx.strokeStyle = isSelected ? 'rgba(103, 232, 249, 0.85)' : 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(drumR - 4, -13, innerRingR - drumR + 8, 26, 6);
      } else {
        ctx.rect(drumR - 4, -13, innerRingR - drumR + 8, 26);
      }
      ctx.fill();
      ctx.stroke();

      // Acoustic fret bars along bridge
      for (let f = 1; f <= 3; f++) {
        const fx = drumR + ((innerRingR - drumR) * f) / 4;
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(fx, -11);
        ctx.lineTo(fx, 11);
        ctx.stroke();
      }

      // Moving Soundboard Harmonic Fret Pulse
      const pulseX = drumR + (innerRingR - drumR) * state.fretPhase;
      const inSweetSpot = state.fretPhase >= 0.32 && state.fretPhase <= 0.76;
      ctx.strokeStyle = inSweetSpot ? 'rgba(253, 224, 71, 0.85)' : 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = inSweetSpot ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(pulseX, -12);
      ctx.lineTo(pulseX, 12);
      ctx.stroke();

      // Laser guide on active route
      if (isSelected && routeState !== 'blocked') {
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.5)';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(drumR, 0);
        ctx.lineTo(innerRingR, 0);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // String tension obstacle across route
      if (routeState === 'warning' || routeState === 'blocked') {
        const blockX = drumR + (innerRingR - drumR) * 0.56;
        const vib = routeState === 'blocked' ? Math.sin(nowSec * 48) * 3 : 0;
        const flash = routeState === 'warning' ? 0.4 + 0.6 * Math.abs(Math.sin(nowSec * 12)) : 1;

        ctx.strokeStyle =
          routeState === 'blocked'
            ? `rgba(251, 113, 133, ${flash})`
            : `rgba(251, 146, 60, ${flash})`;
        ctx.lineWidth = routeState === 'blocked' ? 4 : 2.5;
        ctx.shadowColor = routeState === 'blocked' ? '#f43f5e' : '#f97316';
        ctx.shadowBlur = 10;

        for (let st = -1; st <= 1; st += 2) {
          ctx.beginPath();
          ctx.moveTo(blockX + st * 4, -22);
          ctx.quadraticCurveTo(blockX + st * 4 + vib, 0, blockX + st * 4, 22);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    // 3. Outer Rotating Collector Ring (4 curved collector pods)
    const arcSpan = Math.PI * 0.36;
    for (let slot = 0; slot < 4; slot++) {
      const oreKey = state.level.ringSlots[slot];
      const ore = ORE_TYPES[oreKey];
      const centerAngle = -Math.PI / 2 + slot * (Math.PI / 2) + state.ringAngle;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, centerAngle - arcSpan / 2, centerAngle + arcSpan / 2);
      ctx.arc(cx, cy, innerRingR, centerAngle + arcSpan / 2, centerAngle - arcSpan / 2, true);
      ctx.closePath();

      ctx.fillStyle = oreKey === 'empty' ? 'rgba(30, 41, 59, 0.55)' : `${ore.color}36`;
      ctx.strokeStyle = oreKey === 'empty' ? 'rgba(100, 116, 139, 0.45)' : ore.glow;
      ctx.lineWidth = oreKey === 'empty' ? 1.5 : 2.8;
      if (oreKey !== 'empty') {
        ctx.shadowColor = ore.color;
        ctx.shadowBlur = 12;
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Collector emblem inside pod
      const midR = (outerR + innerRingR) / 2;
      const ex = cx + Math.cos(centerAngle) * midR;
      const ey = cy + Math.sin(centerAngle) * midR;
      if (oreKey !== 'empty') {
        drawOreShape(ctx, ex, ey, s * 0.025, oreKey);
      } else {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.beginPath();
        ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Central Rotating Centrifuge Drum
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.drumAngle);

    // Outer casing glow
    const drumGrad = ctx.createRadialGradient(0, 0, drumR * 0.15, 0, 0, drumR);
    drumGrad.addColorStop(0, '#312e81');
    drumGrad.addColorStop(0.68, '#1e1b4b');
    drumGrad.addColorStop(1, '#0f172a');

    ctx.fillStyle = drumGrad;
    ctx.strokeStyle = state.machineRunning ? '#67e8f9' : '#6366f1';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = state.machineRunning ? '#38bdf8' : '#7c3aed';
    ctx.shadowBlur = state.machineRunning ? 18 : 10;
    ctx.beginPath();
    ctx.arc(0, 0, drumR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Soundboard fret spokes inside drum
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * drumR * 0.25, Math.sin(a) * drumR * 0.25);
      ctx.lineTo(Math.cos(a) * drumR * 0.92, Math.sin(a) * drumR * 0.92);
      ctx.stroke();
    }

    // Inner acoustic core ring
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, drumR * 0.54, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    // 5. Ores inside the spinning drum
    for (let i = state.drumOres.length - 1; i >= 0; i--) {
      const oreObj = state.drumOres[i];
      if (i === 0) {
        // Lead ore sits near center with charge ring
        const pulseR = drumR * 0.36;
        const oreInfo = ORE_TYPES[oreObj.type];
        ctx.save();
        ctx.strokeStyle = oreInfo.glow;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(cx, cy, pulseR, -Math.PI / 2, -Math.PI / 2 + oreObj.charge * Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawOreShape(ctx, cx, cy, s * 0.036, oreObj.type);
      } else {
        const r = drumR * (0.55 + oreObj.orbitRadius * 0.28);
        const ox = cx + Math.cos(oreObj.orbitAngle) * r;
        const oy = cy + Math.sin(oreObj.orbitAngle) * r;
        drawOreShape(ctx, ox, oy, s * 0.022, oreObj.type);
      }
    }

    // If machine stopped, subtle tap hint in center
    if (!state.machineRunning && !state.finishing) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.86)';
      ctx.font = `700 ${Math.round(s * 0.035)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('TAP START', cx, cy + drumR + s * 0.048);
    }

    // 6. Flying Ores traveling along fret routes
    for (const f of state.flyingOres) {
      const pos = routeCoords(f.route, f.progress);
      drawOreShape(ctx, pos.x, pos.y, s * 0.032, f.type);
    }

    // 7. Particles
    for (const p of state.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 8. Floating score/feedback texts
    for (const t of state.floatingTexts) {
      const alpha = Math.max(0, t.life / t.maxLife);
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${Math.round(s * 0.038)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(t.text, t.x + 1, t.y + 1);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  // ---------- MAIN ANIMATION LOOP ----------
  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    const nowSec = now / 1000;

    drawBackground(nowSec);

    if (currentScreen === 'gameplay' && state.active && !state.paused) {
      updateGameplay(dt);
    }
    renderGameplay(nowSec);

    requestAnimationFrame(loop);
  }

  // Initial setup
  resizeCanvases();
  syncAudioUI();
  requestAnimationFrame(loop);
})();
