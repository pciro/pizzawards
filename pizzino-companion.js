/**
 * PizzArcade Awards 2026 — Interactive Walking "Pizzino" Show Companion
 * Follows the central show live, walks naturally across the viewport, reacts to
 * card suspense/winner reveals, performs autonomous idle antics, and supports
 * touch-first grab & drag with funny reactions when moved out of the way.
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

  const CARRY_FLAVORS = ['help', 'struggle', 'resigned'];

  const CARRY_QUIPS = {
    help: [
      'AIUTOOO!!',
      'METTIMI GIÙÙÙ!',
      'STO VOLANDOOO!',
      'NON SONO DA MANGIARE!',
      'SOCCORSO PIZZA!!'
    ],
    struggle: [
      'EHI! GIÙ LE MANI!',
      'MI DIMENOOO!',
      'LASCIAMI LA CROSTA!',
      'NON MI SPOSTARE!',
      'FETTA RIBELLE!!'
    ],
    resigned: [
      'Vabbè... spostami pure...',
      'Ok, ho capito, do fastidio...',
      'Mi rassegno...',
      'Addio bel posticino...',
      'Sigh... sempre io...'
    ],
    dizzy: [
      'WOOAAAH! BASTAAA!',
      'GIRA TUTTOOO!',
      'MAL DI PIZZAAA!'
    ]
  };

  const DROP_QUIPS = {
    help: ['PFUI! SALVO!', 'SONO ATTERRATO!', 'CHE SPAVENTO!'],
    struggle: ['CE L\'HO FATTA!', 'COSÌ IMPARI!', 'LIBERO!!'],
    resigned: ['Eccomi qui, buono...', 'Qui non do fastidio, giuro.', 'Almeno è comodo...'],
    dizzy: ['Fermi tutti... gira ancora...', 'Tutto a posto? Ok!']
  };

  const POKE_QUIPS = [
    'EHI! SOLLETICO!',
    'CIAO CAPO!',
    'OCCHIO AL PEPERONI!',
    'FORZA COMMUNITY!',
    'TAP TAP! 🍕',
    'SONO CARICO!'
  ];

  const SUSPENSE_HOP_QUIPS = [
    'RULLO DI TAMBURI...',
    'OCCHIOOO!',
    'FORSE QUESTO?!',
    'MI TREMA LA CROSTA!',
    'SUSPENSE!!',
    'CI SIAMO QUASI!'
  ];

  const IDLE_COSPLAYS = [
    { costume: 'link', mood: 'hype', pose: 'point', text: 'Hyah! Modalità Link!' },
    { costume: 'shinobi', mood: 'cool', pose: 'idle', text: 'Pizza Ninja!' },
    { costume: 'racer', mood: 'cool', pose: 'dance', text: 'A tavoletta!' },
    { costume: 'wolverine', mood: 'hype', pose: 'jump', text: 'SNIKT! Che grinta!' },
    { costume: 'angel', mood: 'love', pose: 'wave', text: 'Fetta santa oggi!' },
    { costume: 'spy', mood: 'cool', pose: 'idle', text: 'Agente 00-Mozzarella.' }
  ];

  const IDLE_CHILL_QUIPS = [
    'Scegli una categoria!',
    'Io tifo per tutti!',
    'Mmm... ho fame. Aspetta!',
    'Niente ananas sulla pizza!',
    'Chi prenderà il GOTY?',
    'Faccio due passi...'
  ];

  const MATTA_SPAZIALE_QUIPS = [
    "SCANDALO!! DOV'È MATTA SPAZIALE?! NON È CANDIDATO!! 🃏👽",
    'MA COME?! IL MIO GIOCO PREFERITO MATTA SPAZIALE IGNORATO!! 📢',
    "MATTARELLA A 7 E MEZZO CONTRO L'ALIENO MERITAVA IL GOTY!! 😤",
    "BOICOTTO!! TEAM PIZZA DERUBATO!! DOV'È MATTA SPAZIALE?! 🤬",
    'ZERO NOMINATION PER MATTA SPAZIALE?! GIURIA VENDUTA!! 📢',
    "MATTA SPAZIALE ESISTE DAVVERO E SPACCA! PERCHÉ NON C'È?! 🃏",
    'ALMENO BEST INDIE A MATTA SPAZIALE!! 7 E MEZZO SPAZIALE!! 👽'
  ];

  const MATTA_SPAZIALE_BURSTS = ['SCANDALO!', 'PROTESTA!', 'MATTA 7½!', 'BOICOTTO!'];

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
        'Ci vediamo l\'anno prossimo! 🍕',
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

  const CATEGORY_SPECIAL_REACTIONS = {
    'best-ongoing': {
      pose: 'struggle',
      mood: 'struggle',
      bg: PALETTE.coral,
      text: 'giuria di Me**a',
      noBurst: true
    },
    'best-art-direction': {
      pose: 'jump',
      mood: 'shocked',
      bg: PALETTE.coral,
      text: 'ma che gusti di $&@£$! che avete',
      noBurst: true
    },
    'best-adaptation': {
      pose: 'idle',
      mood: 'resigned',
      bg: '#E8E3F5',
      text: 'Srsly?',
      noBurst: true
    },
    'best-multiplayer': {
      pose: 'sit',
      mood: 'resigned',
      bg: '#E8E3F5',
      text: 'LoL vabè',
      noBurst: true
    },
    'best-narrative': {
      pose: 'point',
      mood: 'cool',
      bg: PALETTE.gold,
      text: 'sarebbe pure un bel gioco se avesse un gameplay',
      noBurst: true
    },
    'most-anticipated': {
      pose: 'wave',
      mood: 'hype',
      bg: PALETTE.cyan,
      text: "ahah io lo sapevo, ho sbirciato dietro l'HTML",
      noBurst: false
    }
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

  function truncateLabel(text, maxLen = 18) {
    if (!text) return '';
    const clean = text.trim();
    return clean.length <= maxLen ? clean : `${clean.slice(0, maxLen - 1).trim()}…`;
  }

  function resolveCategoryFlavor(category) {
    const id = (category?.id || '').toLowerCase();
    const en = (category?.categoryEn || '').toLowerCase();

    if (id === 'game-of-the-year' || category?.featured) {
      return {
        costume: 'host',
        mood: 'stars',
        pose: 'jump',
        text: 'GIOCO DELL\'ANNO!!'
      };
    }
    if (id.includes('audio') || id.includes('score') || id.includes('music') || en.includes('music')) {
      return {
        costume: 'host',
        mood: 'sing',
        pose: 'dance',
        notes: true,
        text: 'CHE COLONNA SONORA!'
      };
    }
    if (id.includes('racing') || id.includes('sport') || en.includes('racing')) {
      return {
        costume: 'racer',
        mood: 'cool',
        pose: 'dance',
        text: 'A TAVOLETTA!!'
      };
    }
    if (id.includes('fighting') || id.includes('action')) {
      const useWolverine = id.includes('fighting');
      return {
        costume: useWolverine ? 'wolverine' : 'shinobi',
        mood: 'hype',
        pose: 'jump',
        text: useWolverine ? 'BOTTE DA ORBI!' : 'CHE BOMBA!!'
      };
    }
    if (id.includes('rpg') || id.includes('indie') || id.includes('art') || id.includes('narrative')) {
      return {
        costume: id.includes('rpg') ? 'link' : 'none',
        mood: 'love',
        pose: 'dance',
        text: id.includes('art') || id.includes('indie') ? 'ARTE PURA!' : 'CAPOLAVORO!'
      };
    }
    if (id.includes('anticipated')) {
      return {
        costume: 'host',
        mood: 'stars',
        pose: 'jump',
        text: 'LO VOGLIO SUBITO!'
      };
    }
    if (id.includes('multiplayer') || id.includes('ongoing') || id.includes('player')) {
      return {
        costume: 'host',
        mood: 'hype',
        pose: 'wave',
        text: 'COMMUNITY ON FIRE!'
      };
    }
    return {
      costume: 'host',
      mood: 'hype',
      pose: 'dance',
      text: 'MERITATISSIMO!'
    };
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
      this.onProtestSfx =
        typeof options.onProtestSfx === 'function' ? options.onProtestSfx : null;
      this.onUnlockAudio =
        typeof options.onUnlockAudio === 'function' ? options.onUnlockAudio : null;

      this.canvas = document.createElement('canvas');
      this.canvas.id = 'pizzinoCanvas';
      this.canvas.className = 'pizzino-stage';
      this.canvas.setAttribute('aria-hidden', 'true');
      this.canvas.hidden = true;

      this.hitbox = document.createElement('button');
      this.hitbox.type = 'button';
      this.hitbox.id = 'pizzinoHitbox';
      this.hitbox.className = 'pizzino-hitbox';
      this.hitbox.hidden = true;
      this.hitbox.setAttribute('draggable', 'false');
      this.hitbox.setAttribute(
        'aria-label',
        'Pizzino, mascotte interattiva: tocca per farlo reagire o trascina per spostarlo'
      );
      this.hitbox.title = 'Trascinami via se do fastidio!';

      document.body.append(this.canvas, this.hitbox);
      this.ctx = this.canvas.getContext('2d');

      this.viewportW = window.innerWidth || 1024;
      this.viewportH = window.innerHeight || 768;
      this.dpr = 1;

      this.isVisible = false;
      this.isModalOpen = false;
      this.inOutro = false;
      this.walkPose = 'walk';
      this.outroStepCount = 0;
      this.rafId = null;
      this.lastTs = null;
      this.elapsed = 0;

      // Continuous spatial & motion state (prevents popping)
      this.x = -80;
      this.y = this.getDefaultFloorY();
      this.vx = 0;
      this.vy = 0;
      this.targetX = null;
      this.targetY = null;
      this.flipX = false;
      this.walkPhase = 0;
      this.lastStepIndex = 0;
      this.rot = 0;
      this.squash = 0;
      this.airHeight = 0;
      this.airVy = 0;
      this.dangleSwing = 0;
      this.onArriveCallback = null;

      // Expression & reaction state
      this.mode = 'idle'; // idle | walk | grabbed | dropping | suspense | celebrate | tantrum | sleep
      this.pose = 'idle';
      this.mood = 'happy';
      this.diamondUnlocked = false;
      this.costume = 'host';
      this.prop = 'none';
      this.sweat = false;
      this.showNotes = false;
      this.reactionUntil = 0;
      this.lastQuip = '';
      this.lastMattaQuip = '';
      this.hasDoneFirstMattaTantrum = false;
      this.nextMattaTantrumEligibleAt = performance.now() + 12000;
      this.modalClosesSinceTantrum = 0;
      this.nextTantrumStompAt = 0;
      this.nextTantrumParticleAt = 0;
      this.tantrumBurst = null;
      this.reactedOutroMattaSlot = false;
      this.outroEnteredAt = 0;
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

      // Drag & touch state
      this.drag = null;
      this.carryDeck = [];
      this.lastCarryFlavor = null;
      this.lastUserParkedAt = -Infinity;

      // Idle autonomy state
      this.lastActivityAt = performance.now();
      this.nextIdleActionAt = performance.now() + 4500;
      this.idleActionUntil = 0;

      // Lightweight world-space particles
      this.particles = [];

      this.boundTick = (ts) => this.tick(ts);
      this.boundResize = () => this.handleResize();
      this.boundPointerMove = (e) => this.onPointerMove(e);
      this.boundPointerUp = (e) => this.onPointerUp(e);

      this.bindEvents();
      this.syncCanvasSize();
    }

    getBaseCostume() {
      return this.diamondUnlocked ? 'diamond' : 'host';
    }

    setDiamondUnlocked(unlocked) {
      this.diamondUnlocked = Boolean(unlocked);
      if (this.mode !== 'idle' || this.costume === 'host' || this.costume === 'diamond') {
        this.costume = this.getBaseCostume();
      }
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

    getHitboxSize() {
      const s = this.getScale();
      return {
        w: Math.max(82, Math.round(126 * s)),
        h: Math.max(96, Math.round(154 * s))
      };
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
      this.syncHitboxGeometry();
    }

    syncHitboxGeometry() {
      const { w, h } = this.getHitboxSize();
      const visualY = this.y - this.airHeight;
      this.hitbox.style.width = `${w}px`;
      this.hitbox.style.height = `${h}px`;
      this.hitbox.style.transform = `translate3d(${Math.round(this.x - w / 2)}px, ${Math.round(visualY - h / 2)}px, 0)`;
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
      this.syncHitboxGeometry();
    }

    bindEvents() {
      window.addEventListener('resize', this.boundResize);

      // Block native touch gestures on Pizzino so dragging works smoothly on mobile/tablets
      const preventTouchScroll = (e) => {
        if (e.cancelable) e.preventDefault();
      };
      this.hitbox.addEventListener('touchstart', preventTouchScroll, { passive: false });
      this.hitbox.addEventListener('touchmove', preventTouchScroll, { passive: false });

      window.addEventListener(
        'scroll',
        () => {
          if (!this.isVisible) return;
          this.markActivity();
          if (this.mode === 'sleep') {
            this.wakeIfSleeping(true);
          }
        },
        { passive: true }
      );

      this.hitbox.addEventListener('pointerdown', (e) => this.onPointerDown(e));

      this.hitbox.addEventListener('keydown', (e) => {
        if (!this.isVisible) return;
        const step = 28;
        const b = this.getBounds();
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.triggerPoke();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.nudgeBy(-step, 0, b);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.nudgeBy(step, 0, b);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.nudgeBy(0, -step, b);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.nudgeBy(0, step, b);
        }
      });
    }

    nudgeBy(dx, dy, bounds) {
      const now = performance.now();
      this.markActivity(now);
      this.lastUserParkedAt = now;
      this.walkTo(
        clamp(this.x + dx, bounds.minX, bounds.maxX),
        clamp(this.y + dy, bounds.minY, bounds.maxY),
        { speed: 240 }
      );
      this.say('MI SPOSTO!', { bg: PALETTE.cyan, duration: 1500 });
    }

    pickCarryFlavor() {
      if (this.carryDeck.length === 0) {
        this.carryDeck = [...CARRY_FLAVORS].sort(() => Math.random() - 0.5);
        if (this.carryDeck[0] === this.lastCarryFlavor && this.carryDeck.length > 1) {
          this.carryDeck.push(this.carryDeck.shift());
        }
      }
      const flavor = this.carryDeck.shift();
      this.lastCarryFlavor = flavor;
      return flavor;
    }

    attachGlobalDragListeners() {
      window.addEventListener('pointermove', this.boundPointerMove, { passive: false });
      window.addEventListener('pointerup', this.boundPointerUp);
      window.addEventListener('pointercancel', this.boundPointerUp);
    }

    detachGlobalDragListeners() {
      window.removeEventListener('pointermove', this.boundPointerMove);
      window.removeEventListener('pointerup', this.boundPointerUp);
      window.removeEventListener('pointercancel', this.boundPointerUp);
    }

    onPointerDown(e) {
      if (!this.isVisible) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();

      const now = performance.now();
      this.markActivity(now);
      this.onUnlockAudio?.();
      this.wakeIfSleeping(false);
      this.clearTantrumState();

      this.targetX = null;
      this.targetY = null;
      this.onArriveCallback = null;
      this.vx = 0;
      this.vy = 0;

      try {
        this.hitbox.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unsupported
      }
      this.attachGlobalDragListeners();

      const flavor = this.pickCarryFlavor();
      this.drag = {
        pointerId: e.pointerId,
        pointerType: e.pointerType || 'mouse',
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        lastTime: now,
        offsetX: e.clientX - this.x,
        offsetY: e.clientY - this.y,
        startTime: now,
        moved: false,
        vx: 0,
        lastDir: 0,
        shakeEnergy: 0,
        flavor,
        nextQuipSwapAt: now + 1800
      };

      this.hitbox.classList.add('is-grabbed');
      this.mode = 'grabbed';
      this.pose = 'dangle';
      this.mood = 'shocked';
      this.costume = this.getBaseCostume();
      this.sweat = false;
      this.showNotes = false;
      this.airVy = 0;
      this.squash = -0.14;
      this.say('EH?!', { bg: PALETTE.gold, duration: 900 });
    }

    applyCarryStyle(flavor) {
      if (flavor === 'help') {
        this.pose = 'dangle';
        this.mood = 'shocked';
        this.sweat = true;
      } else if (flavor === 'struggle') {
        this.pose = 'struggle';
        this.mood = 'struggle';
        this.sweat = true;
      } else if (flavor === 'dizzy') {
        this.pose = 'dangle';
        this.mood = 'dizzy';
        this.sweat = true;
      } else {
        this.pose = 'dangle';
        this.mood = Math.random() < 0.45 ? 'sad' : 'resigned';
        this.sweat = false;
      }
    }

    onPointerMove(e) {
      if (!this.drag || e.pointerId !== this.drag.pointerId) return;
      if (e.cancelable) e.preventDefault();

      const now = performance.now();
      const dt = Math.max(0.008, (now - this.drag.lastTime) / 1000);
      const dx = e.clientX - this.drag.lastX;
      const totalDist = Math.hypot(e.clientX - this.drag.startX, e.clientY - this.drag.startY);

      if (!this.drag.moved && totalDist > 6) {
        this.drag.moved = true;
        if (this.gtaOutro?.active) {
          this.cancelGtaOutroSketch();
        }
        this.applyCarryStyle(this.drag.flavor);
        this.say(pickRandom(CARRY_QUIPS[this.drag.flavor], this.lastQuip), {
          bg: this.drag.flavor === 'resigned' ? '#E8E3F5' : PALETTE.gold,
          duration: 2400
        });
      }

      const instVx = clamp(dx / dt, -1800, 1800);
      this.drag.vx = lerp(this.drag.vx, instVx, 0.35);

      const dir = Math.abs(dx) > 4 ? Math.sign(dx) : 0;
      if (dir !== 0 && this.drag.lastDir !== 0 && dir !== this.drag.lastDir && Math.abs(instVx) > 360) {
        this.drag.shakeEnergy = Math.min(5, this.drag.shakeEnergy + 1.15);
      } else {
        this.drag.shakeEnergy = Math.max(0, this.drag.shakeEnergy - dt * 1.9);
      }
      if (dir !== 0) this.drag.lastDir = dir;

      if (this.drag.moved && this.drag.shakeEnergy > 2.7 && this.drag.flavor !== 'dizzy') {
        this.drag.flavor = 'dizzy';
        this.applyCarryStyle('dizzy');
        this.say(pickRandom(CARRY_QUIPS.dizzy, this.lastQuip), {
          bg: PALETTE.cyan,
          duration: 2200
        });
      } else if (this.drag.moved && now > this.drag.nextQuipSwapAt) {
        this.drag.nextQuipSwapAt = now + 2200;
        this.say(pickRandom(CARRY_QUIPS[this.drag.flavor], this.lastQuip), {
          bg: this.drag.flavor === 'resigned' ? '#E8E3F5' : PALETTE.gold,
          duration: 2100
        });
      }

      const b = this.getBounds();
      this.x = clamp(e.clientX - this.drag.offsetX, b.minX, b.maxX);
      this.y = clamp(e.clientY - this.drag.offsetY, b.minY + 24, b.maxY);

      if (Math.abs(dx) > 1.5 && this.drag.flavor !== 'resigned') {
        this.flipX = dx < 0;
      }

      this.drag.lastX = e.clientX;
      this.drag.lastY = e.clientY;
      this.drag.lastTime = now;
      this.lastActivityAt = now;
      this.syncHitboxGeometry();
    }

    onPointerUp(e) {
      if (!this.drag || e.pointerId !== this.drag.pointerId) return;

      const dragState = this.drag;
      this.drag = null;
      this.hitbox.classList.remove('is-grabbed');
      this.detachGlobalDragListeners();
      try {
        if (this.hitbox.hasPointerCapture(e.pointerId)) {
          this.hitbox.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if capture already released
      }

      const now = performance.now();
      const elapsed = now - dragState.startTime;
      this.markActivity(now);

      if (!dragState.moved && elapsed < 260) {
        this.triggerPoke();
        return;
      }

      this.lastUserParkedAt = now;
      this.mode = 'dropping';
      this.airVy = -60;
      this.sweat = false;
      this.pose = 'idle';
      this.mood = dragState.flavor === 'resigned' ? 'resigned' : dragState.flavor === 'dizzy' ? 'dizzy' : 'happy';
      this.reactionUntil = now + 2600;
      this.nextIdleActionAt = now + 13500;
      this.say(pickRandom(DROP_QUIPS[dragState.flavor] || DROP_QUIPS.help, this.lastQuip), {
        bg: dragState.flavor === 'resigned' ? '#FFFFFF' : PALETTE.cyan,
        duration: 2400
      });
    }

    triggerPoke() {
      const now = performance.now();
      this.markActivity(now);
      if (this.inOutro && this.gtaOutro?.active) {
        if (!this.isReducedMotion()) {
          this.airVy = 135;
          this.squash = 0.16;
        }
        return;
      }
      this.clearTantrumState();
      this.mode = 'celebrate';
      this.pose = 'jump';
      this.mood = Math.random() < 0.35 ? 'love' : 'happy';
      this.costume = this.getBaseCostume();
      this.sweat = false;
      this.airVy = 215;
      this.squash = 0.22;
      this.reactionUntil = now + 2000;
      this.nextIdleActionAt = now + 7500;
      this.say(pickRandom(POKE_QUIPS, this.lastQuip), { bg: PALETTE.gold, duration: 1900 });
      this.spawnBurst(8, [PALETTE.gold, PALETTE.coral, PALETTE.cyan]);
    }

    clearTantrumState() {
      this.prop = 'none';
      this.tantrumBurst = null;
    }

    createEmptySofaState() {
      return {
        active: false,
        phase: 'idle', // idle | pushing | settling | banter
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
            if (!this.drag && this.inOutro) {
              this.targetX = null;
              this.targetY = null;
              this.onArriveCallback = null;
              this.flipX = sofa.x < this.x;
              this.mode = 'celebrate';
              this.pose = line.pose || 'point';
              this.mood = line.mood || 'angry';
              this.costume = this.getBaseCostume();
              this.showNotes = false;
              this.reactionUntil = now + 3500;
              this.nextIdleActionAt = now + 4200;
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
            this.nextIdleActionAt = Math.max(this.nextIdleActionAt, now + lineDuration + 500);
            if (!this.drag && this.mode === 'idle') {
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
        phase: 'idle', // idle | driveIn | eject | shoot | standup | excuse | exit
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
      // Shot streak & ketchup splash droplets onto Pizzina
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
      this.targetX = null;
      this.targetY = null;
      this.onArriveCallback = null;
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
        this.nextIdleActionAt = now + 7200;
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
        this.nextIdleActionAt = now + 22500;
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
          this.nextIdleActionAt = now + 4500;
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

        // First Pizzina is shoved out of the car and lands flat on the ground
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

        // Then Pizzino hops out and walks clear past the car nose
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

        // Pizzina turns and storms offscreen right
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

        // Pizzino walks forward away from the car while the car closes door & drives away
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
        this.nextIdleActionAt = now + 4200;
        this.say('ORA SI BALLA SUL FINALE! ♪', { bg: PALETTE.gold, duration: 2800 });
      }
    }

    renderGtaOutroSketch(ctx, now) {
      const gta = this.gtaOutro;
      if (!gta || !gta.active) return;

      const layout = this.getGtaOutroLayout();
      const s = layout.s;
      const t = this.isReducedMotion() ? 0 : this.elapsed;

      // Ground ketchup pool under Pizzina
      if (gta.ketchupAmount > 0.02) {
        drawKetchupSplat(ctx, gta.pizzinaX, layout.groundY + 1, {
          scale: s * 0.96,
          amount: gta.ketchupAmount,
          t
        });
      }

      // Luxury GTA VI car (draws seated occupants inside until they disembark)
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

      // Ejected Pizzina NPC on the pavement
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

      // Comic bursts for ejection and ketchup splat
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

      // GTA Wanted Stars HUD at top center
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

    markActivity(now = performance.now()) {
      this.lastActivityAt = now;
    }

    wakeIfSleeping(withQuip = true) {
      if (this.mode !== 'sleep') return;
      const now = performance.now();
      this.clearTantrumState();
      this.mode = 'idle';
      this.pose = 'jump';
      this.mood = 'shocked';
      this.costume = this.getBaseCostume();
      this.airVy = 165;
      this.squash = 0.16;
      this.reactionUntil = now + 1400;
      if (withQuip) {
        this.say('EH?! SONO SVEGLIO!', { bg: PALETTE.gold, duration: 1700 });
      }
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

    triggerMattaSpazialeTantrum(now = performance.now()) {
      if (!this.isVisible || this.drag || this.inOutro || document.hidden) return false;
      this.markActivity(now);
      this.wakeIfSleeping(false);
      this.targetX = null;
      this.targetY = null;
      this.onArriveCallback = null;

      this.mode = 'tantrum';
      this.pose = this.isReducedMotion() ? 'point' : 'tantrum';
      this.mood = 'angry';
      this.prop = 'megaphone';
      this.costume = this.getBaseCostume();
      this.sweat = false;
      this.showNotes = false;
      this.flipX = this.x > this.viewportW * 0.55;

      this.hasDoneFirstMattaTantrum = true;
      this.modalClosesSinceTantrum = 0;
      this.nextMattaTantrumEligibleAt = now + 30000 + Math.random() * 14000;
      this.reactionUntil = now + 4800;
      this.nextIdleActionAt = now + 7600 + Math.random() * 3400;
      this.nextTantrumStompAt = now + 120;
      this.nextTantrumParticleAt = now + 140;

      const quip = pickRandom(MATTA_SPAZIALE_QUIPS, this.lastMattaQuip);
      this.lastMattaQuip = quip;
      this.say(quip, { bg: PALETTE.gold, duration: 4600, loud: true });
      this.tantrumBurst = {
        label: pickRandom(MATTA_SPAZIALE_BURSTS),
        bg: PALETTE.coral,
        until: now + 3400
      };

      if (!this.isReducedMotion()) {
        this.airVy = 230;
        this.squash = 0.26;
        this.spawnBurst(18, [PALETTE.coral, PALETTE.gold, '#FFFFFF']);
        this.spawnTantrumNoise();
      }

      this.onProtestSfx?.();
      return true;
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

    spawnSleepZ() {
      if (this.isReducedMotion()) return;
      const s = this.getScale();
      this.particles.push({
        kind: 'zzz',
        x: this.x + 18 * s,
        y: this.y - 44 * s,
        vx: 10 + Math.random() * 8,
        vy: -28 - Math.random() * 12,
        r: 14 * s,
        alpha: 0.95,
        life: 0,
        maxLife: 1.8,
        color: PALETTE.cyan
      });
    }

    walkTo(tx, ty, { speed = 155, pose = 'walk', onArrive = null } = {}) {
      const b = this.getBounds();
      this.targetX = clamp(tx, b.minX, b.maxX);
      this.targetY = clamp(ty, b.minY, b.maxY);
      this.walkSpeed = speed;
      this.walkPose = pose === 'run' ? 'run' : 'walk';
      this.onArriveCallback = typeof onArrive === 'function' ? onArrive : null;
      if (this.mode !== 'grabbed') {
        this.clearTantrumState();
        this.mode = 'walk';
        this.pose = this.walkPose;
        this.sweat = false;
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

    enterOutro({ diamondUnlocked } = {}) {
      this.syncCanvasSize();
      const b = this.getBounds();
      const floorY = clamp(this.getDefaultFloorY(), b.minY, b.maxY);

      if (typeof diamondUnlocked === 'boolean') {
        this.diamondUnlocked = diamondUnlocked;
      }

      this.inOutro = true;
      this.isVisible = true;
      this.isModalOpen = false;
      this.canvas.hidden = false;
      this.hitbox.hidden = false;
      this.canvas.classList.add('is-outro');
      this.hitbox.classList.add('is-outro');
      this.drag = null;
      this.hitbox.classList.remove('is-grabbed');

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

      this.markActivity(now);
      this.syncHitboxGeometry();
      this.startLoop();
    }

    enterStage({ fromOutro = false, diamondUnlocked } = {}) {
      this.syncCanvasSize();
      const b = this.getBounds();
      const floorY = clamp(this.getDefaultFloorY(), b.minY, b.maxY);
      const startFromRight = fromOutro;

      if (typeof diamondUnlocked === 'boolean') {
        this.diamondUnlocked = diamondUnlocked;
      }

      this.inOutro = false;
      this.isVisible = true;
      this.isModalOpen = false;
      this.canvas.hidden = false;
      this.hitbox.hidden = false;
      this.canvas.classList.remove('is-outro');
      this.hitbox.classList.remove('is-outro');
      this.drag = null;
      this.hitbox.classList.remove('is-grabbed');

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

      const destX = clamp(
        startFromRight ? this.viewportW - Math.min(140, this.viewportW * 0.22) : Math.min(140, this.viewportW * 0.22),
        b.minX,
        b.maxX
      );

      if (this.isReducedMotion()) {
        this.x = destX;
        this.y = floorY;
        this.mode = 'idle';
        this.pose = 'wave';
        this.flipX = startFromRight;
        this.say(fromOutro ? 'RIECCOCI!' : 'ECCOMI! SI PARTE!', { bg: PALETTE.gold, duration: 3000 });
      } else {
        this.x = startFromRight ? this.viewportW + 76 : -76;
        this.y = floorY;
        this.flipX = startFromRight;
        this.walkTo(destX, floorY, {
          speed: 205,
          onArrive: () => {
            this.flipX = false;
            this.pose = 'wave';
            this.mood = 'happy';
            this.reactionUntil = performance.now() + 2600;
            this.say(fromOutro ? 'RIECCOCI SULLO STAGE!' : 'ECCOMI! SI PARTE!', {
              bg: PALETTE.gold,
              duration: 3000
            });
          }
        });
      }

      const now = performance.now();
      this.markActivity(now);
      this.modalClosesSinceTantrum = 0;
      this.nextMattaTantrumEligibleAt = now + 12000;
      this.nextIdleActionAt = now + 7000;
      this.syncHitboxGeometry();
      this.startLoop();
    }

    hideForCurtain() {
      this.inOutro = false;
      this.isVisible = false;
      this.drag = null;
      this.clearTantrumState();
      this.sofa = this.createEmptySofaState();
      this.gtaOutro = this.createEmptyGtaOutroState();
      this.detachGlobalDragListeners();
      this.hitbox.classList.remove('is-grabbed', 'is-outro');
      this.canvas.classList.remove('is-outro');
      this.canvas.hidden = true;
      this.hitbox.hidden = true;
      this.particles = [];
      this.stopLoop();
    }

    onCardOpening(category) {
      if (!this.isVisible || this.drag) return;
      const now = performance.now();
      this.markActivity(now);
      this.wakeIfSleeping(false);
      this.clearTantrumState();
      this.mode = 'celebrate';
      this.pose = 'jump';
      this.mood = 'shocked';
      this.costume = this.getBaseCostume();
      this.sweat = false;
      this.airVy = 130;
      const catLabel = truncateLabel(category?.categoryIt || '', 24);
      this.say(catLabel ? `OOOH! ${catLabel}!` : 'OOOH! APRIAMO!', {
        bg: PALETTE.gold,
        duration: 1400
      });
    }

    onSuspenseStart(category) {
      if (!this.isVisible) return;
      const now = performance.now();
      this.markActivity(now);
      this.wakeIfSleeping(false);
      this.isModalOpen = true;
      if (this.drag) return;

      this.clearTantrumState();
      this.mode = 'suspense';
      this.pose = 'suspense';
      this.mood = 'nervous';
      this.costume = this.getBaseCostume();
      this.sweat = true;
      this.showNotes = false;
      this.reactionUntil = now + 4500;

      // Step out of the center reading zone only if the user didn't place him manually recently
      const userRecentlyParked = now - this.lastUserParkedAt < 18000;
      const inCenterBand =
        this.x > this.viewportW * 0.26 &&
        this.x < this.viewportW * 0.74;

      if (!userRecentlyParked && inCenterBand && !this.isReducedMotion()) {
        const b = this.getBounds();
        const goLeft = this.x <= this.viewportW * 0.5;
        const cornerX = goLeft ? b.minX + 18 : b.maxX - 18;
        const floorY = clamp(this.getDefaultFloorY(), b.minY, b.maxY);
        this.walkTo(cornerX, floorY, {
          speed: 235,
          onArrive: () => {
            this.flipX = !goLeft;
            this.mode = 'suspense';
            this.pose = 'suspense';
            this.mood = 'nervous';
            this.sweat = true;
          }
        });
      } else {
        this.flipX = this.x > this.viewportW * 0.5;
      }

      const quip = category?.featured ? 'IL GIOCO DELL\'ANNO?!' : 'RULLO DI TAMBURI...';
      this.say(quip, { bg: PALETTE.gold, duration: 2000 });
    }

    onSuspenseHop(nomineeName, hopIdx) {
      if (!this.isVisible || this.drag) return;
      const now = performance.now();
      this.markActivity(now);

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
        this.say(line, { bg: hopIdx === 7 ? PALETTE.coral : PALETTE.gold, duration: 1100 });
      }
    }

    onWinnerRevealed(
      category,
      {
        withCelebration = true,
        isDefinitiveGoty = false,
        allRevealed = false,
        diamondReady = false
      } = {}
    ) {
      if (!this.isVisible) return;
      const now = performance.now();
      this.markActivity(now);
      this.wakeIfSleeping(false);
      this.isModalOpen = true;

      const wasDiamondUnlocked = this.diamondUnlocked;
      if (diamondReady || isDefinitiveGoty || allRevealed) {
        this.diamondUnlocked = true;
      }
      const justPutOnDiamond = !wasDiamondUnlocked && this.diamondUnlocked;

      if (this.drag) {
        if (this.diamondUnlocked) this.costume = 'diamond';
        return;
      }

      this.targetX = null;
      this.targetY = null;
      this.onArriveCallback = null;
      this.clearTantrumState();
      this.sweat = false;
      this.flipX = this.x > this.viewportW * 0.55;

      const specialReaction = category?.id ? CATEGORY_SPECIAL_REACTIONS[category.id] : null;

      if (!withCelebration) {
        this.mode = 'celebrate';
        this.costume = this.getBaseCostume();
        this.showNotes = false;
        this.reactionUntil = now + 3500;
        if (specialReaction) {
          this.pose = specialReaction.pose;
          this.mood = specialReaction.mood;
          this.say(specialReaction.text, { bg: specialReaction.bg, duration: 4200 });
        } else {
          this.pose = 'wave';
          this.mood = this.diamondUnlocked && (category?.id === 'game-of-the-year' || category?.featured) ? 'stars' : 'happy';
          this.say(
            this.diamondUnlocked && (category?.id === 'game-of-the-year' || category?.featured)
              ? 'GIOCO DELL\'ANNO!! 💎'
              : 'ECCO IL CAMPIONE!',
            { bg: PALETTE.cyan, duration: 2400 }
          );
        }
        return;
      }

      if (specialReaction) {
        this.mode = 'celebrate';
        this.pose = specialReaction.pose;
        this.mood = specialReaction.mood;
        this.costume = this.getBaseCostume();
        this.showNotes = false;
        this.reactionUntil = now + 5800;
        this.nextIdleActionAt = now + 9500;

        if (!this.isReducedMotion()) {
          if (specialReaction.pose === 'jump') {
            this.airVy = 210;
            this.squash = 0.2;
          }
          if (!specialReaction.noBurst) {
            this.spawnBurst(14, [PALETTE.cyan, PALETTE.gold, '#FFFFFF']);
          } else if (justPutOnDiamond) {
            this.spawnBurst(18, ['#FFFFFF', PALETTE.cyan, PALETTE.gold]);
          }
        }

        this.say(specialReaction.text, {
          bg: specialReaction.bg,
          duration: 4600
        });
        return;
      }

      const flavor = resolveCategoryFlavor(category);
      this.mode = 'celebrate';
      this.pose = isDefinitiveGoty ? 'jump' : justPutOnDiamond ? 'jump' : flavor.pose;
      this.mood = isDefinitiveGoty ? 'stars' : justPutOnDiamond ? 'stars' : flavor.mood;
      this.costume = this.diamondUnlocked ? 'diamond' : flavor.costume;
      this.showNotes = Boolean(flavor.notes);
      this.reactionUntil = now + (isDefinitiveGoty || justPutOnDiamond ? 7600 : 6200);
      this.nextIdleActionAt = now + 10000;

      if (!this.isReducedMotion()) {
        this.airVy = isDefinitiveGoty ? 340 : justPutOnDiamond || category?.featured ? 300 : 255;
        this.squash = isDefinitiveGoty || justPutOnDiamond ? 0.28 : 0.25;
        if (isDefinitiveGoty || justPutOnDiamond) {
          this.spawnBurst(30, ['#FFFFFF', PALETTE.cyan, PALETTE.gold]);
        } else {
          this.spawnBurst(category?.featured ? 24 : 16);
        }
      }

      let quip = isDefinitiveGoty
        ? 'GIOCO DELL\'ANNO!! 💎'
        : justPutOnDiamond
          ? 'GIACCA DIAMANTATA PER IL FINALE! 💎'
          : flavor.text;
      if (
        !isDefinitiveGoty &&
        !justPutOnDiamond &&
        !category?.featured &&
        typeof category?.votes === 'number' &&
        typeof category?.totalVotes === 'number' &&
        category.totalVotes > 0 &&
        category.votes / category.totalVotes >= 0.45
      ) {
        quip = 'PLEBISCITO!!';
      } else if (!isDefinitiveGoty && !justPutOnDiamond && category?.winner && Math.random() < 0.45 && !category?.featured) {
        quip = `VIVA ${truncateLabel(category.winner, 20).toUpperCase()}!`;
      }

      this.say(quip, {
        bg: isDefinitiveGoty || justPutOnDiamond || category?.featured ? PALETTE.gold : PALETTE.cyan,
        duration: isDefinitiveGoty || justPutOnDiamond ? 4500 : 3600
      });
    }

    onReplayAudio() {
      if (!this.isVisible || this.drag) return;
      const now = performance.now();
      this.markActivity(now);
      this.wakeIfSleeping(false);
      this.clearTantrumState();
      this.mode = 'celebrate';
      this.pose = 'dance';
      this.mood = 'sing';
      this.costume = this.getBaseCostume();
      this.sweat = false;
      this.showNotes = true;
      this.reactionUntil = now + 4500;
      this.say('ALZA IL VOLUME! ♪', { bg: PALETTE.gold, duration: 2500 });
    }

    onModalClose({
      categoryId = null,
      revealedCount = 0,
      totalCount = 0,
      gotyRevealed = false,
      diamondReady = false
    } = {}) {
      this.isModalOpen = false;
      const allDone = totalCount > 0 && revealedCount >= totalCount && gotyRevealed;
      const reached18 = totalCount > 1 && revealedCount >= totalCount - 1;
      const wasDiamondUnlocked = this.diamondUnlocked;
      if (diamondReady || reached18 || allDone) {
        this.diamondUnlocked = true;
      }
      if (!this.isVisible || this.drag) return;
      const now = performance.now();
      this.markActivity(now);
      this.clearTantrumState();
      this.modalClosesSinceTantrum += 1;
      this.sweat = false;
      this.showNotes = false;
      this.costume = this.getBaseCostume();

      if (allDone) {
        this.mode = 'celebrate';
        this.pose = 'dance';
        this.mood = 'stars';
        this.reactionUntil = now + 5200;
        this.spawnBurst(20, ['#FFFFFF', PALETTE.cyan, PALETTE.gold]);
        this.say('TUTTE SVELATE!! 💎', { bg: PALETTE.gold, duration: 3600 });
      } else if (this.diamondUnlocked && (!wasDiamondUnlocked || !gotyRevealed)) {
        this.mode = 'celebrate';
        this.pose = 'wave';
        this.mood = 'stars';
        this.reactionUntil = now + 4400;
        this.spawnBurst(18, ['#FFFFFF', PALETTE.cyan, PALETTE.gold]);
        this.say('PRONTO PER L\'ULTIMO REVEAL! 💎', { bg: PALETTE.gold, duration: 3600 });
      } else if (gotyRevealed) {
        this.mode = 'celebrate';
        this.pose = 'wave';
        this.mood = 'hype';
        this.reactionUntil = now + 3800;
        this.say('IL GRAN FINALE CI ASPETTA!', { bg: PALETTE.gold, duration: 3200 });
      } else {
        const isBestIndependent = categoryId === 'best-independent';
        const shouldTantrum =
          !document.hidden &&
          ((isBestIndependent &&
            (!this.hasDoneFirstMattaTantrum || now >= this.nextMattaTantrumEligibleAt - 8000)) ||
            (now >= this.nextMattaTantrumEligibleAt &&
              (this.modalClosesSinceTantrum >= 3 || Math.random() < 0.45)));
        if (shouldTantrum && this.triggerMattaSpazialeTantrum(now)) {
          return;
        }
        this.mode = 'idle';
        this.pose = 'wave';
        this.mood = 'happy';
        this.reactionUntil = now + 2200;
        this.nextIdleActionAt = now + 5500;
        this.say(pickRandom(['AVANTI LA PROSSIMA!', 'CHI APRIAMO ORA?', 'AVANTI TUTTA!'], this.lastQuip), {
          bg: '#FFFFFF',
          duration: 2100
        });
      }
    }

    onAudioStateChange({ isShowRunning, isMuted }) {
      if (!this.isVisible || this.drag) return;
      if (this.inOutro && this.gtaOutro?.active) return;
      const now = performance.now();
      this.markActivity(now);
      this.wakeIfSleeping(false);
      this.clearTantrumState();
      if (isMuted) {
        this.mode = 'idle';
        this.pose = 'idle';
        this.mood = 'resigned';
        this.showNotes = false;
        this.reactionUntil = now + 2200;
        this.say('MODALITÀ SILENZIO!', { bg: '#E8E3F5', duration: 2000 });
      } else if (isShowRunning) {
        this.mode = 'celebrate';
        this.pose = 'dance';
        this.mood = 'sing';
        this.showNotes = true;
        this.reactionUntil = now + 3800;
        this.say('ECCO LA SIGLA! ♪', { bg: PALETTE.cyan, duration: 2400 });
      } else {
        this.showNotes = false;
        this.pose = 'idle';
        this.mood = 'happy';
        this.say('PAUSA SIGLA!', { bg: '#FFFFFF', duration: 1800 });
      }
    }

    onRevealAll({ diamondUnlocked = false } = {}) {
      if (diamondUnlocked) {
        this.diamondUnlocked = true;
      }
      if (!this.isVisible || this.drag) return;
      const now = performance.now();
      this.markActivity(now);
      this.wakeIfSleeping(false);
      this.clearTantrumState();
      this.mode = 'celebrate';
      this.pose = 'jump';
      this.mood = this.diamondUnlocked ? 'stars' : 'shocked';
      this.costume = this.getBaseCostume();
      this.sweat = false;
      this.airVy = 260;
      this.reactionUntil = now + 4200;
      this.spawnBurst(24, this.diamondUnlocked ? ['#FFFFFF', PALETTE.cyan, PALETTE.gold] : undefined);
      this.say(this.diamondUnlocked ? 'TUTTI SVELATI!! 💎' : 'TUTTI SVELATI?! WOW!', {
        bg: PALETTE.gold,
        duration: 3200
      });
    }

    onResetAll() {
      this.diamondUnlocked = false;
      if (!this.isVisible || this.drag) return;
      const now = performance.now();
      this.markActivity(now);
      this.wakeIfSleeping(false);
      this.clearTantrumState();
      this.isModalOpen = false;
      this.mode = 'celebrate';
      this.pose = 'idle';
      this.mood = 'dizzy';
      this.costume = 'host';
      this.showNotes = false;
      this.sweat = false;
      this.reactionUntil = now + 2600;
      this.say('RESET! SI RICOMINCIA!', { bg: PALETTE.cyan, duration: 2600 });
    }

    runOutroAutonomy(now) {
      if (this.isReducedMotion()) return;
      const b = this.getBounds();
      const userParkedRecently = now - this.lastUserParkedAt < 15000;
      this.outroStepCount += 1;

      // Alternate between looking at the video screen to comment on the song and dancing
      const cycle = this.outroStepCount % 3;
      if (cycle === 1 || (cycle === 0 && (userParkedRecently || Math.random() >= 0.3))) {
        const videoCenterX = this.getOutroVideoCenterX();
        this.flipX = videoCenterX < this.x;
        this.mode = 'idle';
        this.costume = this.getBaseCostume();
        this.pose = cycle === 1 ? 'point' : 'idle';
        this.mood = cycle === 1 ? 'hype' : 'love';
        this.showNotes = true;
        this.idleActionUntil = now + 4500;
        this.nextIdleActionAt = now + 5400 + Math.random() * 2400;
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
            this.nextIdleActionAt = performance.now() + 4500;
          }
        });
        this.nextIdleActionAt = now + 6800;
        return;
      }

      this.mode = 'celebrate';
      this.costume = this.getBaseCostume();
      this.pose = 'dance';
      this.mood = 'sing';
      this.showNotes = true;
      this.reactionUntil = now + 4000;
      this.nextIdleActionAt = now + 4800 + Math.random() * 2200;
      this.say(pickRandom(OUTRO_DANCE_QUIPS, this.lastQuip), { bg: PALETTE.gold, duration: 2800 });
    }

    runIdleAutonomy(now) {
      if (this.isReducedMotion()) return;
      if (this.inOutro) {
        this.runOutroAutonomy(now);
        return;
      }
      const b = this.getBounds();
      const idleFor = now - this.lastActivityAt;
      const userParkedRecently = now - this.lastUserParkedAt < 15000;

      // Deep idle snooze if nobody touched anything for a while
      if (idleFor > 38000 && !this.isModalOpen) {
        this.mode = 'sleep';
        this.pose = 'sit';
        this.mood = 'sleepy';
        this.costume = this.diamondUnlocked ? 'diamond' : 'none';
        this.showNotes = false;
        this.sweat = false;
        this.nextSleepZAt = now + 600;
        this.nextIdleActionAt = now + 9000;
        if (Math.random() < 0.6) {
          this.say('Zzz...', { bg: '#E8E3F5', duration: 2200 });
        }
        return;
      }

      if (
        !this.isModalOpen &&
        !document.hidden &&
        now >= this.nextMattaTantrumEligibleAt &&
        (!this.hasDoneFirstMattaTantrum ||
          now >= this.nextMattaTantrumEligibleAt + 12000 ||
          Math.random() < 0.55)
      ) {
        if (this.triggerMattaSpazialeTantrum(now)) {
          return;
        }
      }

      const roll = Math.random();

      // Walk across the screen unless the user just manually placed him somewhere
      if (!userParkedRecently && roll < 0.44) {
        let destX;
        let destY;
        if (this.isModalOpen) {
          const leftSide = this.x > this.viewportW * 0.5;
          destX = leftSide
            ? clamp(b.minX + Math.random() * 56, b.minX, b.maxX)
            : clamp(b.maxX - Math.random() * 56, b.minX, b.maxX);
          destY = clamp(this.getDefaultFloorY(), b.minY, b.maxY);
        } else {
          const onLeftHalf = this.x < this.viewportW * 0.5;
          destX = onLeftHalf
            ? lerp(this.viewportW * 0.58, b.maxX, Math.random())
            : lerp(b.minX, this.viewportW * 0.42, Math.random());
          destY = clamp(this.getDefaultFloorY() - Math.random() * 24, b.minY, b.maxY);
        }

        const speed = 115 + Math.random() * 60;
        this.costume = this.getBaseCostume();
        this.mood = 'happy';
        this.showNotes = Math.random() < 0.3;
        this.walkTo(destX, destY, {
          speed,
          onArrive: () => {
            this.pose = Math.random() < 0.45 ? 'sit' : 'idle';
            this.showNotes = false;
            this.nextIdleActionAt = performance.now() + 5500 + Math.random() * 5000;
          }
        });
        if (Math.random() < 0.45) {
          this.say('Faccio due passi...', { bg: '#FFFFFF', duration: 2200 });
        }
        this.nextIdleActionAt = now + 9000;
        return;
      }

      if (roll < 0.66 && !this.diamondUnlocked) {
        const cosplay = pickRandom(IDLE_COSPLAYS);
        this.mode = 'idle';
        this.costume = cosplay.costume;
        this.mood = cosplay.mood;
        this.pose = cosplay.pose;
        this.showNotes = false;
        this.idleActionUntil = now + 4600;
        this.nextIdleActionAt = now + 6800 + Math.random() * 4000;
        this.say(cosplay.text, { bg: PALETTE.gold, duration: 2800 });
        return;
      }

      if (roll < 0.84) {
        this.mode = 'idle';
        this.costume = this.getBaseCostume();
        this.pose = 'dance';
        this.mood = 'sing';
        this.showNotes = true;
        this.idleActionUntil = now + 4200;
        this.nextIdleActionAt = now + 6500 + Math.random() * 3500;
        this.say('♪ PizzArcade Awards! ♪', { bg: PALETTE.cyan, duration: 2600 });
        return;
      }

      this.mode = 'idle';
      this.costume = this.getBaseCostume();
      this.pose = Math.random() < 0.5 ? 'sit' : 'wave';
      this.mood = Math.random() < 0.4 ? 'love' : 'happy';
      this.showNotes = false;
      this.idleActionUntil = now + 4000;
      this.nextIdleActionAt = now + 6500 + Math.random() * 4000;
      this.say(pickRandom(IDLE_CHILL_QUIPS, this.lastQuip), { bg: '#FFFFFF', duration: 2800 });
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

      if (this.mode === 'grabbed' && this.drag) {
        if (!this.drag.moved && now - this.drag.startTime > 240) {
          this.drag.moved = true;
          if (this.gtaOutro?.active) {
            this.cancelGtaOutroSketch();
          }
          this.applyCarryStyle(this.drag.flavor);
          this.say(pickRandom(CARRY_QUIPS[this.drag.flavor], this.lastQuip), {
            bg: this.drag.flavor === 'resigned' ? '#E8E3F5' : PALETTE.gold,
            duration: 2400
          });
        }
        const targetAir = this.drag.pointerType === 'touch' ? 30 : 18;
        this.airHeight = lerp(this.airHeight, targetAir, Math.min(1, dt * 14));
        const targetTilt = clamp(-this.drag.vx * 0.0005, -0.4, 0.4);
        const squirm = this.drag.flavor === 'struggle' ? Math.sin(this.elapsed * 22) * 0.14 : 0;
        this.rot = lerp(this.rot, targetTilt + squirm, Math.min(1, dt * 14));
        this.dangleSwing = lerp(this.dangleSwing, clamp(-this.drag.vx * 0.0014, -1, 1), Math.min(1, dt * 10));
      } else {
        // Vertical air hop & soft landing physics
        if (this.airHeight > 0 || this.airVy > 0) {
          this.airHeight += this.airVy * dt;
          this.airVy -= 980 * dt;
          if (this.airHeight <= 0) {
            this.airHeight = 0;
            this.airVy = 0;
            this.squash = 0.22;
            if (this.mode === 'dropping') {
              this.mode = 'idle';
              this.spawnDust(3);
            }
          }
        }

        // Smooth walking toward target destination
        if (this.targetX !== null && this.targetY !== null) {
          const dx = this.targetX - this.x;
          const dy = this.targetY - this.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 4) {
            this.x = this.targetX;
            this.y = this.targetY;
            this.vx = 0;
            this.vy = 0;
            this.targetX = null;
            this.targetY = null;
            this.rot = lerp(this.rot, 0, Math.min(1, dt * 12));
            const cb = this.onArriveCallback;
            this.onArriveCallback = null;
            if (this.mode === 'walk') {
              this.mode = 'idle';
              this.pose = 'idle';
            }
            if (cb) cb();
          } else {
            const maxSpeed = this.walkSpeed || 155;
            const slowFactor = clamp(dist / 36, 0.28, 1);
            const targetSpeed = maxSpeed * slowFactor;
            const desiredVx = (dx / dist) * targetSpeed;
            const desiredVy = (dy / dist) * targetSpeed;
            this.vx = lerp(this.vx, desiredVx, Math.min(1, dt * 10));
            this.vy = lerp(this.vy, desiredVy, Math.min(1, dt * 10));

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

          if (!this.drag && !this.gtaOutro?.active) {
            if (outroT < 101 || outroT >= 126) {
              this.reactedOutroMattaSlot = false;
            } else if (outroT >= 111.0 && outroT < 116.0 && !this.reactedOutroMattaSlot) {
              this.reactedOutroMattaSlot = true;
              this.targetX = null;
              this.targetY = null;
              this.onArriveCallback = null;
              this.clearTantrumState();
              this.flipX = this.getOutroVideoCenterX() < this.x;
              this.mode = 'celebrate';
              this.pose = 'jump';
              this.mood = 'stars';
              this.costume = this.getBaseCostume();
              this.showNotes = true;
              this.reactionUntil = now + 4200;
              this.nextIdleActionAt = now + 4600;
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
            }
          }
        }

        // Reaction expiry -> settle peacefully back to idle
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

        if (this.mode === 'idle' && this.idleActionUntil > 0 && now > this.idleActionUntil) {
          this.pose = 'idle';
          this.mood = 'happy';
          this.costume = this.getBaseCostume();
          this.showNotes = false;
          this.idleActionUntil = 0;
        }

        if (this.mode === 'sleep' && now > (this.nextSleepZAt || 0)) {
          this.nextSleepZAt = now + 1150;
          this.spawnSleepZ();
        }

        if (
          (this.mode === 'idle' || this.mode === 'sleep') &&
          this.targetX === null &&
          now > this.nextIdleActionAt
        ) {
          this.runIdleAutonomy(now);
        }
      }

      this.updateParticles(dt);
      this.syncHitboxGeometry();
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
        } else if (p.kind === 'zzz') {
          ctx.fillStyle = p.color;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.font = `900 ${Math.round(p.r)}px "Barlow Condensed", sans-serif`;
          ctx.textAlign = 'center';
          ctx.strokeText('Z', p.x, p.y);
          ctx.fillText('Z', p.x, p.y);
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

    drawSpeechBubbleBox(ctx, bubble, anchorX, anchorY, scale, now, { headOffset = 66, maxW = 268 } = {}) {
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
        : (this.viewportW < 520 ? 15 : 17);
      ctx.font = `${isLoud ? 900 : 800} ${fontSize}px "Barlow Condensed", "Source Sans 3", sans-serif`;
      const maxBubbleW = Math.min(isLoud ? 316 : maxW, this.viewportW - 24);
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

      // Tail pointing toward character's mouth/head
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

      // Cover inner stroke seam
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

      // Ground shadow reacts smoothly to height above the floor/ledge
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
          dangleSwing: this.dangleSwing,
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
