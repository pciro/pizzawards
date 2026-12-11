/**
 * PizzArcade Awards 2026 — Automated Digital Presenter & Post-Show "Pizzino"
 * Replaces Ciro in the post-event digital edition: introduces the show,
 * walks from square to square revealing all 19 winners with tailored reactions,
 * sings "RUBA TUTTO GTAAAA" for GOTY, bids farewell, and performs the Outro sketches.
 */
(() => {
  'use strict';

  const kit = window.PizzArcade?.CartoonKit;
  if (!kit) return;

  const {
    INK,
    PALETTE,
    clamp,
    lerp,
    easeOutBack,
    roundRectPath,
    strokeAndFill,
    drawComicBurst,
    drawPizzino,
    drawCrocche,
    drawSofa,
    drawMusicNotes,
    drawKetchupSplat,
    drawPizzinaNpc,
    drawGtaSportsCar,
    drawWantedStarsHud
  } = kit;

  const SUSPENSE_HOP_QUIPS = [
    'RULLO DI TAMBURI...',
    'OCCHIOOO!',
    'FORSE QUESTO?!',
    'MI TREMA LA CROSTA!',
    'SUSPENSE!!',
    'CI SIAMO QUASI!'
  ];

  const OUTRO_SONG_COMMENTS = [
    {
      t0: 0,
      t1: 29.5,
      lines: [
        'Guarda che cartone vuoto!',
        'Oh-oh-oh PizzArcade! ♪',
        'Zero briciole rimaste ahah!'
      ]
    },
    {
      t0: 29.5,
      t1: 63.0,
      lines: [
        'Povero Geoff in America ahah!',
        'I premi veri li abbiam dati noi!',
        'La festicciola di Geoff!!'
      ]
    },
    {
      t0: 63.0,
      t1: 95.6,
      lines: [
        'Vero! Solo per i trailer!',
        'Che ritornello clamoroso! ♪',
        'Dei suoi premi non ci importa!'
      ]
    },
    {
      t0: 95.6,
      t1: 126.0,
      lines: [
        'WORLD PREMIERE!! 😱',
        'Voglio giocare a Space Cat 2099!',
        'Ma quello è Grand Theft Vespa?!',
        'Pizza Souls IV sembra tostissimo!',
        'MATTA SPAZIALE 2!! MATTARELLA REVENGE!! 🃏👽',
        "7 E MEZZO CONTRO L'ALIENO! FORZA TEAM PIZZA!"
      ]
    },
    {
      t0: 126.0,
      t1: 165.0,
      lines: [
        'Dai Geoff, facci vedere i trailer!',
        "Ci vediamo l'anno prossimo! 🍕",
        'Grazie a tutti, show pazzesco!'
      ]
    }
  ];

  const OUTRO_DANCE_QUIPS = [
    '♪ Che ritmo questa sigla! ♪',
    'Passi di danza tattici!',
    'Oh-oh-oh PizzArcade! ♪',
    'Balliamo sul Post-Show!'
  ];

  const OUTRO_SOFA_CREW = [
    { kind: 'pizzino', variant: 'gourmet', seatOffset: -68, pushX: -134, pushY: -34 },
    { kind: 'crocche', variant: 0, seatOffset: -23, pushX: 134, pushY: -32 },
    { kind: 'pizzino', variant: 'gamer', seatOffset: 23, pushX: 162, pushY: -34 },
    { kind: 'crocche', variant: 1, seatOffset: 68, pushX: 188, pushY: -30 }
  ];

  const OUTRO_SOFA_BANTER = [
    { speaker: 0, bg: PALETTE.cyan, text: 'Dai Pizzino, siediti con noi e non fare il fanboy che quel blog lo leggi solo tu!', mood: 'smug', pose: 'sit', beerFor: -1, duration: 4300 },
    { speaker: 2, bg: '#FFFFFF', text: "Ma cos'è PizzArcade poi?!", mood: 'smug', pose: 'sit' },
    { speaker: 3, bg: PALETTE.gold, text: "Ah giusto, l'unico blog con più redattori che lettori!", mood: 'laugh', pose: 'sit' },
    { speaker: 1, bg: '#FFD6C9', text: 'Ma chi se lo in!@#a!', mood: 'laugh', pose: 'sit' },
    { speaker: 'main', bg: PALETTE.gold, text: 'EHI! I nostri premi sono seri, altroché!! 😤', mood: 'angry', pose: 'point' },
    { speaker: 2, bg: PALETTE.gold, text: "Finalmente i TGA! Dai passami una birra così lievito un po'!", mood: 'hype', pose: 'sit', duration: 4000 },
    { speaker: 3, bg: PALETTE.cyan, text: 'Ecco la birra! Alla salute dei zero lettori ahah! 🍺', mood: 'laugh', pose: 'sit', beerFor: 2, duration: 4000 }
  ];

  const CATEGORY_PRESENTER_REACTIONS = {
    'best-adaptation': (w) => ({
      pose: 'idle',
      mood: 'resigned',
      bg: '#E8E3F5',
      text: `Vince ${w}! ...Srsly?`
    }),
    'best-ongoing': (w) => ({
      pose: 'struggle',
      mood: 'struggle',
      bg: PALETTE.coral,
      text: `Vince ${w}! Giuria di Me**a!`
    }),
    'best-multiplayer': (w) => ({
      pose: 'sit',
      mood: 'resigned',
      bg: '#E8E3F5',
      text: `Vince ${w}! LoL vabè...`
    }),
    'best-sports-racing': (w) => ({
      costume: 'racer',
      pose: 'dance',
      mood: 'cool',
      bg: PALETTE.cyan,
      text: `Vince ${w}! A TAVOLETTA!!`
    }),
    'best-sim-strategy': (w) => ({
      costume: 'host',
      pose: 'point',
      mood: 'happy',
      bg: PALETTE.cyan,
      text: `Vince ${w}! Mossa strategica!`
    }),
    'best-family': (w) => ({
      costume: 'host',
      pose: 'wave',
      mood: 'love',
      bg: PALETTE.cyan,
      text: `Vince ${w}! Tutti sul divano!`
    }),
    'best-fighting': (w) => ({
      costume: 'wolverine',
      pose: 'jump',
      mood: 'hype',
      bg: PALETTE.gold,
      jump: true,
      text: `Vince ${w}! BOTTE DA ORBI!!`
    }),
    'best-rpg': (w) => ({
      costume: 'link',
      pose: 'dance',
      mood: 'love',
      bg: PALETTE.cyan,
      text: `Vince ${w}! Che capolavoro!`
    }),
    'best-action-adventure': (w) => ({
      costume: 'shinobi',
      pose: 'jump',
      mood: 'hype',
      bg: PALETTE.gold,
      jump: true,
      text: `Vince ${w}! Prima statuetta!`
    }),
    'best-action': (w) => ({
      costume: 'shinobi',
      pose: 'jump',
      mood: 'hype',
      bg: PALETTE.cyan,
      jump: true,
      text: `Vince ${w}! Colpo di katana!`
    }),
    'best-independent': (w) => ({
      pose: 'tantrum',
      prop: 'megaphone',
      mood: 'angry',
      bg: PALETTE.gold,
      loud: true,
      jump: true,
      burstLabel: 'MATTA 7½!',
      text: `Vince ${w}! ...Ma DOV'È MATTA SPAZIALE?! 🃏`
    }),
    'best-performance': (w) => ({
      costume: 'host',
      pose: 'wave',
      mood: 'stars',
      bg: PALETTE.cyan,
      text: `Vince ${w}! Da applausi!`
    }),
    'best-audio-design': (w) => ({
      costume: 'host',
      pose: 'dance',
      mood: 'sing',
      notes: true,
      bg: PALETTE.cyan,
      text: `Vince ${w}! Che brividi in cuffia!`
    }),
    'best-score-music': (w) => ({
      costume: 'host',
      pose: 'dance',
      mood: 'sing',
      notes: true,
      bg: PALETTE.gold,
      text: `Vince ${w}! Alza la radio! ♪`
    }),
    'best-art-direction': (w) => ({
      pose: 'jump',
      mood: 'shocked',
      bg: PALETTE.coral,
      jump: true,
      text: `Vince ${w}! Ma che gusti di $&@£$! che avete!`
    }),
    'best-narrative': (w) => ({
      pose: 'point',
      mood: 'cool',
      bg: PALETTE.gold,
      text: `Vince ${w}! Sarebbe pure un bel gioco se avesse un gameplay!`
    }),
    'most-anticipated': (w) => ({
      pose: 'wave',
      mood: 'hype',
      bg: PALETTE.cyan,
      text: `Vince ${w}! Ahah io lo sapevo, ho sbirciato dietro l'HTML!`
    }),
    'best-game-direction': (w) => ({
      costume: 'host',
      pose: 'jump',
      mood: 'stars',
      bg: PALETTE.gold,
      jump: true,
      text: `Vince ${w}! Regia da manuale!`
    }),
    'game-of-the-year': (w) => ({
      costume: 'diamond',
      pose: 'dance',
      mood: 'sing',
      notes: true,
      bg: PALETTE.gold,
      loud: true,
      jump: true,
      burst: 32,
      text: `VINCE ${w.toUpperCase()}!! ♪ RUBA TUTTO GTAAAA!! ♪`
    })
  };

  function wrapBubbleText(ctx, text, maxLineW) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (words.length === 0) return [''];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxLineW) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  function pickRandom(list, prevValue) {
    if (!Array.isArray(list) || list.length === 0) return '';
    if (list.length === 1) return list[0];
    let candidate = list[Math.floor(Math.random() * list.length)];
    if (candidate === prevValue) {
      candidate = list[(list.indexOf(candidate) + 1) % list.length];
    }
    return candidate;
  }

  function truncateLabel(text, maxLen = 22) {
    if (!text) return '';
    const clean = text.trim();
    return clean.length <= maxLen ? clean : `${clean.slice(0, maxLen - 1).trim()}…`;
  }

  class PizzinoCompanion {
    constructor(options = {}) {
      this.isReducedMotion =
        typeof options.isReducedMotion === 'function'
          ? options.isReducedMotion
          : () => false;
      this.getOutroClipTime =
        typeof options.getOutroClipTime === 'function'
          ? options.getOutroClipTime
          : () => 0;

      this.canvas = document.createElement('canvas');
      this.canvas.id = 'pizzinoCanvas';
      this.canvas.className = 'pizzino-stage';
      this.canvas.setAttribute('aria-hidden', 'true');
      this.canvas.hidden = true;
      document.body.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');

      this.viewportW = window.innerWidth || 1024;
      this.viewportH = window.innerHeight || 768;
      this.dpr = 1;

      this.isVisible = false;
      this.inOutro = false;
      this.walkPose = 'walk';
      this.outroStepCount = 0;
      this.rafId = null;
      this.lastTs = null;
      this.elapsed = 0;

      // Continuous spatial & motion state
      this.x = -80;
      this.y = this.getDefaultFloorY();
      this.vx = 0;
      this.vy = 0;
      this.targetX = null;
      this.targetY = null;
      this.targetResolver = null;
      this.walkSpeed = 220;
      this.flipX = false;
      this.walkPhase = 0;
      this.lastStepIndex = 0;
      this.rot = 0;
      this.squash = 0;
      this.airHeight = 0;
      this.airVy = 0;
      this.onArriveCallback = null;
      this.walkSafetyTimer = null;

      // Expression & reaction state
      this.mode = 'idle'; // idle | walk | suspense | celebrate | tantrum
      this.pose = 'idle';
      this.mood = 'happy';
      this.diamondUnlocked = false;
      this.costume = 'host';
      this.prop = 'none';
      this.sweat = false;
      this.showNotes = false;
      this.reactionUntil = 0;
      this.lastQuip = '';
      this.tantrumBurst = null;
      this.nextTantrumStompAt = 0;
      this.nextTantrumParticleAt = 0;
      this.reactedOutroMattaSlot = false;
      this.outroEnteredAt = 0;
      this.nextOutroActionAt = 0;
      this.sofa = this.createEmptySofaState();
      this.gtaOutro = this.createEmptyGtaOutroState();

      // Speech bubble state
      this.bubble = {
        text: '',
        bg: '#FFFFFF',
        until: 0,
        bornAt: 0,
        loud: false
      };

      this.particles = [];

      this.boundTick = (ts) => this.tick(ts);
      this.boundResize = () => this.handleResize();
      window.addEventListener('resize', this.boundResize);
      this.syncCanvasSize();
    }

    getBaseCostume() {
      return this.diamondUnlocked ? 'diamond' : 'host';
    }

    getScale() {
      if (this.viewportW < 520) return 0.54;
      if (this.viewportW < 900) return 0.61;
      return 0.68;
    }

    getBounds() {
      const s = this.getScale();
      const padX = Math.round(54 * s) + 12;
      const topPad = Math.round(70 * s) + 14;
      const bottomPad = Math.round(76 * s) + 10;
      return {
        minX: padX,
        maxX: Math.max(padX + 20, this.viewportW - padX),
        minY: topPad,
        maxY: Math.max(topPad + 20, this.viewportH - bottomPad)
      };
    }

    getDefaultFloorY() {
      const s = this.getScale();
      return Math.max(120, this.viewportH - Math.round(76 * s) - 16);
    }

    syncCanvasSize() {
      this.viewportW = window.innerWidth || 1024;
      this.viewportH = window.innerHeight || 768;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(this.viewportW * this.dpr);
      const targetH = Math.round(this.viewportH * this.dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }

    handleResize() {
      this.syncCanvasSize();
      const b = this.getBounds();
      if (this.isVisible && this.targetX === null) {
        this.x = clamp(this.x, b.minX, b.maxX);
        this.y = clamp(this.y, b.minY, b.maxY);
      } else if (this.targetX !== null && this.targetY !== null) {
        this.targetX = clamp(this.targetX, b.minX, b.maxX);
        this.targetY = clamp(this.targetY, b.minY, b.maxY);
      }
    }

    clearTantrumState() {
      this.prop = 'none';
      this.tantrumBurst = null;
    }

    say(text, { bg = '#FFFFFF', duration = 2600, loud = false } = {}) {
      if (!text) return;
      const now = performance.now();
      this.lastQuip = text;
      this.bubble = {
        text,
        bg,
        bornAt: now,
        until: now + duration,
        loud: Boolean(loud)
      };
    }

    presentLine(
      text,
      {
        pose = 'wave',
        mood = 'happy',
        costume = null,
        prop = 'none',
        bg = PALETTE.gold,
        duration = 3500,
        loud = false,
        notes = false,
        jump = false,
        burst = 0,
        flipX = null
      } = {}
    ) {
      if (!this.isVisible) return;
      const now = performance.now();
      this.clearTantrumState();
      this.mode = 'celebrate';
      this.pose = pose;
      this.mood = mood;
      this.costume = costume || this.getBaseCostume();
      this.prop = prop;
      this.sweat = false;
      this.showNotes = Boolean(notes);
      if (typeof flipX === 'boolean') {
        this.flipX = flipX;
      }
      this.reactionUntil = now + duration + 150;
      if (jump && !this.isReducedMotion()) {
        this.airVy = 220;
        this.squash = 0.22;
      }
      if (burst > 0) {
        this.spawnBurst(burst, ['#FFFFFF', PALETTE.cyan, PALETTE.gold]);
      }
      this.say(text, { bg, duration, loud });
    }

    unlockDiamondJacket() {
      this.diamondUnlocked = true;
      this.presentLine('GIACCA DIAMANTATA PER IL GRAN FINALE!! 💎', {
        pose: 'jump',
        mood: 'stars',
        costume: 'diamond',
        bg: PALETTE.gold,
        duration: 2100,
        loud: true,
        jump: true,
        burst: 26
      });
    }

    finishPendingWalk() {
      if (this.walkSafetyTimer) {
        clearTimeout(this.walkSafetyTimer);
        this.walkSafetyTimer = null;
      }
      const cb = this.onArriveCallback;
      this.onArriveCallback = null;
      this.targetResolver = null;
      this.targetX = null;
      this.targetY = null;
      if (cb) cb();
    }

    walkTo(tx, ty, { speed = 220, pose = 'walk', onArrive = null } = {}) {
      this.finishPendingWalk();
      const b = this.getBounds();
      this.targetX = clamp(tx, b.minX, b.maxX);
      this.targetY = clamp(ty, b.minY, b.maxY);
      this.walkSpeed = speed;
      this.walkPose = pose === 'run' ? 'run' : 'walk';
      this.onArriveCallback = typeof onArrive === 'function' ? onArrive : null;
      this.clearTantrumState();
      this.mode = 'walk';
      this.pose = this.walkPose;
      this.sweat = false;
    }

    walkToTarget(getTargetFn, { speed = 260, pose = 'walk', maxWaitMs = 2000 } = {}) {
      return new Promise((resolve) => {
        if (!this.isVisible) {
          resolve();
          return;
        }
        this.finishPendingWalk();
        const b = this.getBounds();
        const initial = getTargetFn();
        const clampedX = clamp(initial.x, b.minX, b.maxX);
        const clampedY = clamp(initial.y, b.minY, b.maxY);

        if (this.isReducedMotion()) {
          this.x = clampedX;
          this.y = clampedY;
          this.mode = 'idle';
          this.pose = 'idle';
          resolve();
          return;
        }

        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          if (this.walkSafetyTimer) {
            clearTimeout(this.walkSafetyTimer);
            this.walkSafetyTimer = null;
          }
          this.targetResolver = null;
          this.targetX = null;
          this.targetY = null;
          this.onArriveCallback = null;
          this.vx = 0;
          this.vy = 0;
          if (this.mode === 'walk') {
            this.mode = 'idle';
            this.pose = 'idle';
          }
          resolve();
        };

        this.targetResolver = getTargetFn;
        this.targetX = clampedX;
        this.targetY = clampedY;
        this.walkSpeed = speed;
        this.walkPose = pose === 'run' ? 'run' : 'walk';
        this.onArriveCallback = done;
        this.clearTantrumState();
        this.mode = 'walk';
        this.pose = this.walkPose;
        this.sweat = false;
        this.showNotes = false;

        this.walkSafetyTimer = window.setTimeout(() => {
          const finalPt = getTargetFn();
          const bounds = this.getBounds();
          this.x = clamp(finalPt.x, bounds.minX, bounds.maxX);
          this.y = clamp(finalPt.y, bounds.minY, bounds.maxY);
          done();
        }, maxWaitMs);
      });
    }

    walkToCard(cardEl) {
      return this.walkToTarget(
        () => {
          const b = this.getBounds();
          const s = this.getScale();
          if (!cardEl) {
            return { x: this.viewportW * 0.5, y: this.getDefaultFloorY() };
          }
          const rect = cardEl.getBoundingClientRect();
          return {
            x: clamp(rect.left + rect.width * 0.78, b.minX, b.maxX),
            y: clamp(rect.bottom - 10 * s, b.minY, b.maxY)
          };
        },
        { speed: 360, pose: 'walk', maxWaitMs: 2200 }
      );
    }

    walkToCenterFloor() {
      return this.walkToTarget(
        () => ({
          x: this.viewportW * 0.5,
          y: this.getDefaultFloorY()
        }),
        { speed: 260, pose: 'walk', maxWaitMs: 1800 }
      );
    }

    enterStage({ diamondUnlocked = false } = {}) {
      this.syncCanvasSize();
      const b = this.getBounds();
      const floorY = clamp(this.getDefaultFloorY(), b.minY, b.maxY);

      this.diamondUnlocked = Boolean(diamondUnlocked);
      this.inOutro = false;
      this.isVisible = true;
      this.canvas.hidden = false;
      this.canvas.classList.remove('is-outro');

      this.clearTantrumState();
      this.reactedOutroMattaSlot = false;
      this.sofa = this.createEmptySofaState();
      this.gtaOutro = this.createEmptyGtaOutroState();
      this.costume = this.getBaseCostume();
      this.mood = 'happy';
      this.sweat = false;
      this.showNotes = false;
      this.airHeight = 0;
      this.airVy = 0;

      const destX = clamp(Math.min(180, this.viewportW * 0.24), b.minX, b.maxX);
      if (this.isReducedMotion()) {
        this.x = destX;
        this.y = floorY;
        this.mode = 'idle';
        this.pose = 'wave';
        this.flipX = false;
        this.startLoop();
        return Promise.resolve();
      }

      this.x = -76;
      this.y = floorY;
      this.flipX = false;
      this.startLoop();

      return this.walkToTarget(
        () => ({ x: clamp(Math.min(180, this.viewportW * 0.24), b.minX, b.maxX), y: floorY }),
        { speed: 240, pose: 'walk', maxWaitMs: 1400 }
      ).then(() => {
        this.flipX = false;
        this.pose = 'wave';
        this.mood = 'happy';
      });
    }

    enterOutro({ diamondUnlocked } = {}) {
      this.syncCanvasSize();
      if (typeof diamondUnlocked === 'boolean') {
        this.diamondUnlocked = diamondUnlocked;
      }

      this.inOutro = true;
      this.isVisible = true;
      this.canvas.hidden = false;
      this.canvas.classList.add('is-outro');

      this.finishPendingWalk();
      this.clearTantrumState();
      this.reactedOutroMattaSlot = false;
      this.outroEnteredAt = performance.now();
      this.sofa = this.createEmptySofaState();
      this.gtaOutro = this.createEmptyGtaOutroState();
      this.costume = this.getBaseCostume();
      this.mood = 'hype';
      this.sweat = false;
      this.showNotes = false;
      this.airHeight = 0;
      this.airVy = 0;
      this.outroStepCount = 0;

      const now = performance.now();
      this.startGtaOutroSketch(now);
      this.startLoop();
    }

    hideForCurtain() {
      this.inOutro = false;
      this.isVisible = false;
      this.finishPendingWalk();
      this.clearTantrumState();
      this.sofa = this.createEmptySofaState();
      this.gtaOutro = this.createEmptyGtaOutroState();
      this.canvas.classList.remove('is-outro');
      this.canvas.hidden = true;
      this.particles = [];
      this.stopLoop();
    }

    onCardOpening(category) {
      if (!this.isVisible) return;
      const now = performance.now();
      this.clearTantrumState();
      this.mode = 'celebrate';
      this.pose = 'point';
      this.mood = 'hype';
      this.costume = this.getBaseCostume();
      this.sweat = false;
      this.showNotes = false;
      if (!this.isReducedMotion()) {
        this.airVy = 140;
        this.squash = 0.16;
      }
      this.reactionUntil = now + 900;
      const catLabel = truncateLabel(category?.categoryIt || '', 26);
      this.say(catLabel ? `CAT. ${category.number}: ${catLabel}!` : 'APRIAMO!', {
        bg: PALETTE.gold,
        duration: 900
      });
    }

    onSuspenseStart(category) {
      if (!this.isVisible) return;
      const now = performance.now();
      this.clearTantrumState();
      this.mode = 'suspense';
      this.pose = 'suspense';
      this.mood = 'nervous';
      this.costume = this.getBaseCostume();
      this.sweat = true;
      this.showNotes = false;
      this.reactionUntil = now + 4500;

      const b = this.getBounds();
      const cornerX = b.minX + 24;
      const floorY = clamp(this.getDefaultFloorY(), b.minY, b.maxY);

      if (!this.isReducedMotion()) {
        this.walkTo(cornerX, floorY, {
          speed: 310,
          onArrive: () => {
            this.flipX = false;
            this.mode = 'suspense';
            this.pose = 'suspense';
            this.mood = 'nervous';
            this.sweat = true;
          }
        });
      } else {
        this.x = cornerX;
        this.y = floorY;
        this.flipX = false;
      }

      const quip = category?.featured ? "IL GIOCO DELL'ANNO?!" : 'RULLO DI TAMBURI...';
      this.say(quip, { bg: PALETTE.gold, duration: 1900 });
    }

    onSuspenseHop(nomineeName, hopIdx) {
      if (!this.isVisible) return;

      if (this.mode !== 'walk') {
        this.mode = 'suspense';
        this.pose = 'suspense';
        this.mood = 'nervous';
        this.sweat = true;
      }

      if (!this.isReducedMotion() && this.airHeight < 4) {
        this.airVy = 95;
      }

      if (hopIdx === 2 || hopIdx === 5 || hopIdx === 7) {
        const line =
          hopIdx === 5 && nomineeName
            ? `${truncateLabel(nomineeName, 22)}?!`
            : SUSPENSE_HOP_QUIPS[hopIdx % SUSPENSE_HOP_QUIPS.length];
        this.say(line, { bg: hopIdx === 7 ? PALETTE.coral : PALETTE.gold, duration: 1050 });
      }
    }

    onWinnerRevealed(
      category,
      {
        withCelebration = true,
        isDefinitiveGoty = false,
        diamondReady = false
      } = {}
    ) {
      if (!this.isVisible || !withCelebration) return;
      const now = performance.now();

      if (diamondReady || isDefinitiveGoty) {
        this.diamondUnlocked = true;
      }

      this.finishPendingWalk();
      this.clearTantrumState();
      this.sweat = false;
      this.flipX = this.x > this.viewportW * 0.55;

      const winnerName = category?.winner || 'Vincitore';
      const builder = category?.id ? CATEGORY_PRESENTER_REACTIONS[category.id] : null;
      const reaction = builder
        ? builder(winnerName)
        : {
            costume: 'host',
            pose: 'dance',
            mood: 'hype',
            bg: PALETTE.cyan,
            text: `Vince ${winnerName}! Meritato!`
          };

      this.mode = reaction.prop === 'megaphone' ? 'tantrum' : 'celebrate';
      this.pose = reaction.pose || 'dance';
      this.mood = reaction.mood || 'hype';
      this.costume = this.diamondUnlocked ? 'diamond' : (reaction.costume || this.getBaseCostume());
      this.prop = reaction.prop || 'none';
      this.showNotes = Boolean(reaction.notes);
      this.reactionUntil = now + 3100;

      if (reaction.burstLabel) {
        this.tantrumBurst = {
          label: reaction.burstLabel,
          bg: PALETTE.coral,
          until: now + 2900
        };
        this.nextTantrumStompAt = now + 120;
        this.nextTantrumParticleAt = now + 140;
      }

      if (!this.isReducedMotion()) {
        if (reaction.jump) {
          this.airVy = isDefinitiveGoty ? 320 : 230;
          this.squash = 0.24;
        }
        const burstCount = reaction.burst || (isDefinitiveGoty ? 30 : 16);
        this.spawnBurst(
          burstCount,
          this.diamondUnlocked ? ['#FFFFFF', PALETTE.cyan, PALETTE.gold] : undefined
        );
      }

      this.say(reaction.text, {
        bg: reaction.bg || PALETTE.cyan,
        duration: 3050,
        loud: Boolean(reaction.loud)
      });
    }

    /* ----------------------------------------------------------------------
       OUTRO SKETCHES (GTA VI Car + Ketchup Pistol + Sofa Roast + Song Comments)
       ---------------------------------------------------------------------- */

    createEmptySofaState() {
      return {
        active: false,
        phase: 'idle',
        startedAt: 0,
        phaseAt: 0,
        pushQuipSent: false,
        x: 0,
        y: 0,
        startX: 0,
        startY: 0,
        targetX: 0,
        targetY: 0,
        scale: 0.72,
        tilt: 0,
        squash: 0,
        walkPhase: 0,
        lastDustAt: 0,
        hopProgress: 0,
        banterIndex: -1,
        nextBanterAt: 0,
        beerHolder: -1,
        speakerIndex: -1,
        bubble: {
          text: '',
          bg: '#FFFFFF',
          bornAt: 0,
          until: 0,
          loud: false
        }
      };
    }

    getOutroSofaTarget() {
      const scale = this.viewportW < 520 ? 0.52 : this.viewportW < 960 ? 0.62 : 0.72;
      const halfW = 122 * scale;
      const minBottomY = Math.round(112 * scale) + 28;
      const frameEl =
        document.querySelector('#outroClipPanel .preshow-clip__frame') ||
        document.getElementById('outroClipCanvas');

      if (frameEl) {
        const rect = frameEl.getBoundingClientRect();
        if (rect.width > 0) {
          return {
            scale,
            x: clamp(rect.left + rect.width * 0.5, halfW + 24, this.viewportW - halfW - 24),
            y: clamp(rect.top + 2, minBottomY, Math.max(minBottomY, this.viewportH - 120))
          };
        }
      }

      return {
        scale,
        x: clamp(this.viewportW * 0.68, halfW + 24, this.viewportW - halfW - 24),
        y: clamp(this.viewportH * 0.28, minBottomY, Math.max(minBottomY, this.viewportH - 120))
      };
    }

    startOutroSofaSketch(now = performance.now()) {
      const target = this.getOutroSofaTarget();
      const s = target.scale;
      const sofa = this.createEmptySofaState();
      sofa.active = true;
      sofa.startedAt = now;
      sofa.phaseAt = now;
      sofa.scale = s;
      sofa.targetX = target.x;
      sofa.targetY = target.y;

      if (this.isReducedMotion()) {
        sofa.phase = 'banter';
        sofa.x = target.x;
        sofa.y = target.y;
        sofa.hopProgress = 1;
        sofa.nextBanterAt = now + 450;
      } else {
        sofa.phase = 'pushing';
        sofa.startX = this.viewportW + Math.round(210 * s);
        sofa.startY = Math.max(88, target.y - 68);
        sofa.x = sofa.startX;
        sofa.y = sofa.startY;
        sofa.lastDustAt = now;
      }

      this.sofa = sofa;
    }

    updateSofa(dt, now) {
      const sofa = this.sofa;
      if (!sofa || !sofa.active) return;

      const target = this.getOutroSofaTarget();
      sofa.scale = target.scale;
      sofa.targetX = target.x;
      sofa.targetY = target.y;
      sofa.squash = lerp(sofa.squash, 0, Math.min(1, dt * 10));

      if (sofa.phase === 'pushing') {
        const pushDurationMs = 3800;
        const p = clamp((now - sofa.phaseAt) / pushDurationMs, 0, 1);
        const easeP = 1 - Math.pow(1 - p, 2.15);

        sofa.x = lerp(sofa.startX, sofa.targetX, easeP);
        sofa.y = lerp(sofa.startY, sofa.targetY, easeP);
        sofa.walkPhase += dt * 15;
        sofa.tilt = Math.sin(this.elapsed * 18) * 0.03;

        if (!sofa.pushQuipSent && p >= 0.22) {
          sofa.pushQuipSent = true;
          sofa.speakerIndex = 1;
          sofa.bubble = {
            text: 'SPINGI! POSIAMO IL DIVANO LÌ SOPRA AL VIDEO!',
            bg: PALETTE.gold,
            bornAt: now,
            until: now + 2600,
            loud: false
          };
        }

        if (!this.isReducedMotion() && now - sofa.lastDustAt > 240) {
          sofa.lastDustAt = now;
          const s = sofa.scale;
          this.particles.push({
            kind: 'dust',
            x: sofa.x + 150 * s,
            y: sofa.y - 4 * s,
            vx: 22 + Math.random() * 18,
            vy: -(10 + Math.random() * 14),
            r: (3.2 + Math.random() * 2.8) * s,
            alpha: 0.65,
            life: 0,
            maxLife: 0.45,
            color: '#FFF5DF'
          });
        }

        if (p >= 1) {
          sofa.phase = 'settling';
          sofa.phaseAt = now;
          sofa.x = sofa.targetX;
          sofa.y = sofa.targetY;
          sofa.tilt = 0;
          sofa.squash = 0.2;
          sofa.hopProgress = 0;
        }
      } else if (sofa.phase === 'settling') {
        sofa.x = sofa.targetX;
        sofa.y = sofa.targetY;
        sofa.hopProgress = clamp((now - sofa.phaseAt) / 760, 0, 1);
        if (now - sofa.phaseAt >= 840) {
          sofa.phase = 'banter';
          sofa.phaseAt = now;
          sofa.hopProgress = 1;
          sofa.nextBanterAt = now + 400;
        }
      } else if (sofa.phase === 'banter') {
        sofa.x = lerp(sofa.x, sofa.targetX, Math.min(1, dt * 12));
        sofa.y = lerp(sofa.y, sofa.targetY, Math.min(1, dt * 12));
        if (now >= sofa.nextBanterAt) {
          sofa.banterIndex = (sofa.banterIndex + 1) % OUTRO_SOFA_BANTER.length;
          const line = OUTRO_SOFA_BANTER[sofa.banterIndex];
          if (typeof line.beerFor === 'number') {
            sofa.beerHolder = line.beerFor;
          }
          if (line.speaker === 'main') {
            sofa.speakerIndex = -1;
            if (this.inOutro) {
              this.finishPendingWalk();
              this.flipX = sofa.x < this.x;
              this.mode = 'celebrate';
              this.pose = line.pose || 'point';
              this.mood = line.mood || 'angry';
              this.costume = this.getBaseCostume();
              this.showNotes = false;
              this.reactionUntil = now + 3500;
              this.nextOutroActionAt = now + 4200;
              if (!this.isReducedMotion()) {
                this.airVy = 150;
                this.squash = 0.18;
              }
              this.say(line.text, { bg: line.bg || PALETTE.gold, duration: 3300, loud: true });
            }
            sofa.nextBanterAt = now + 3800;
          } else {
            const lineDuration = line.duration || 3600;
            sofa.speakerIndex = line.speaker;
            sofa.bubble = {
              text: line.text,
              bg: line.bg || '#FFFFFF',
              bornAt: now,
              until: now + lineDuration,
              loud: false
            };
            this.nextOutroActionAt = Math.max(this.nextOutroActionAt, now + lineDuration + 500);
            if (this.mode === 'idle') {
              this.flipX = sofa.x < this.x;
            }
            sofa.nextBanterAt = now + lineDuration + 450;
          }
        }
      }
    }

    getSofaCrewPositions(sofa) {
      const s = sofa.scale;
      const seatedY = sofa.y - 44 * s;
      const charScale = s * 0.56;
      return OUTRO_SOFA_CREW.map((member, idx) => {
        const pushX = sofa.x + member.pushX * s;
        const pushY = sofa.y + member.pushY * s;
        const seatX = sofa.x + member.seatOffset * s;
        const seatY = seatedY;

        if (sofa.phase === 'pushing') {
          return {
            member,
            idx,
            x: pushX,
            y: pushY,
            scale: charScale,
            pose: idx === 0 ? 'walk' : 'push',
            flipX: true,
            rot: idx === 0 ? -0.05 : -0.14
          };
        }
        if (sofa.phase === 'settling') {
          const p = sofa.hopProgress;
          const arc = Math.sin(p * Math.PI) * 58 * s;
          return {
            member,
            idx,
            x: lerp(pushX, seatX, p),
            y: lerp(pushY, seatY, p) - arc,
            scale: charScale,
            pose: p < 0.85 ? 'jump' : 'sit',
            flipX: true,
            rot: 0
          };
        }

        const isSpeaking = sofa.speakerIndex === idx && performance.now() <= sofa.bubble.until;
        const activeLine = sofa.banterIndex >= 0 ? OUTRO_SOFA_BANTER[sofa.banterIndex] : null;
        return {
          member,
          idx,
          x: seatX,
          y: seatY,
          scale: charScale,
          pose: isSpeaking && activeLine ? activeLine.pose : 'sit',
          mood: isSpeaking && activeLine ? activeLine.mood : idx % 2 === 0 ? 'smug' : 'laugh',
          prop: sofa.beerHolder === idx ? 'beer' : 'none',
          flipX: idx >= 2,
          rot: 0
        };
      });
    }

    renderSofaSketch(ctx, now) {
      const sofa = this.sofa;
      if (!sofa || !sofa.active) return;

      const s = sofa.scale;
      const t = this.isReducedMotion() ? 0 : this.elapsed;
      const positions = this.getSofaCrewPositions(sofa);

      drawSofa(ctx, sofa.x, sofa.y, {
        scale: s,
        rot: sofa.tilt,
        squash: sofa.squash
      });

      positions.forEach((pos) => {
        const opts = {
          scale: pos.scale,
          rot: pos.rot,
          pose: pos.pose,
          mood: pos.mood || 'smug',
          prop: pos.prop || 'none',
          flipX: pos.flipX,
          walkPhase: sofa.walkPhase + pos.idx * 0.9,
          shadowAlpha: 0,
          t
        };
        if (pos.member.kind === 'pizzino') {
          drawPizzino(ctx, pos.x, pos.y, {
            ...opts,
            variant: pos.member.variant,
            costume: 'none'
          });
        } else {
          drawCrocche(ctx, pos.x, pos.y, {
            ...opts,
            variant: pos.member.variant
          });
        }
      });

      if (sofa.speakerIndex >= 0 && sofa.bubble.text && now <= sofa.bubble.until) {
        const speakerPos = positions[sofa.speakerIndex];
        if (speakerPos) {
          this.drawSpeechBubbleBox(ctx, sofa.bubble, speakerPos.x, speakerPos.y, speakerPos.scale, now, {
            headOffset: 54,
            maxW: 290
          });
        }
      }
    }

    createEmptyGtaOutroState() {
      return {
        active: false,
        phase: 'idle',
        startedAt: 0,
        carX: -240,
        carY: 0,
        carStopX: 165,
        carScale: 0.84,
        doorOpen: 0,
        wheelSpin: 0,
        pizzinoAlighted: false,
        pizzinoStopX: 340,
        pizzinaX: -240,
        pizzinaY: 0,
        pizzinaStopX: 475,
        pizzinaEjected: false,
        pizzinaPose: 'sit-car',
        pizzinaMood: 'smug',
        pizzinaRot: 0,
        pizzinaFlipX: true,
        pizzinaWalkPhase: 0,
        pizzinaBubble: { text: '', bg: '#FF85C0', bornAt: 0, until: 0, loud: false },
        ketchupAmount: 0,
        stars: 0,
        siren: false,
        calmHud: false,
        hudAlpha: 0,
        hudStatus: '',
        muzzleFlash: 0,
        shotIndex: 0,
        ejectBurstUntil: 0,
        splatBurstUntil: 0,
        shades: true,
        flags: {}
      };
    }

    getGtaOutroLayout() {
      const s = this.getScale();
      const b = this.getBounds();
      const floorY = clamp(this.getDefaultFloorY(), b.minY, b.maxY);
      const carScale = this.viewportW < 520 ? 0.5 : this.viewportW < 900 ? 0.68 : 0.84;
      const carHalfRight = 124 * carScale;
      const carMinCenter = Math.round(126 * carScale) + 10;
      const gapCarPizzino = Math.round(74 * s) + 22;
      const gapPizzinoPizzina = Math.round(156 * s) + 28;
      const preferredCarX = Math.min(165, this.viewportW * 0.19);
      const maxCarX = Math.max(
        carMinCenter,
        this.viewportW - (carHalfRight + gapCarPizzino + gapPizzinoPizzina + 56 * s)
      );
      const carStopX = clamp(preferredCarX, carMinCenter, maxCarX);
      const pizzinoStopX = clamp(carStopX + carHalfRight + gapCarPizzino, b.minX, b.maxX);
      const pizzinaStopX = clamp(
        pizzinoStopX + gapPizzinoPizzina,
        pizzinoStopX + Math.round(92 * s),
        this.viewportW - Math.round(48 * s)
      );
      return {
        s,
        b,
        floorY,
        groundY: floorY + 72 * s,
        pizzinaGroundY: floorY + 42 * s,
        carScale,
        carStopX,
        pizzinoStopX,
        pizzinaStopX
      };
    }

    spawnDustAt(gx, gy, count = 3) {
      if (this.isReducedMotion()) return;
      const s = this.getScale();
      for (let i = 0; i < count; i++) {
        this.particles.push({
          kind: 'dust',
          x: gx + (Math.random() - 0.5) * 24 * s,
          y: gy - Math.random() * 6 * s,
          vx: (Math.random() - 0.5) * 42,
          vy: -(12 + Math.random() * 20),
          r: (3.6 + Math.random() * 3.8) * s,
          alpha: 0.72,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.2,
          color: '#FFF5DF'
        });
      }
    }

    spawnKetchupDrops(originX, originY, targetX, targetY) {
      if (this.isReducedMotion()) return;
      const s = this.getScale();
      const colors = ['#E11D2E', '#FF4D5A', '#FF6B6B', '#FFC93C'];
      for (let i = 0; i < 12; i++) {
        const isMuzzle = i < 3;
        const px = isMuzzle ? originX : targetX + (Math.random() - 0.5) * 28 * s;
        const py = isMuzzle ? originY : targetY + (Math.random() - 0.5) * 18 * s;
        const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
        const speed = (65 + Math.random() * 145) * s;
        this.particles.push({
          kind: 'spark',
          x: px,
          y: py,
          vx: isMuzzle ? (targetX - originX) * 2.2 : Math.cos(angle) * speed,
          vy: isMuzzle ? (targetY - originY) * 2.2 : Math.sin(angle) * speed - 65 * s,
          r: (isMuzzle ? 3.2 : 4 + Math.random() * 3.5) * s,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 12,
          alpha: 1,
          life: 0,
          maxLife: isMuzzle ? 0.28 : 0.65 + Math.random() * 0.35,
          color: isMuzzle ? '#FFC93C' : colors[i % colors.length]
        });
      }

      this.particles.push({
        kind: 'shout',
        text: 'BANG!',
        x: originX + 12 * s,
        y: originY - 12 * s,
        vx: 16 * s,
        vy: -26 * s,
        r: 17 * s,
        rot: -0.14 + (Math.random() - 0.5) * 0.2,
        alpha: 1,
        life: 0,
        maxLife: 0.52,
        color: '#FFC93C'
      });
    }

    startGtaOutroSketch(now = performance.now()) {
      const layout = this.getGtaOutroLayout();
      const gta = this.createEmptyGtaOutroState();
      gta.active = true;
      gta.startedAt = now;
      gta.carScale = layout.carScale;
      gta.carStopX = layout.carStopX;
      gta.carY = layout.groundY;
      gta.pizzinoStopX = layout.pizzinoStopX;
      gta.pizzinaStopX = layout.pizzinaStopX;

      this.clearTantrumState();
      this.finishPendingWalk();
      this.sweat = false;
      this.showNotes = false;
      this.airHeight = 0;
      this.airVy = 0;

      if (this.isReducedMotion()) {
        gta.phase = 'excuse';
        gta.carX = layout.carStopX;
        gta.doorOpen = 1;
        gta.pizzinoAlighted = true;
        gta.pizzinaEjected = true;
        gta.pizzinaX = layout.pizzinaStopX;
        gta.pizzinaY = layout.floorY;
        gta.pizzinaPose = 'stand';
        gta.pizzinaMood = 'annoyed';
        gta.pizzinaFlipX = true;
        gta.ketchupAmount = 1;
        gta.stars = 1;
        gta.calmHud = true;
        gta.hudAlpha = 1;
        gta.hudStatus = 'SOLO KETCHUP: 1★';
        gta.shades = false;
        gta.pizzinaBubble = {
          text: 'Coglione, è una pistola a ketchup quella!',
          bg: '#FF85C0',
          bornAt: now,
          until: now + 5000,
          loud: true
        };

        this.x = layout.pizzinoStopX;
        this.y = layout.floorY;
        this.flipX = false;
        this.mode = 'celebrate';
        this.pose = 'shrug';
        this.mood = 'nervous';
        this.costume = this.getBaseCostume();
        this.sweat = true;
        this.reactionUntil = now + 7000;
        this.nextOutroActionAt = now + 7200;
        this.say('È solo ketchup, tranquilli! 🍅😅', { bg: PALETTE.gold, duration: 5400, loud: true });
      } else {
        gta.phase = 'driveIn';
        gta.carX = -240 * layout.carScale;
        gta.pizzinaX = gta.carX + 14 * layout.carScale;
        gta.pizzinaY = layout.floorY;
        gta.shades = true;

        this.x = gta.carX - 18 * layout.carScale;
        this.y = layout.groundY - 62 * layout.carScale;
        this.flipX = false;
        this.mode = 'celebrate';
        this.pose = 'sit';
        this.mood = 'cool';
        this.costume = this.getBaseCostume();
        this.reactionUntil = now + 22000;
        this.nextOutroActionAt = now + 22500;
      }

      this.gtaOutro = gta;
    }

    cancelGtaOutroSketch() {
      if (!this.gtaOutro) return;
      this.gtaOutro = this.createEmptyGtaOutroState();
      this.prop = 'none';
      this.sweat = false;
    }

    updateGtaOutro(dt, now) {
      const gta = this.gtaOutro;
      if (!gta || !gta.active) return;

      const layout = this.getGtaOutroLayout();
      gta.carScale = layout.carScale;
      gta.carStopX = layout.carStopX;
      gta.carY = layout.groundY;
      gta.pizzinoStopX = layout.pizzinoStopX;
      gta.pizzinaStopX = layout.pizzinaStopX;

      const elapsedSec = (now - gta.startedAt) / 1000;
      const flags = gta.flags;

      if (this.isReducedMotion()) {
        gta.carX = layout.carStopX;
        gta.pizzinaX = layout.pizzinaStopX;
        gta.pizzinaY = layout.floorY;
        this.x = layout.pizzinoStopX;
        this.y = layout.floorY;
        if (elapsedSec >= 6.8) {
          this.cancelGtaOutroSketch();
          this.mode = 'celebrate';
          this.pose = 'dance';
          this.mood = 'sing';
          this.costume = this.getBaseCostume();
          this.flipX = this.getOutroVideoCenterX() < this.x;
          this.reactionUntil = now + 3000;
          this.nextOutroActionAt = now + 4500;
        }
        return;
      }

      if (elapsedSec < 2.8) {
        gta.phase = 'driveIn';
        const p = clamp(elapsedSec / 2.8, 0, 1);
        const ease = 1 - Math.pow(1 - p, 2.35);
        gta.carX = lerp(-240 * gta.carScale, gta.carStopX, ease);
        gta.wheelSpin += (1 - p * 0.85) * dt * 18;
        gta.pizzinoAlighted = false;
        this.x = gta.carX - 18 * gta.carScale;
        this.y = layout.groundY - 62 * gta.carScale;
        this.flipX = false;
        this.pose = 'sit';
        this.mood = 'cool';
        gta.shades = true;

        if (p < 0.88 && (!flags.lastCarDustAt || now - flags.lastCarDustAt > 110)) {
          flags.lastCarDustAt = now;
          this.spawnDustAt(gta.carX - 96 * gta.carScale, layout.groundY, 2);
        }
        if (elapsedSec >= 0.3 && !flags.driveQuip) {
          flags.driveQuip = true;
          this.say('ARRIVA IL GOTY!! VROOM!! 🏎️💨', { bg: PALETTE.gold, duration: 2100 });
        }
      } else if (elapsedSec < 6.2) {
        gta.phase = 'eject';
        gta.carX = gta.carStopX;
        gta.doorOpen = clamp((elapsedSec - 2.8) / 0.4, 0, 1);

        if (elapsedSec >= 2.95) {
          gta.pizzinaEjected = true;
          const ep = clamp((elapsedSec - 2.95) / 1.0, 0, 1);
          gta.pizzinaX = lerp(gta.carStopX + 26 * gta.carScale, gta.pizzinaStopX, ep);
          gta.pizzinaY = lerp(
            layout.groundY - 56 * gta.carScale,
            layout.pizzinaGroundY,
            ep
          ) - Math.sin(ep * Math.PI) * 86 * layout.s;
          gta.pizzinaRot = ep < 1 ? ep * (Math.PI * 2 + Math.PI * 0.44) : Math.PI * 0.44;
          gta.pizzinaPose = ep < 1 ? 'tumble' : 'ground';
          gta.pizzinaMood = 'shocked';
          gta.pizzinaFlipX = true;

          if (!flags.ejectBurst) {
            flags.ejectBurst = true;
            gta.ejectBurstUntil = now + 950;
            gta.hudAlpha = 1;
            gta.stars = 1;
            gta.hudStatus = 'SCARICO IN DOPPIA FILA';
          }
          if (ep >= 1 && !flags.pizzinaLanded) {
            flags.pizzinaLanded = true;
            this.spawnDustAt(gta.pizzinaStopX, layout.groundY, 5);
            gta.pizzinaBubble = {
              text: 'EHI!! MA CHE MODI SONO?! 👠',
              bg: '#FF85C0',
              bornAt: now,
              until: now + 1900,
              loud: false
            };
          }
        }

        if (elapsedSec >= 3.4) {
          gta.pizzinoAlighted = true;
          const stepP = clamp((elapsedSec - 3.4) / 1.15, 0, 1);
          this.x = lerp(gta.carStopX + 10 * gta.carScale, gta.pizzinoStopX, stepP);
          this.y = layout.floorY - Math.sin(Math.min(1, stepP * 2.2) * Math.PI) * 26 * layout.s;
          this.flipX = false;
          this.pose = stepP < 1 ? 'walk' : 'point';
          this.walkPhase += dt * 11;
          this.mood = 'cool';
          gta.shades = true;
        } else {
          this.x = gta.carStopX - 18 * gta.carScale;
          this.y = layout.groundY - 62 * gta.carScale;
        }
      } else if (elapsedSec < 10.8) {
        gta.phase = 'shoot';
        gta.carX = gta.carStopX;
        gta.doorOpen = 1;
        gta.pizzinoAlighted = true;
        this.x = gta.pizzinoStopX;
        this.y = layout.floorY;
        this.flipX = false;
        this.pose = 'aim-down';
        this.prop = 'gta-gun';
        this.mood = 'cool';
        gta.shades = true;
        gta.pizzinaEjected = true;
        gta.pizzinaX = gta.pizzinaStopX;
        gta.pizzinaY = layout.pizzinaGroundY;
        gta.pizzinaRot = Math.PI * 0.44;
        gta.pizzinaPose = 'ground';
        gta.pizzinaFlipX = true;

        if (!flags.coldBloodQuip) {
          flags.coldBloodQuip = true;
          this.say('Nessun testimone a Vice Pizza...', { bg: '#FFFFFF', duration: 1700 });
        }

        const shotTimes = [7.0, 7.55, 8.1, 8.65];
        while (gta.shotIndex < shotTimes.length && elapsedSec >= shotTimes[gta.shotIndex]) {
          gta.shotIndex += 1;
          gta.muzzleFlash = 1.25;
          this.rot = -0.1;
          this.squash = 0.12;
          this.spawnKetchupDrops(
            this.x + 56 * layout.s,
            this.y + 18 * layout.s,
            gta.pizzinaStopX,
            layout.pizzinaGroundY - 6 * layout.s
          );
        }
        gta.muzzleFlash = Math.max(0, gta.muzzleFlash - dt * 8);
        gta.ketchupAmount = clamp((elapsedSec - 7.1) / 1.4, 0, 1);

        if (elapsedSec >= 7.15 && !flags.splatBurst) {
          flags.splatBurst = true;
          gta.splatBurstUntil = now + 1350;
          gta.pizzinaMood = 'annoyed';
        }
        if (elapsedSec >= 7.75 && !flags.wantedThree) {
          flags.wantedThree = true;
          gta.stars = 3;
          gta.siren = true;
          gta.hudStatus = 'CRIMINALITÀ A 3 STELLE!';
        }
        if (elapsedSec >= 8.9 && !flags.pizzinaKetchupQuip) {
          flags.pizzinaKetchupQuip = true;
          gta.pizzinaBubble = {
            text: 'MA CHE SPARI?! È FREDDO!! 🍅',
            bg: '#FFFFFF',
            bornAt: now,
            until: now + 1700,
            loud: false
          };
        }
      } else if (elapsedSec < 14.8) {
        gta.phase = 'standup';
        gta.carX = gta.carStopX;
        gta.doorOpen = 1;
        gta.pizzinoAlighted = true;
        gta.muzzleFlash = 0;
        gta.ketchupAmount = 1;
        this.x = gta.pizzinoStopX;
        this.y = layout.floorY;
        this.flipX = false;
        this.prop = 'none';
        this.pose = 'idle';
        this.mood = 'smug';
        gta.shades = true;

        const riseP = clamp((elapsedSec - 10.8) / 0.65, 0, 1);
        gta.pizzinaEjected = true;
        gta.pizzinaX = gta.pizzinaStopX;
        gta.pizzinaY = lerp(layout.pizzinaGroundY, layout.floorY, riseP);
        gta.pizzinaRot = lerp(Math.PI * 0.44, 0, riseP);
        gta.pizzinaPose = riseP < 0.7 ? 'ground' : 'stand';
        gta.pizzinaMood = 'annoyed';
        gta.pizzinaFlipX = true;

        if (elapsedSec >= 11.45 && !flags.pizzinaInsultQuip) {
          flags.pizzinaInsultQuip = true;
          gta.pizzinaBubble = {
            text: 'Coglione, è una pistola a ketchup quella!',
            bg: '#FF85C0',
            bornAt: now,
            until: now + 3250,
            loud: true
          };
        }
      } else if (elapsedSec < 18.2) {
        gta.phase = 'excuse';
        gta.carX = gta.carStopX;
        gta.doorOpen = 1;
        gta.pizzinoAlighted = true;
        gta.muzzleFlash = 0;
        gta.ketchupAmount = 1;
        this.x = gta.pizzinoStopX;
        this.y = layout.floorY;
        this.flipX = false;
        this.prop = 'none';
        this.pose = 'shrug';
        this.mood = 'nervous';
        this.sweat = true;
        gta.shades = false;

        const walkP = clamp((elapsedSec - 14.8) / 2.8, 0, 1);
        gta.pizzinaPose = 'walk';
        gta.pizzinaFlipX = false;
        gta.pizzinaWalkPhase += dt * 12;
        gta.pizzinaX = lerp(gta.pizzinaStopX, this.viewportW + 140, walkP);
        gta.pizzinaY = layout.floorY;
        gta.pizzinaRot = 0;

        if (!flags.excuseQuip) {
          flags.excuseQuip = true;
          this.say('È solo ketchup, tranquilli! 🍅😅', {
            bg: PALETTE.gold,
            duration: 3100,
            loud: true
          });
        }
        if (elapsedSec >= 16.4 && !flags.starDropTwo) {
          flags.starDropTwo = true;
          gta.stars = 2;
          gta.siren = false;
          gta.hudStatus = 'CONTROLLO CONDIMENTO...';
        }
        if (elapsedSec >= 17.1 && !flags.starDropOne) {
          flags.starDropOne = true;
          gta.stars = 1;
          gta.calmHud = true;
          gta.hudStatus = 'SOLO KETCHUP: 1★';
        }
      } else if (elapsedSec < 20.6) {
        gta.phase = 'exit';
        gta.pizzinoAlighted = true;
        gta.pizzinaEjected = false;
        this.prop = 'none';
        this.sweat = false;
        gta.shades = false;

        const stepP = clamp((elapsedSec - 18.2) / 1.4, 0, 1);
        this.x = lerp(gta.pizzinoStopX, Math.min(layout.b.maxX, gta.pizzinoStopX + 46 * layout.s), stepP);
        this.y = layout.floorY;
        this.pose = stepP < 1 ? 'walk' : 'wave';
        this.walkPhase += dt * 10;
        this.mood = 'happy';

        gta.doorOpen = clamp(1 - (elapsedSec - 18.2) / 0.4, 0, 1);
        if (elapsedSec >= 18.55) {
          const cp = clamp((elapsedSec - 18.55) / 1.85, 0, 1);
          gta.carX = lerp(gta.carStopX, -280 * gta.carScale, cp * cp);
          gta.wheelSpin -= cp * dt * 20;
        }
        gta.hudAlpha = clamp(1 - (elapsedSec - 19.2) / 1.15, 0, 1);
      } else {
        this.cancelGtaOutroSketch();
        this.flipX = this.getOutroVideoCenterX() < this.x;
        this.mode = 'celebrate';
        this.pose = 'dance';
        this.mood = 'sing';
        this.costume = this.getBaseCostume();
        this.showNotes = true;
        this.reactionUntil = now + 3800;
        this.nextOutroActionAt = now + 4200;
        this.say('ORA SI BALLA SUL FINALE! ♪', { bg: PALETTE.gold, duration: 2800 });
      }
    }

    renderGtaOutroSketch(ctx, now) {
      const gta = this.gtaOutro;
      if (!gta || !gta.active) return;

      const layout = this.getGtaOutroLayout();
      const s = layout.s;
      const t = this.isReducedMotion() ? 0 : this.elapsed;

      if (gta.ketchupAmount > 0.02) {
        drawKetchupSplat(ctx, gta.pizzinaX, layout.groundY + 1, {
          scale: s * 0.96,
          amount: gta.ketchupAmount,
          t
        });
      }

      drawGtaSportsCar(ctx, gta.carX, layout.groundY, {
        scale: gta.carScale,
        doorOpen: gta.doorOpen,
        wheelSpin: gta.wheelSpin,
        bounce: gta.phase === 'driveIn' && !this.isReducedMotion() ? Math.sin(t * 24) * 1.4 : 0,
        label: 'GTA VI',
        renderOccupants: (carCtx) => {
          if (!gta.pizzinoAlighted) {
            drawPizzino(carCtx, -22, -64, {
              scale: 0.62,
              pose: 'sit',
              mood: 'cool',
              costume: this.getBaseCostume(),
              shades: true,
              shadowAlpha: 0,
              t
            });
          }
          if (!gta.pizzinaEjected && gta.phase !== 'exit') {
            drawPizzinaNpc(carCtx, 18, -62, {
              scale: 0.56,
              pose: 'sit-car',
              mood: 'smug',
              t
            });
          }
        }
      });

      if (gta.pizzinaEjected) {
        drawPizzinaNpc(ctx, gta.pizzinaX, gta.pizzinaY, {
          scale: s * 0.96,
          pose: gta.pizzinaPose,
          mood: gta.pizzinaMood,
          ketchup: gta.ketchupAmount,
          flipX: gta.pizzinaFlipX,
          rot: gta.pizzinaRot,
          t,
          walkPhase: gta.pizzinaWalkPhase
        });

        if (gta.pizzinaBubble.text && now <= gta.pizzinaBubble.until) {
          this.drawSpeechBubbleBox(ctx, gta.pizzinaBubble, gta.pizzinaX, gta.pizzinaY, s, now, {
            headOffset: gta.pizzinaPose === 'ground' ? 38 : 68,
            maxW: 265
          });
        }
      }

      if (now <= gta.ejectBurstUntil) {
        drawComicBurst(
          ctx,
          gta.pizzinaX + 18 * s,
          gta.pizzinaY - 48 * s,
          30 * s,
          'OUT!',
          '#FF4FA3',
          0.12,
          '#FFFFFF'
        );
      }
      if (now <= gta.splatBurstUntil) {
        drawComicBurst(
          ctx,
          gta.pizzinaX + 26 * s,
          gta.pizzinaY - 52 * s,
          36 * s,
          'SPLAT!',
          '#E11D2E',
          -0.1,
          '#FFFFFF'
        );
      }

      if (gta.hudAlpha > 0.01) {
        const hudScale = this.viewportW < 520 ? 0.8 : 0.94;
        const hudX = this.viewportW * 0.5;
        const hudY = this.viewportW < 640 ? 68 : 38;
        drawWantedStarsHud(ctx, hudX, hudY, {
          scale: hudScale,
          stars: gta.stars,
          maxStars: 5,
          siren: gta.siren,
          statusText: gta.hudStatus,
          calm: gta.calmHud,
          alpha: gta.hudAlpha,
          t
        });
      }
    }

    getOutroVideoCenterX() {
      const el = document.getElementById('outroClipCanvas');
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0) {
          return rect.left + rect.width * 0.5;
        }
      }
      return this.viewportW * 0.68;
    }

    pickOutroSongComment() {
      const t = Math.max(0, Number(this.getOutroClipTime()) || 0);
      const bucket =
        OUTRO_SONG_COMMENTS.find((entry) => t >= entry.t0 && t < entry.t1) ||
        OUTRO_SONG_COMMENTS[0];
      return pickRandom(bucket.lines, this.lastQuip);
    }

    runOutroAutonomy(now) {
      if (this.isReducedMotion()) return;
      const b = this.getBounds();
      this.outroStepCount += 1;

      const cycle = this.outroStepCount % 3;
      if (cycle === 1 || (cycle === 0 && Math.random() >= 0.35)) {
        const videoCenterX = this.getOutroVideoCenterX();
        this.flipX = videoCenterX < this.x;
        this.mode = 'idle';
        this.costume = this.getBaseCostume();
        this.pose = cycle === 1 ? 'point' : 'idle';
        this.mood = cycle === 1 ? 'hype' : 'love';
        this.showNotes = true;
        this.reactionUntil = now + 4500;
        this.nextOutroActionAt = now + 5400 + Math.random() * 2200;
        this.say(this.pickOutroSongComment(), {
          bg: cycle === 1 ? PALETTE.cyan : PALETTE.gold,
          duration: 3800
        });
        return;
      }

      if (cycle === 0) {
        const destX = clamp(lerp(b.minX + 12, this.viewportW * 0.45, Math.random()), b.minX, b.maxX);
        const destY = clamp(this.getDefaultFloorY(), b.minY, b.maxY);
        this.costume = this.getBaseCostume();
        this.mood = 'happy';
        this.showNotes = true;
        this.walkTo(destX, destY, {
          speed: 145,
          onArrive: () => {
            this.flipX = this.getOutroVideoCenterX() < this.x;
            this.pose = 'dance';
            this.mood = 'sing';
            this.showNotes = true;
            this.nextOutroActionAt = performance.now() + 4500;
          }
        });
        this.nextOutroActionAt = now + 6800;
        return;
      }

      this.mode = 'celebrate';
      this.costume = this.getBaseCostume();
      this.pose = 'dance';
      this.mood = 'sing';
      this.showNotes = true;
      this.reactionUntil = now + 4000;
      this.nextOutroActionAt = now + 4800 + Math.random() * 2000;
      this.say(pickRandom(OUTRO_DANCE_QUIPS, this.lastQuip), { bg: PALETTE.gold, duration: 2800 });
    }

    /* ----------------------------------------------------------------------
       PARTICLES & RENDER LOOP
       ---------------------------------------------------------------------- */

    spawnTantrumNoise() {
      if (this.isReducedMotion()) return;
      const s = this.getScale();
      const dir = this.flipX ? -1 : 1;
      const tokens = ['!', '?!', '7½', '#@!'];
      const colors = [PALETTE.coral, PALETTE.gold, '#FFFFFF', PALETTE.cyan];

      this.particles.push({
        kind: 'ring',
        x: this.x + dir * 48 * s,
        y: this.y - this.airHeight - 4 * s,
        vx: dir * 24 * s,
        vy: -12 * s,
        r: 14 * s,
        maxR: 62 * s,
        alpha: 0.95,
        life: 0,
        maxLife: 0.55,
        color: PALETTE.coral
      });

      for (let i = 0; i < 2; i++) {
        const angle = (dir > 0 ? -0.55 : Math.PI + 0.55) + (Math.random() - 0.5) * 1.1;
        const speed = (95 + Math.random() * 85) * s;
        this.particles.push({
          kind: 'shout',
          text: tokens[Math.floor(Math.random() * tokens.length)],
          x: this.x + dir * 42 * s,
          y: this.y - this.airHeight - 16 * s,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 48 * s,
          r: (16 + Math.random() * 5) * s,
          rot: (Math.random() - 0.5) * 0.4,
          alpha: 1,
          life: 0,
          maxLife: 0.78 + Math.random() * 0.25,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    spawnDust(count = 2) {
      if (this.isReducedMotion()) return;
      const s = this.getScale();
      for (let i = 0; i < count; i++) {
        this.particles.push({
          kind: 'dust',
          x: this.x + (this.flipX ? 12 : -12) * s + (Math.random() - 0.5) * 10,
          y: this.y + 68 * s - this.airHeight,
          vx: (this.flipX ? 1 : -1) * (18 + Math.random() * 24),
          vy: -(8 + Math.random() * 18),
          r: (3.2 + Math.random() * 3.5) * s,
          alpha: 0.65,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.18,
          color: '#FFF5DF'
        });
      }
    }

    spawnBurst(count = 14, colors = [PALETTE.gold, PALETTE.coral, PALETTE.cyan, '#FFFFFF']) {
      if (this.isReducedMotion()) return;
      const s = this.getScale();
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI + Math.random() * Math.PI * 2;
        const speed = (65 + Math.random() * 135) * s;
        this.particles.push({
          kind: 'spark',
          x: this.x,
          y: this.y - this.airHeight - 10 * s,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60 * s,
          r: (3.5 + Math.random() * 4) * s,
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 10,
          alpha: 1,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.45,
          color: colors[i % colors.length]
        });
      }
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'spark') {
          p.vy += 320 * dt;
          p.rot += p.spin * dt;
        } else if (p.kind === 'dust') {
          p.r += 4 * dt;
        } else if (p.kind === 'shout') {
          p.vy += 120 * dt;
        } else if (p.kind === 'ring') {
          p.r = lerp(p.r, p.maxR, Math.min(1, dt * 8));
        }
        p.alpha = 1 - p.life / p.maxLife;
      }
    }

    update(dt, now) {
      this.elapsed += dt;
      this.squash = lerp(this.squash, 0, Math.min(1, dt * 10));

      if (this.airHeight > 0 || this.airVy > 0) {
        this.airHeight += this.airVy * dt;
        this.airVy -= 980 * dt;
        if (this.airHeight <= 0) {
          this.airHeight = 0;
          this.airVy = 0;
          this.squash = 0.22;
        }
      }

      if (this.targetResolver) {
        const pt = this.targetResolver();
        const b = this.getBounds();
        this.targetX = clamp(pt.x, b.minX, b.maxX);
        this.targetY = clamp(pt.y, b.minY, b.maxY);
      }

      if (this.targetX !== null && this.targetY !== null) {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          this.x = this.targetX;
          this.y = this.targetY;
          this.vx = 0;
          this.vy = 0;
          this.rot = lerp(this.rot, 0, Math.min(1, dt * 12));
          if (this.mode === 'walk') {
            this.mode = 'idle';
            this.pose = 'idle';
          }
          this.finishPendingWalk();
        } else {
          const maxSpeed = this.walkSpeed || 220;
          const slowFactor = clamp(dist / 36, 0.3, 1);
          const targetSpeed = maxSpeed * slowFactor;
          const desiredVx = (dx / dist) * targetSpeed;
          const desiredVy = (dy / dist) * targetSpeed;
          this.vx = lerp(this.vx, desiredVx, Math.min(1, dt * 11));
          this.vy = lerp(this.vy, desiredVy, Math.min(1, dt * 11));

          const prevX = this.x;
          const prevY = this.y;
          this.x += this.vx * dt;
          this.y += this.vy * dt;

          const stepDist = Math.hypot(this.x - prevX, this.y - prevY);
          this.walkPhase += stepDist * 0.135;

          const nextFlip = dx < -1.5 ? true : dx > 1.5 ? false : this.flipX;
          if (nextFlip !== this.flipX) {
            this.squash = 0.14;
            this.flipX = nextFlip;
          }

          const stepIdx = Math.floor(this.walkPhase / Math.PI);
          if (stepIdx !== this.lastStepIndex) {
            this.lastStepIndex = stepIdx;
            this.spawnDust(1);
          }

          this.pose = this.walkPose || 'walk';
          const leanDiv = this.pose === 'run' ? 1400 : 2200;
          this.rot = lerp(this.rot, clamp(this.vx / leanDiv, -0.18, 0.18), Math.min(1, dt * 10));
        }
      } else {
        this.vx = lerp(this.vx, 0, Math.min(1, dt * 12));
        this.vy = lerp(this.vy, 0, Math.min(1, dt * 12));
        const targetRot =
          this.mode === 'tantrum' && !this.isReducedMotion()
            ? Math.sin(this.elapsed * 28) * 0.11
            : this.mode === 'celebrate' && this.pose === 'dance'
              ? Math.sin(this.elapsed * 9) * 0.08
              : 0;
        this.rot = lerp(this.rot, targetRot, Math.min(1, dt * 10));
      }

      if (this.mode === 'tantrum') {
        if (!this.isReducedMotion() && now >= this.nextTantrumStompAt && this.airHeight <= 0) {
          this.airVy = 155;
          this.squash = 0.2;
          this.spawnDust(2);
          this.nextTantrumStompAt = now + 520;
        }
        if (!this.isReducedMotion() && now >= this.nextTantrumParticleAt) {
          this.spawnTantrumNoise();
          this.nextTantrumParticleAt = now + 430;
        }
      }

      if (this.inOutro) {
        const outroT = Math.max(0, Number(this.getOutroClipTime()) || 0);
        const timeOnOutroMs = now - (this.outroEnteredAt || now);
        this.updateGtaOutro(dt, now);
        if (!this.sofa.active && !this.gtaOutro?.active && (outroT >= 120 || timeOnOutroMs >= 120000)) {
          this.startOutroSofaSketch(now);
        }
        this.updateSofa(dt, now);

        if (!this.gtaOutro?.active) {
          if (outroT < 101 || outroT >= 126) {
            this.reactedOutroMattaSlot = false;
          } else if (outroT >= 111.0 && outroT < 116.0 && !this.reactedOutroMattaSlot) {
            this.reactedOutroMattaSlot = true;
            this.finishPendingWalk();
            this.clearTantrumState();
            this.flipX = this.getOutroVideoCenterX() < this.x;
            this.mode = 'celebrate';
            this.pose = 'jump';
            this.mood = 'stars';
            this.costume = this.getBaseCostume();
            this.showNotes = true;
            this.reactionUntil = now + 4200;
            this.nextOutroActionAt = now + 4600;
            if (!this.isReducedMotion()) {
              this.airVy = 215;
              this.squash = 0.24;
              this.spawnBurst(18, [PALETTE.cyan, PALETTE.gold, PALETTE.coral]);
            }
            this.say('ECCO MATTA SPAZIALE 2!! MATTARELLA REVENGE!! 🃏👽', {
              bg: PALETTE.gold,
              duration: 4200,
              loud: true
            });
          } else if (this.mode === 'idle' && this.targetX === null && now > this.nextOutroActionAt) {
            this.runOutroAutonomy(now);
          }
        }
      }

      if (
        !this.gtaOutro?.active &&
        (this.mode === 'celebrate' || this.mode === 'suspense' || this.mode === 'tantrum') &&
        this.reactionUntil > 0 &&
        now > this.reactionUntil
      ) {
        this.clearTantrumState();
        this.mode = 'idle';
        this.pose = 'idle';
        this.mood = 'happy';
        this.costume = this.getBaseCostume();
        this.sweat = false;
        this.showNotes = false;
        this.reactionUntil = 0;
      }

      this.updateParticles(dt);
    }

    drawParticles(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = clamp(p.alpha, 0, 1);
        if (p.kind === 'dust') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'spark') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.5;
          ctx.fillRect(-p.r * 0.7, -p.r * 0.45, p.r * 1.4, p.r * 0.9);
          ctx.strokeRect(-p.r * 0.7, -p.r * 0.45, p.r * 1.4, p.r * 0.9);
        } else if (p.kind === 'shout') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.5;
          ctx.font = `900 ${Math.round(p.r)}px "Barlow Condensed", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.strokeText(p.text, 0, 0);
          ctx.fillText(p.text, 0, 0);
        } else if (p.kind === 'ring') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    drawTantrumBurst(ctx, anchorX, anchorY, scale, now) {
      if (!this.tantrumBurst || now > this.tantrumBurst.until) return;
      const s = scale;
      const burstR = this.viewportW < 520 ? 32 : 40;
      const dir = anchorX > this.viewportW * 0.5 ? -1 : 1;
      const bx = clamp(anchorX + dir * (102 * s + burstR * 0.72), burstR + 12, this.viewportW - burstR - 12);
      const by = clamp(anchorY - 14 * s, burstR + 12, this.viewportH - burstR - 12);
      const pulse = this.isReducedMotion() ? 0 : Math.sin(this.elapsed * 18) * 2.5;
      const tilt = (dir < 0 ? -0.1 : 0.1) + (this.isReducedMotion() ? 0 : Math.sin(this.elapsed * 22) * 0.05);
      drawComicBurst(ctx, bx, by, burstR + pulse, this.tantrumBurst.label, this.tantrumBurst.bg, tilt, '#FFFFFF');
    }

    drawSpeechBubbleBox(ctx, bubble, anchorX, anchorY, scale, now, { headOffset = 66, maxW = 320 } = {}) {
      if (!bubble || !bubble.text || now > bubble.until) return;

      const isLoud = Boolean(bubble.loud);
      const age = (now - bubble.bornAt) / 1000;
      const remain = (bubble.until - now) / 1000;
      const popIn = this.isReducedMotion() ? 1 : easeOutBack(clamp(age / 0.18, 0, 1));
      const fadeOut = clamp(remain / 0.2, 0, 1);

      ctx.save();
      ctx.globalAlpha = fadeOut;

      const fontSize = isLoud
        ? (this.viewportW < 520 ? 17 : 20)
        : (this.viewportW < 520 ? 15 : 18);
      ctx.font = `${isLoud ? 900 : 800} ${fontSize}px "Barlow Condensed", "Source Sans 3", sans-serif`;
      const maxBubbleW = Math.min(isLoud ? 344 : maxW, this.viewportW - 24);
      const lines = wrapBubbleText(ctx, bubble.text, maxBubbleW - 26);
      const widestLine = lines.reduce(
        (maxWLine, line) => Math.max(maxWLine, ctx.measureText(line).width),
        0
      );
      const w = clamp(widestLine + 28, 76, maxBubbleW);
      const lineHeight = fontSize + 4;
      const h = lines.length * lineHeight + (isLoud ? 18 : 14);

      const topClearance = anchorY - (headOffset + 2) * scale - h - 14;
      const placeBelow = topClearance < 8;

      const shakeX = isLoud && !this.isReducedMotion() ? Math.sin(this.elapsed * 44) * 2.2 : 0;
      const shakeY = isLoud && !this.isReducedMotion() ? Math.cos(this.elapsed * 37) * 1.6 : 0;
      const bx = clamp(anchorX - w / 2, 12, this.viewportW - w - 12) + shakeX;
      const by = (placeBelow
        ? Math.min(this.viewportH - h - 12, anchorY + 76 * scale + 14)
        : Math.max(8, anchorY - headOffset * scale - h - 12)) + shakeY;

      const cx = bx + w / 2;
      const cy = by + h / 2;
      const loudPulse = isLoud && !this.isReducedMotion() ? 1 + Math.abs(Math.sin(this.elapsed * 14)) * 0.035 : 1;
      ctx.translate(cx, cy);
      ctx.scale(popIn * loudPulse, popIn * loudPulse);
      ctx.translate(-cx, -cy);

      if (isLoud) {
        roundRectPath(ctx, bx - 4, by - 4, w + 8, h + 8, 15);
        ctx.fillStyle = PALETTE.coral;
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      roundRectPath(ctx, bx, by, w, h, 12);
      strokeAndFill(ctx, bubble.bg, isLoud ? 3.5 : 3);

      const tailX = clamp(anchorX, bx + 18, bx + w - 18);
      ctx.beginPath();
      if (placeBelow) {
        ctx.moveTo(tailX - 8, by + 2);
        ctx.lineTo(tailX, by - 12);
        ctx.lineTo(tailX + 8, by + 2);
      } else {
        ctx.moveTo(tailX - 8, by + h - 2);
        ctx.lineTo(tailX, by + h + 12);
        ctx.lineTo(tailX + 8, by + h - 2);
      }
      ctx.closePath();
      ctx.fillStyle = bubble.bg;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.fillStyle = bubble.bg;
      ctx.fillRect(bx + 3, by + 3, w - 6, h - 6);

      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const firstLineY = by + (h - (lines.length - 1) * lineHeight) / 2 + 1;
      lines.forEach((line, idx) => {
        ctx.fillText(line, bx + w / 2, firstLineY + idx * lineHeight, w - 18);
      });
      ctx.restore();
    }

    drawSpeechBubble(ctx, anchorX, anchorY, scale, now) {
      this.drawSpeechBubbleBox(ctx, this.bubble, anchorX, anchorY, scale, now);
    }

    render(now) {
      if (!this.ctx || !this.isVisible) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.viewportW, this.viewportH);

      const s = this.getScale();
      const walkBob =
        this.mode === 'walk' && !this.isReducedMotion()
          ? Math.abs(Math.sin(this.walkPhase)) * (this.pose === 'run' ? 9 : 6) * s
          : 0;
      const idleBreath =
        this.mode === 'idle' && this.pose === 'idle' && !this.isReducedMotion()
          ? Math.sin(this.elapsed * 3.2) * 1.8 * s
          : 0;
      const renderY = this.y - this.airHeight - walkBob - idleBreath;

      const shadowDrop = (this.airHeight + walkBob) / s;
      const shadowY = 74 + shadowDrop;
      const shadowScale = clamp(1 - shadowDrop / 140, 0.52, 1);
      const shadowAlpha = clamp(0.3 - shadowDrop / 240, 0.12, 0.3);

      const gtaActive = this.inOutro && this.gtaOutro?.active;
      const pizzinoInsideCar = gtaActive && !this.gtaOutro.pizzinoAlighted;

      if (gtaActive) {
        this.renderGtaOutroSketch(ctx, now);
      }

      if (!pizzinoInsideCar) {
        drawPizzino(ctx, this.x, renderY, {
          scale: s,
          rot: this.rot,
          squash: this.squash,
          pose: this.pose,
          mood: this.mood,
          costume: this.costume,
          prop: this.prop,
          t: this.isReducedMotion() ? 0 : this.elapsed,
          flipX: this.flipX,
          walkPhase: this.walkPhase,
          shadowY,
          shadowScale,
          shadowAlpha,
          sweat: this.sweat,
          shades: gtaActive ? this.gtaOutro.shades : false,
          muzzleFlash: gtaActive ? this.gtaOutro.muzzleFlash : 0
        });
      }

      this.drawParticles(ctx);

      if (this.showNotes && !this.isReducedMotion() && !pizzinoInsideCar) {
        ctx.save();
        ctx.translate(this.x, renderY);
        ctx.scale(s, s);
        drawMusicNotes(ctx, 0, -48, this.elapsed, 3);
        ctx.restore();
      }

      if (this.inOutro) {
        this.renderSofaSketch(ctx, now);
      }

      this.drawTantrumBurst(ctx, this.x, renderY, s, now);
      this.drawSpeechBubble(ctx, this.x, renderY, s, now);
    }

    tick(now) {
      if (!this.isVisible) {
        this.rafId = null;
        return;
      }

      if (this.lastTs === null) {
        this.lastTs = now;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;

      this.update(dt, now);
      this.render(now);

      this.rafId = requestAnimationFrame(this.boundTick);
    }

    startLoop() {
      if (this.rafId !== null) return;
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame(this.boundTick);
    }

    stopLoop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.lastTs = null;
    }
  }

  window.PizzArcade = window.PizzArcade || {};
  window.PizzArcade.PizzinoCompanion = PizzinoCompanion;
})();
