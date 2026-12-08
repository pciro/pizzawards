/**
 * PizzArcade Awards 2026 — Post-Show Cartoon Story Clip Engine
 * Renders an elementary, Saturday-morning cartoon story synced to
 * `Pizzarcade Auòrds post show.mp3` (158.448s loop) on an HTML5 2D canvas.
 */
(() => {
  'use strict';

  const OUTRO_DURATION_SEC = 158.448;
  const {
    VIRTUAL_W,
    VIRTUAL_H,
    INK,
    PALETTE,
    clamp,
    lerp,
    easeOutBack,
    roundRectPath,
    strokeAndFill,
    drawStar,
    drawComicBurst,
    drawSpeechBubble,
    drawComicStageBg,
    drawSpeedLines,
    drawMusicNotes,
    drawPizzino,
    drawBuddy,
    drawCrown,
    drawBandit,
    drawTrophy,
    drawGameBadge,
    drawEmptyPizzaBox,
    drawConfetti,
    CartoonClipPlayer
  } = window.PizzArcade.CartoonKit;

  /**
   * Draw cute cartoon parody of Geoff Keighley in suit & sneakers!
   */
  function drawGeoff(ctx, x, y, opts = {}) {
    const { scale = 1, bounce = 0, pose = 'host', t = 0 } = opts;
    ctx.save();
    ctx.translate(x, y - bounce * 10);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.ellipse(0, 62 + bounce * 10, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cool white/cyan sneakers & suit trousers
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-9, 28);
    ctx.lineTo(-11, 56);
    ctx.moveTo(9, 28);
    ctx.lineTo(11, 56);
    ctx.stroke();
    [-12, 12].forEach((sx) => {
      ctx.beginPath();
      ctx.ellipse(sx + 3, 58, 10, 5.5, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, '#FFFFFF', 3);
      ctx.fillStyle = PALETTE.cyan;
      ctx.fillRect(sx - 4, 57, 14, 3);
    });

    // Dark blazer + white shirt V
    roundRectPath(ctx, -22, -6, 44, 42, 12);
    strokeAndFill(ctx, '#1F243D', 4);
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.lineTo(0, 14);
    ctx.closePath();
    strokeAndFill(ctx, '#FFFFFF', 2.5);

    // Arms
    const armY = pose === 'cheer' ? -24 + Math.sin(t * 10) * 6 : pose === 'offer' ? 2 : 12;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, 6);
    ctx.lineTo(-36, armY);
    ctx.moveTo(20, 6);
    ctx.lineTo(pose === 'offer' ? 44 : 36, pose === 'offer' ? -4 : armY);
    ctx.stroke();
    [-36, pose === 'offer' ? 44 : 36].forEach((hx, idx) => {
      ctx.beginPath();
      ctx.arc(hx, idx === 1 && pose === 'offer' ? -4 : armY, 6.5, 0, Math.PI * 2);
      strokeAndFill(ctx, '#FFE0B5', 3);
    });

    // Head + neat swept brown cartoon hair
    ctx.beginPath();
    ctx.arc(0, -26, 21, 0, Math.PI * 2);
    strokeAndFill(ctx, '#FFE0B5', 4);
    ctx.beginPath();
    ctx.arc(0, -32, 22, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(10, -48, -14, -40);
    ctx.closePath();
    strokeAndFill(ctx, '#6D4C3D', 3.5);

    // Eyes & confident grin
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-7, -26, 3, 0, Math.PI * 2);
    ctx.arc(7, -26, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -18, 8, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Mini mic or tiny TGA trophy in hand
    if (pose === 'host') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(36, armY);
      ctx.lineTo(42, armY - 18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(43, armY - 21, 6, 0, Math.PI * 2);
      strokeAndFill(ctx, PALETTE.gold, 2.5);
    } else if (pose === 'offer') {
      drawTrophy(ctx, 48, -28, 0.42, false);
    }

    ctx.restore();
  }

  function drawSatelliteDish(ctx, x, y, t, flipX = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flipX ? -1 : 1, 1);

    // Stand
    roundRectPath(ctx, -18, 22, 36, 22, 5);
    strokeAndFill(ctx, '#2C234D', 3.5);
    // Dish bowl
    ctx.save();
    ctx.rotate(-0.4 + Math.sin(t * 2) * 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, 38, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.closePath();
    strokeAndFill(ctx, '#E2E8F0', 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(30, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(32, 0, 6, 0, Math.PI * 2);
    strokeAndFill(ctx, PALETTE.cyan, 2.5);
    ctx.restore();

    ctx.restore();
  }

  function drawCinemaAudience(ctx, x, y, opts = {}) {
    const { excited = false, t = 0, bounce = 0 } = opts;
    ctx.save();
    ctx.translate(x, y);

    // Cozy wide red cinema sofa
    roundRectPath(ctx, -165, -42, 330, 95, 22);
    strokeAndFill(ctx, '#B83333', 4.5);
    roundRectPath(ctx, -182, -6, 32, 62, 12);
    strokeAndFill(ctx, '#8F2424', 4);
    roundRectPath(ctx, 150, -6, 32, 62, 12);
    strokeAndFill(ctx, '#8F2424', 4);

    const leanY = excited ? -14 - bounce * 8 : 2;
    const mood = excited ? 'stars' : 'idle';
    drawBuddy(ctx, -95, -24 + leanY, { shirt: PALETTE.cyan, scale: 0.85, cheer: excited, t });
    drawPizzino(ctx, 0, -34 + leanY, {
      scale: 0.9,
      pose: excited ? 'jump' : 'sit',
      mood: excited ? 'stars' : 'happy',
      t
    });
    drawBuddy(ctx, 95, -24 + leanY, { shirt: PALETTE.goldDeep, hatColor: PALETTE.coral, scale: 0.85, cheer: excited, t });

    if (excited) {
      // Giant popcorn tub in front!
      roundRectPath(ctx, 28, 8, 42, 46, 6);
      strokeAndFill(ctx, '#FFFFFF', 3);
      ctx.fillStyle = PALETTE.coral;
      ctx.fillRect(36, 10, 9, 42);
      ctx.fillRect(52, 10, 9, 42);
      ctx.beginPath();
      ctx.arc(40, 5, 8, 0, Math.PI * 2);
      ctx.arc(54, 4, 9, 0, Math.PI * 2);
      strokeAndFill(ctx, '#FFF3B0', 2.5);
    }

    ctx.restore();
  }

  function drawPlayingCard(ctx, x, y, rot, bg, label, isMatta = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    roundRectPath(ctx, -12, -16, 24, 32, 4);
    strokeAndFill(ctx, bg, 2.5);
    roundRectPath(ctx, -9, -13, 18, 26, 2.5);
    ctx.strokeStyle = isMatta ? PALETTE.coral : PALETTE.goldDeep;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (isMatta) {
      drawCrown(ctx, 0, -4, 0.24, 0);
    } else {
      ctx.beginPath();
      ctx.arc(0, -4, 5, 0, Math.PI * 2);
      strokeAndFill(ctx, PALETTE.gold, 1.5);
    }
    ctx.fillStyle = INK;
    ctx.font = '900 12px "Barlow Condensed", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 7);
    ctx.restore();
  }

  function drawMattaSpazialeTrailer(ctx, subTime, beat) {
    drawGameBadge(ctx, 0, -98, 'TRAILER #3 • MATTA SPAZIALE 2 - MATTARELLA REVENGE', PALETTE.cyan, 476);

    // Cosmic starfield
    for (let i = 0; i < 16; i++) {
      const sx = -225 + ((i * 61) % 450);
      const sy = -68 + ((i * 37) % 136);
      ctx.fillStyle = i % 3 === 0 ? PALETTE.cyan : i % 2 === 0 ? PALETTE.gold : '#FFFFFF';
      ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(subTime * 3 + i));
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 2) + 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Tiny Earth under threat on upper left
    ctx.save();
    ctx.translate(-196, -34);
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    strokeAndFill(ctx, '#2E86DE', 2.8);
    ctx.fillStyle = '#2ECC71';
    ctx.beginPath();
    ctx.ellipse(-6, -4, 7, 5, 0.3, 0, Math.PI * 2);
    ctx.ellipse(6, 5, 6, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Hovering Alien UFO on upper right
    const ufoY = -44 + Math.sin(subTime * 4) * 5;
    ctx.save();
    ctx.translate(194, ufoY);
    ctx.fillStyle = 'rgba(53, 230, 201, 0.16)';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(12, 8);
    ctx.lineTo(24, 38);
    ctx.lineTo(-24, 38);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -4, 13, Math.PI, 0);
    strokeAndFill(ctx, PALETTE.cyan, 2.5);
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 8, 0, 0, Math.PI * 2);
    strokeAndFill(ctx, '#94A3B8', 2.8);
    ctx.restore();

    // Cosmic green felt 7 e mezzo table
    roundRectPath(ctx, -98, 22, 196, 40, 16);
    strokeAndFill(ctx, '#147A47', 3.5);
    roundRectPath(ctx, -91, 26, 182, 32, 12);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cards on the table: 7 di Denari + Matta (½)
    drawPlayingCard(ctx, -22, 34, -0.14, '#FFF8E6', '7', false);
    drawPlayingCard(ctx, 14, 31, 0.14, PALETTE.gold, '½', true);

    // Left: Cartoon Mattarella (Presidential suit, tricolor pin, silver hair, glasses!)
    const mattaBob = beat.bounce * 5;
    ctx.save();
    ctx.translate(-126, 22 - mattaBob);
    roundRectPath(ctx, -21, -2, 42, 40, 11);
    strokeAndFill(ctx, '#1B2A4A', 3.5);
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(8, -2);
    ctx.lineTo(0, 15);
    ctx.closePath();
    strokeAndFill(ctx, '#FFFFFF', 2);
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(-2.5, 2, 5, 16);
    // Tiny Italian tricolor lapel pin
    ctx.fillStyle = '#2ECC71';
    ctx.fillRect(-15, 7, 3, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-12, 7, 3, 6);
    ctx.fillStyle = '#FF3B30';
    ctx.fillRect(-9, 7, 3, 6);

    // Head + swept silver hair + glasses
    ctx.beginPath();
    ctx.arc(0, -24, 20, 0, Math.PI * 2);
    strokeAndFill(ctx, '#FFE0B5', 3.5);
    ctx.beginPath();
    ctx.arc(0, -30, 21, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(6, -46, -15, -36);
    ctx.closePath();
    strokeAndFill(ctx, '#E2E8F0', 3);

    // Rectangular glasses + determined revenge eyebrows
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(-14, -30, 11, 8);
    ctx.strokeRect(3, -30, 11, 8);
    ctx.beginPath();
    ctx.moveTo(-3, -26);
    ctx.lineTo(3, -26);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-8.5, -26, 2.2, 0, Math.PI * 2);
    ctx.arc(8.5, -26, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, -34);
    ctx.lineTo(-4, -31);
    ctx.moveTo(4, -31);
    ctx.lineTo(14, -34);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -16, 7, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Raised hand holding glowing Matta card
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(19, 6);
    ctx.lineTo(36, -12 + Math.sin(subTime * 8) * 3);
    ctx.stroke();
    drawPlayingCard(ctx, 42, -20 + Math.sin(subTime * 8) * 3, 0.2, PALETTE.gold, '7½', true);
    ctx.restore();

    // Right: Panicking Alien Invader holding busted card!
    const alienBob = Math.sin(subTime * 5 + 1) * 4;
    ctx.save();
    ctx.translate(126, 24 + alienBob);
    roundRectPath(ctx, -20, -2, 40, 38, 12);
    strokeAndFill(ctx, '#4C1D95', 3.5);
    ctx.beginPath();
    ctx.arc(0, 12, 6, 0, Math.PI * 2);
    strokeAndFill(ctx, PALETTE.cyan, 2);

    // Antennae
    [-10, 10].forEach((ax, idx) => {
      const sway = Math.sin(subTime * 8 + idx * 2) * 3;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax, -42);
      ctx.lineTo(ax * 1.4 + sway, -56);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ax * 1.4 + sway, -58, 4.5, 0, Math.PI * 2);
      strokeAndFill(ctx, PALETTE.cyan, 2);
    });

    // Alien green dome head + 3 wide eyes
    ctx.beginPath();
    ctx.ellipse(0, -24, 22, 20, 0, 0, Math.PI * 2);
    strokeAndFill(ctx, '#65E655', 3.5);
    [
      { ex: -10, ey: -24, r: 4.5 },
      { ex: 0, ey: -31, r: 4 },
      { ex: 10, ey: -24, r: 4.5 }
    ].forEach((eye) => {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(eye.ex, eye.ey, eye.r, eye.r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(eye.ex - 1.2, eye.ey - 1.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
    // Shocked O-mouth + sweat drop
    ctx.beginPath();
    ctx.ellipse(0, -13, 4.5, 6, 0, 0, Math.PI * 2);
    strokeAndFill(ctx, '#1E1B4B', 2.2);
    ctx.beginPath();
    ctx.arc(-23, -30, 3.5, 0, Math.PI * 2);
    strokeAndFill(ctx, PALETTE.cyan, 1.5);

    // Busted hand card ('8!')
    drawPlayingCard(ctx, -38, -8, -0.25, '#FEE2E2', '8!', false);
    ctx.restore();

    drawComicBurst(ctx, 0, -28, 42 + beat.pulse * 5, '7 E MEZZO!', PALETTE.gold, -0.06);

    ctx.fillStyle = PALETTE.gold;
    ctx.font = '800 15px "Barlow Condensed", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TEAM PIZZA ORIGINAL • 7½ NELLO SPAZIO', 0, 84);
  }

  function drawFakeTrailerMontage(ctx, x, y, subTime, beat) {
    const slot = Math.floor(subTime / 5.0) % 5;
    ctx.save();
    ctx.translate(x, y);

    // Cinema Screen Frame
    roundRectPath(ctx, -270, -145, 540, 265, 16);
    strokeAndFill(ctx, '#1A1334', 5);
    roundRectPath(ctx, -252, -128, 504, 230, 10);
    const bgColors = ['#2A1228', '#091A32', '#0E1338', '#1C3E2A', '#3B1E12'];
    strokeAndFill(ctx, bgColors[slot], 3.5);

    if (slot === 0) {
      // "PIZZA SOULS IV" — Knight vs Spicy Pepperoni Dragon
      drawGameBadge(ctx, 0, -96, 'TRAILER #1 • PIZZA SOULS IV', PALETTE.coral);
      drawBuddy(ctx, -95, 18, { shirt: '#64748B', hatColor: '#94A3B8', scale: 1.0, bounce: beat.bounce, t: subTime });
      drawPizzino(ctx, 95, 6 - beat.bounce * 12, { scale: 1.05, pose: 'jump', mood: 'hype', costume: 'shinobi', t: subTime });
      drawComicBurst(ctx, 0, -12, 48, 'BONK!', PALETTE.gold, 0.08);
    } else if (slot === 1) {
      // "SPACE CAT 2099"
      drawGameBadge(ctx, 0, -96, 'TRAILER #2 • SPACE CAT 2099', PALETTE.cyan);
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = PALETTE.gold;
        ctx.beginPath();
        ctx.arc(-200 + ((i * 53 + subTime * 60) % 400), -50 + (i % 4) * 35, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(Math.sin(subTime * 3) * 65, 8);
      // Cat astronaut
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      strokeAndFill(ctx, 'rgba(53,230,201,0.28)', 3.5);
      ctx.beginPath();
      ctx.moveTo(-24, -12); ctx.lineTo(-26, -34); ctx.lineTo(-8, -20);
      ctx.closePath();
      strokeAndFill(ctx, PALETTE.gold, 3);
      ctx.beginPath();
      ctx.moveTo(24, -12); ctx.lineTo(26, -34); ctx.lineTo(8, -20);
      ctx.closePath();
      strokeAndFill(ctx, PALETTE.gold, 3);
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      strokeAndFill(ctx, PALETTE.gold, 3);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-8, -2, 3.5, 0, Math.PI * 2);
      ctx.arc(8, -2, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawComicBurst(ctx, 165, -20, 42, 'MIAO!', '#FFFFFF', 0.1);
    } else if (slot === 2) {
      // "MATTA SPAZIALE 2 - MATTARELLA REVENGE" — Team Pizza's real 7 e mezzo vs Alien game!
      drawMattaSpazialeTrailer(ctx, subTime, beat);
    } else if (slot === 3) {
      // "SUPER PIZZA TAXI"
      drawGameBadge(ctx, 0, -96, 'TRAILER #4 • SUPER PIZZA TAXI', PALETTE.gold);
      const tx = -140 + ((subTime * 110) % 280);
      ctx.save();
      ctx.translate(tx, 26);
      roundRectPath(ctx, -64, -18, 128, 42, 12);
      strokeAndFill(ctx, PALETTE.gold, 4);
      ctx.fillStyle = INK;
      ctx.fillRect(-52, 2, 104, 8);
      [-36, 36].forEach((wx) => {
        ctx.beginPath();
        ctx.arc(wx, 24, 15, 0, Math.PI * 2);
        strokeAndFill(ctx, '#181427', 3.5);
      });
      ctx.restore();
      drawComicBurst(ctx, 150, -25, 44, 'BEEP!', PALETTE.coral, -0.08, '#FFFFFF');
    } else {
      // "GRAND THEFT VESPA"
      drawGameBadge(ctx, 0, -96, 'TRAILER #5 • GRAND THEFT VESPA', PALETTE.coral);
      const vx = -130 + ((subTime * 125) % 260);
      drawBandit(ctx, vx, 15, { scale: 0.95, carryingCrown: true, t: subTime });
      drawComicBurst(ctx, -145, -18, 46, 'VRUM!', PALETTE.cyan, -0.1);
    }

    ctx.restore();
  }

  let cachedWorldPremierCubes = null;

  /**
   * Lazily samples the stacked "WORLD / PREMIER" silhouette into deterministic
   * 8-bit pixel cubes so both forward playback and timeline scrubbing match.
   */
  function getWorldPremierCubes() {
    if (cachedWorldPremierCubes) return cachedWorldPremierCubes;

    const sampleW = 192;
    const sampleH = 108;
    const step = 4;
    const off = document.createElement('canvas');
    off.width = sampleW;
    off.height = sampleH;
    const octx = off.getContext('2d');
    if (!octx) {
      cachedWorldPremierCubes = [];
      return cachedWorldPremierCubes;
    }

    octx.fillStyle = '#FFFFFF';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.font = '900 44px "Barlow Condensed", "Segoe UI", sans-serif';
    octx.fillText('WORLD', sampleW / 2, sampleH * 0.31, sampleW - 12);
    octx.fillText('PREMIER', sampleW / 2, sampleH * 0.71, sampleW - 12);

    const data = octx.getImageData(0, 0, sampleW, sampleH).data;
    const palette = [PALETTE.gold, PALETTE.coral, PALETTE.cyan, PALETTE.cheese, '#FFFFFF'];
    const cubes = [];

    for (let gy = 0; gy < sampleH; gy += step) {
      for (let gx = 0; gx < sampleW; gx += step) {
        const idx = ((gy + 1) * sampleW + (gx + 1)) * 4 + 3;
        if (data[idx] > 110) {
          const nx = (gx + step * 0.5 - sampleW / 2) / (sampleW / 2); // -1..1
          const ny = (gy + step * 0.5 - sampleH / 2) / (sampleH / 2); // -1..1
          const hash = Math.abs(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453) % 1;
          const dist = Math.max(0.18, Math.hypot(nx, ny));
          const speed = 110 + Math.pow(hash, 1.3) * 520;
          cubes.push({
            ox: (gx + step * 0.5 - sampleW / 2) * (VIRTUAL_W / sampleW),
            oy: (gy + step * 0.5 - sampleH / 2) * (VIRTUAL_H / sampleH),
            vx: (nx / dist) * speed + (hash - 0.5) * 160,
            vy: (ny / dist) * speed - 160 - hash * 160,
            size: 16 + Math.floor(hash * 9),
            rotSpeed: (hash - 0.5) * 6,
            color: palette[Math.floor(hash * palette.length) % palette.length]
          });
        }
      }
    }

    cachedWorldPremierCubes = cubes;
    return cubes;
  }

  function drawWorldPremierText(ctx, zoom, shakeX, shakeY) {
    ctx.save();
    ctx.translate(VIRTUAL_W / 2 + shakeX, VIRTUAL_H / 2 + shakeY);
    ctx.scale(zoom, zoom);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 118px "Barlow Condensed", "Segoe UI", sans-serif';

    const lines = [
      { text: 'WORLD', y: -56 },
      { text: 'PREMIER', y: 58 }
    ];

    // Retro 8-bit stepped extrusion shadow
    lines.forEach((ln) => {
      ctx.fillStyle = '#130D22';
      ctx.fillText(ln.text, 10, ln.y + 10, 480);
      ctx.fillStyle = PALETTE.coral;
      ctx.fillText(ln.text, 5, ln.y + 5, 480);

      ctx.lineJoin = 'round';
      ctx.lineWidth = 11;
      ctx.strokeStyle = INK;
      ctx.strokeText(ln.text, 0, ln.y, 480);

      const grad = ctx.createLinearGradient(0, ln.y - 45, 0, ln.y + 45);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.45, PALETTE.gold);
      grad.addColorStop(1, PALETTE.coral);
      ctx.fillStyle = grad;
      ctx.fillText(ln.text, 0, ln.y, 480);
    });

    ctx.restore();
  }

  const OUTRO_LYRICS = [
    { t0: 0.0, t1: 6.2, text: 'LEVEL COMPLETE! ♪ Oh-oh-oh... ♪', accent: PALETTE.gold },
    { t0: 6.2, t1: 29.5, text: '♪ Cerimonia conclusa — Pizza finita e premi serviti! ♪', accent: PALETTE.cyan },
    { t0: 29.5, t1: 37.2, text: 'I premi quelli veri li abbiam già consegnati,', accent: PALETTE.gold },
    { t0: 37.2, t1: 45.2, text: 'I giusti vincitori qui sono incoronati!', accent: PALETTE.gold },
    { t0: 45.2, t1: 52.5, text: 'Ma adesso siamo buoni, passiamo la parola', accent: PALETTE.cyan },
    { t0: 52.5, t1: 63.0, text: 'A Geoff che in America fa la sua festicciola!', accent: PALETTE.coral },
    { t0: 63.0, t1: 67.2, text: 'PizzArcade Awards! Lo show vero finisce qua!', accent: PALETTE.gold },
    { t0: 67.2, t1: 72.5, text: 'Adesso tocca a Geoff con i suoi TGA!', accent: PALETTE.cyan },
    { t0: 72.5, t1: 84.0, text: 'Dei suoi premi non ci importa, lo sanno tutti ormai...', accent: PALETTE.coral },
    { t0: 84.0, t1: 95.6, text: 'Noi lo guardiamo solo per i trailer che ci dà!', accent: PALETTE.gold },
    { t0: 95.6, t1: 101.0, text: '★ WORLD PREMIERE! ★', accent: PALETTE.coral },
    { t0: 101.0, t1: 126.0, text: '♪ Carrellata di World Premiere sui maxischermi! ♪', accent: PALETTE.cyan },
    { t0: 126.0, t1: 131.5, text: 'Linea allo studio di Los Angeles!', accent: PALETTE.gold },
    { t0: 131.5, t1: 138.0, text: 'Dai Geoff, stupiscici coi tuoi trailer!', accent: PALETTE.coral },
    { t0: 138.0, t1: 147.0, text: 'Grazie a tutti, ci vediamo al prossimo anno!', accent: PALETTE.cyan },
    { t0: 147.0, t1: 159.0, text: '♪ Oh-oh-oh... Ci vediamo alla prossima edizione! ♪', accent: PALETTE.gold }
  ];

  const OUTRO_SCENES = [
    {
      id: 'level-complete',
      label: '01 • Level Complete!',
      start: 0.0,
      end: 6.2,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#241448', '#0D081D', {
          sunburst: true,
          floorColor: '#1B1136',
          floorY: 405,
          stars: true,
          spotlights: true,
          t: s.time
        });
        drawConfetti(ctx, s.time, 26);
        const pop = easeOutBack(s.localTime / 0.7);
        ctx.save();
        ctx.translate(VIRTUAL_W / 2, 118);
        ctx.scale(pop, pop);
        ctx.rotate(-0.025);
        roundRectPath(ctx, -205, -38, 410, 76, 18);
        strokeAndFill(ctx, PALETTE.gold, 5);
        ctx.fillStyle = INK;
        ctx.font = '900 40px "Barlow Condensed", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LEVEL COMPLETE!', 0, 2, 376);
        ctx.restore();
        drawEmptyPizzaBox(ctx, 645, 368, 1.12);
        drawPizzino(ctx, 355, 315 - s.beat.bounce * 24, {
          scale: 1.28,
          pose: 'jump',
          mood: 'sing',
          costume: 'host',
          t: s.time
        });
      }
    },
    {
      id: 'post-relax',
      label: '02 • Pizza Finita & Relax',
      start: 6.2,
      end: 29.5,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#1A133B', '#0E0A20', {
          floorColor: '#1E153D',
          floorY: 405,
          stars: true,
          t: s.time
        });
        drawMusicNotes(ctx, 480, 170, s.time, 4);
        drawEmptyPizzaBox(ctx, 480, 368, 1.22);
        drawBuddy(ctx, 215, 345, { shirt: PALETTE.cyan, bounce: s.beat.bounce, cheer: true, t: s.time });
        drawPizzino(ctx, 480, 282 - s.beat.bounce * 12, {
          scale: 1.15,
          pose: 'wave',
          mood: 'happy',
          costume: 'host',
          t: s.time
        });
        drawBuddy(ctx, 745, 345, { shirt: PALETTE.coral, hatColor: PALETTE.gold, bounce: 1 - s.beat.bounce, cheer: true, t: s.time });
        if (s.localTime > 8 && s.localTime < 18) {
          drawSpeechBubble(ctx, 480, 155, 'CHE PIZZA BUONA!', { bg: PALETTE.gold });
        } else if (s.localTime >= 18) {
          drawSpeechBubble(ctx, 480, 155, 'ORA TOCCA AL POST-SHOW!', { bg: PALETTE.cyan });
        }
      }
    },
    {
      id: 'real-awards',
      label: '03 • I Premi Quelli Veri',
      start: 29.5,
      end: 37.2,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#261447', '#10091F', {
          sunburst: true,
          floorColor: '#1C1338',
          floorY: 405,
          spotlights: true,
          t: s.time
        });
        drawConfetti(ctx, s.time, 18);
        drawTrophy(ctx, 240, 320 - s.beat.bounce * 8, 1.1, true);
        drawPizzino(ctx, 480, 315 - s.beat.bounce * 16, {
          scale: 1.22,
          pose: 'point',
          mood: 'happy',
          costume: 'host',
          t: s.time
        });
        drawTrophy(ctx, 720, 320 - s.beat.bounce * 8, 1.1, true);
        drawSpeechBubble(ctx, 480, 175, 'TUTTI CONSEGNATI!', { bg: PALETTE.gold });
      }
    },
    {
      id: 'crowned',
      label: '04 • Vincitori Incoronati',
      start: 37.2,
      end: 45.2,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#2C1752', '#110A24', {
          sunburst: true,
          floorColor: '#1E143B',
          floorY: 405,
          spotlights: true,
          stars: true,
          t: s.time
        });
        const crownY = lerp(70, 210, clamp(s.localTime / 2.2, 0, 1));
        drawTrophy(ctx, VIRTUAL_W / 2, 315, 1.5, true);
        drawCrown(ctx, VIRTUAL_W / 2, crownY, 1.15, Math.sin(s.time * 3) * 0.05);
        drawPizzino(ctx, 250, 325 - s.beat.bounce * 12, { scale: 1.08, pose: 'wave', mood: 'love', t: s.time });
        drawBuddy(ctx, 710, 345, { shirt: PALETTE.cyan, hatColor: PALETTE.gold, bounce: s.beat.bounce, cheer: true, prop: 'vote', t: s.time });
      }
    },
    {
      id: 'pass-word',
      label: '05 • Adesso Siamo Buoni...',
      start: 45.2,
      end: 52.5,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#1A2447', '#0D1024', { floorColor: '#181E3B', floorY: 405, stars: true, t: s.time });
        drawPizzino(ctx, 355, 318 - s.beat.bounce * 12, {
          scale: 1.24,
          pose: 'point',
          mood: 'happy',
          costume: 'angel',
          t: s.time
        });
        // Passing giant broadcast microphone rightward
        ctx.save();
        ctx.translate(540 + Math.sin(s.time * 5) * 16, 280);
        ctx.rotate(0.45);
        roundRectPath(ctx, -10, -8, 20, 72, 6);
        strokeAndFill(ctx, '#334155', 3.5);
        ctx.beginPath();
        ctx.arc(0, -18, 22, 0, Math.PI * 2);
        strokeAndFill(ctx, PALETTE.gold, 3.5);
        ctx.restore();
        drawSpeechBubble(ctx, 640, 175, 'SIAMO BUONI OGGI!', { bg: PALETTE.cyan });
      }
    },
    {
      id: 'geoff-america',
      label: '06 • Geoff in America!',
      start: 52.5,
      end: 63.0,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#FF9E5E', '#452052', { floorColor: '#2B1B3B', floorY: 405, t: s.time });
        drawGameBadge(ctx, 480, 68, 'AMERICA • FESTICCIOLA USA', PALETTE.gold);

        // Palm tree doodle on right
        ctx.strokeStyle = INK;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(785, 405);
        ctx.quadraticCurveTo(765, 290, 795, 205);
        ctx.stroke();
        [-0.8, -0.2, 0.4, 1.0].forEach((a) => {
          ctx.save();
          ctx.translate(795, 205);
          ctx.rotate(a);
          ctx.beginPath();
          ctx.ellipse(34, 0, 36, 10, 0, 0, Math.PI * 2);
          strokeAndFill(ctx, '#2ECC71', 3);
          ctx.restore();
        });

        // Cute party balloon & tiny banner
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(310, 240);
        ctx.lineTo(310, 340);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(310, 222, 22, 28, 0, 0, Math.PI * 2);
        strokeAndFill(ctx, PALETTE.coral, 3.5);

        drawGeoff(ctx, 485, 338, { scale: 1.32, bounce: s.beat.bounce, pose: 'cheer', t: s.time });
        drawSpeechBubble(ctx, 635, 195, 'PARTY TIME!', { bg: '#FFFFFF' });
      }
    },
    {
      id: 'geoff-tga',
      label: '07 • Tocca a Geoff coi TGA!',
      start: 63.0,
      end: 72.5,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#161433', '#090817', {
          sunburst: true,
          floorColor: '#1E1A3D',
          floorY: 405,
          spotlights: true,
          t: s.time
        });
        if (s.localTime < 4.4) {
          // PizzArcade true show curtain closing badge
          drawEmptyPizzaBox(ctx, 275, 368, 1.05);
          drawPizzino(ctx, 275, 285, { scale: 1.08, pose: 'wave', mood: 'happy', costume: 'host', t: s.time });
          drawComicBurst(ctx, 635, 220, 88, 'FINE SHOW!', PALETTE.gold, 0.05);
        } else {
          // Geoff at tiny TGA podium!
          roundRectPath(ctx, 405, 315, 150, 92, 10);
          strokeAndFill(ctx, '#28224A', 4);
          ctx.fillStyle = PALETTE.gold;
          ctx.font = '900 28px "Barlow Condensed", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('TGA', 480, 370);
          drawGeoff(ctx, 480, 278, { scale: 1.24, bounce: s.beat.bounce, pose: 'host', t: s.time });
          drawSpeechBubble(ctx, 665, 185, 'ECCO I TGA!', { bg: PALETTE.cyan });
        }
      }
    },
    {
      id: 'dont-care-awards',
      label: '08 • Dei Premi Non Ci Importa...',
      start: 72.5,
      end: 84.0,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#1D1438', '#0D081C', { floorColor: '#17102E', floorY: 410, t: s.time });
        drawGeoff(ctx, 210, 338, { scale: 1.2, bounce: s.beat.bounce, pose: 'offer', t: s.time });
        drawSpeechBubble(ctx, 210, 185, 'VUOI UN PREMIO?', { bg: '#FFFFFF' });
        drawCinemaAudience(ctx, 635, 345, { excited: false, t: s.time, bounce: s.beat.bounce });
        drawSpeechBubble(ctx, 635, 185, 'NAH... VOGLIAMO I TRAILER!', { bg: PALETTE.gold, maxWidth: 280 });
      }
    },
    {
      id: 'only-trailers',
      label: '09 • Solo per i Trailer!',
      start: 84.0,
      end: 95.6,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#261142', '#0D071B', {
          sunburst: true,
          floorColor: '#1B1034',
          floorY: 410,
          stars: true,
          t: s.time
        });
        drawSpeedLines(ctx, s.time, 'rgba(255, 214, 112, 0.32)');
        drawCinemaAudience(ctx, 480, 355, { excited: true, t: s.time, bounce: s.beat.bounce });
        drawComicBurst(ctx, 480, 138, 86 + s.beat.pulse * 12, 'TRAILER!!', PALETTE.coral, -0.05, '#FFFFFF');
      }
    },
    {
      id: 'world-premiere',
      label: '10 • WORLD PREMIER!',
      start: 95.6,
      end: 101.0,
      draw(ctx, s) {
        const BOOM_AT = 2.3;
        drawComicStageBg(ctx, '#380E1E', '#0B0614', {
          sunburst: true,
          sunburstColor: 'rgba(255, 91, 61, 0.22)',
          floorColor: null,
          stars: true,
          t: s.time
        });
        drawSpeedLines(ctx, s.time, 'rgba(255, 214, 112, 0.45)');

        if (s.localTime < BOOM_AT) {
          // Phase 1: Full-screen "WORLD PREMIER" rushing toward the camera!
          const p = clamp(s.localTime / BOOM_AT, 0, 1);
          const zoom = lerp(0.24, 1.85, Math.pow(p, 1.65));
          const rumble = !s.reducedMotion && p > 0.65 ? (p - 0.65) * 26 : 0;
          const sx = rumble ? Math.sin(s.time * 55) * rumble : 0;
          const sy = rumble ? Math.cos(s.time * 47) * rumble : 0;

          // Warp lines radiating from screen center
          ctx.save();
          ctx.translate(VIRTUAL_W / 2, VIRTUAL_H / 2);
          ctx.strokeStyle = 'rgba(53, 230, 201, 0.35)';
          ctx.lineWidth = 3;
          for (let r = 0; r < 16; r++) {
            const ang = (r * Math.PI * 2) / 16;
            const inner = 70 + p * 120;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
            ctx.lineTo(Math.cos(ang) * 580, Math.sin(ang) * 580);
            ctx.stroke();
          }
          ctx.restore();

          drawWorldPremierText(ctx, zoom, sx, sy);
        } else {
          // Phase 2: Shatter into chunky 8-bit pixel cubes!
          const et = s.localTime - BOOM_AT;

          // Cheering Pizzino & buddy behind the 8-bit cube shower
          drawPizzino(ctx, 225, 345 - s.beat.bounce * 18, { scale: 1.0, pose: 'jump', mood: 'stars', t: s.time });
          drawBuddy(ctx, 735, 360, { shirt: PALETTE.cyan, bounce: s.beat.bounce, cheer: true, t: s.time });

          if (s.reducedMotion) {
            drawWorldPremierText(ctx, 1.15, 0, 0);
          } else {
            // Expanding 8-bit square shockwave
            if (et < 0.75) {
              const ringR = 90 + et * 760;
              ctx.save();
              ctx.globalAlpha = clamp(1 - et / 0.75, 0, 1);
              ctx.strokeStyle = PALETTE.gold;
              ctx.lineWidth = 10;
              ctx.strokeRect(
                VIRTUAL_W / 2 - ringR,
                VIRTUAL_H / 2 - ringR * 0.62,
                ringR * 2,
                ringR * 1.24
              );
              ctx.restore();
            }

            // Render deterministic 8-bit cubes flying from the letters!
            const cubes = getWorldPremierCubes();
            const grav = 380;
            for (let i = 0; i < cubes.length; i++) {
              const c = cubes[i];
              const cx = VIRTUAL_W / 2 + c.ox * 0.88 + c.vx * et;
              const cy = VIRTUAL_H / 2 + c.oy * 0.88 + c.vy * et + 0.5 * grav * et * et;
              if (cx < -40 || cx > VIRTUAL_W + 40 || cy > VIRTUAL_H + 40) continue;

              const alpha = clamp(1 - Math.max(0, et - 1.9) / 1.2, 0, 1);
              if (alpha <= 0.02) continue;

              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.translate(cx, cy);
              ctx.rotate(c.rotSpeed * et);
              const half = c.size / 2;
              ctx.fillStyle = INK;
              ctx.fillRect(-half - 2, -half - 2, c.size + 4, c.size + 4);
              ctx.fillStyle = c.color;
              ctx.fillRect(-half, -half, c.size, c.size);
              // Crisp 8-bit bevel highlight
              ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
              ctx.fillRect(-half, -half, c.size, Math.max(3, Math.floor(c.size * 0.25)));
              ctx.restore();
            }

            // Initial boom flash
            if (et < 0.22) {
              ctx.fillStyle = `rgba(255, 245, 210, ${((1 - et / 0.22) * 0.75).toFixed(2)})`;
              ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
            }
          }
        }
      }
    },
    {
      id: 'trailer-marathon',
      label: '11 • Maratona World Premiere!',
      start: 101.0,
      end: 126.0,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#120C28', '#090616', { stars: true, floorColor: '#181132', floorY: 420, t: s.time });
        drawFakeTrailerMontage(ctx, VIRTUAL_W / 2, 200, s.localTime, s.beat);
        drawPizzino(ctx, 185, 360 - s.beat.bounce * 12, { scale: 0.92, pose: 'jump', mood: 'stars', t: s.time });
        drawBuddy(ctx, 775, 370, { shirt: PALETTE.goldDeep, hatColor: PALETTE.coral, scale: 0.9, bounce: s.beat.bounce, cheer: true, t: s.time });
      }
    },
    {
      id: 'line-to-la',
      label: '12 • Linea a Los Angeles!',
      start: 126.0,
      end: 131.5,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#141B3E', '#0B0E24', { stars: true, floorColor: '#151A36', floorY: 405, t: s.time });
        drawGameBadge(ctx, 215, 84, 'PIZZARCADE • ITALIA', PALETTE.gold);
        drawGameBadge(ctx, 745, 84, 'LOS ANGELES • USA', PALETTE.cyan);

        drawSatelliteDish(ctx, 215, 365, s.time, false);
        drawSatelliteDish(ctx, 745, 365, s.time, true);

        // Bouncing signal dot flying Italia -> LA!
        const sigX = lerp(255, 705, (s.time * 0.85) % 1);
        const sigY = 250 - Math.sin(((s.time * 0.85) % 1) * Math.PI) * 95;
        ctx.strokeStyle = 'rgba(53, 230, 201, 0.45)';
        ctx.setLineDash([8, 8]);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(255, 250);
        ctx.quadraticCurveTo(480, 120, 705, 250);
        ctx.stroke();
        ctx.setLineDash([]);
        drawStar(ctx, sigX, sigY, 6, 18, 9, PALETTE.gold, 2.5);

        drawPizzino(ctx, 125, 335, { scale: 0.9, pose: 'wave', mood: 'happy', t: s.time });
        drawGeoff(ctx, 845, 342, { scale: 1.0, bounce: s.beat.bounce, pose: 'host', t: s.time });
      }
    },
    {
      id: 'amaze-us-geoff',
      label: '13 • Dai Geoff, Stupiscici!',
      start: 131.5,
      end: 138.0,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#291547', '#110A22', {
          sunburst: true,
          floorColor: '#1D1438',
          floorY: 405,
          spotlights: true,
          t: s.time
        });
        drawGeoff(ctx, 370, 330, { scale: 1.3, bounce: s.beat.bounce, pose: 'cheer', t: s.time });
        drawPizzino(ctx, 640, 322 - s.beat.bounce * 14, { scale: 1.15, pose: 'point', flipX: true, mood: 'stars', t: s.time });
        drawComicBurst(ctx, 210, 185, 64, 'WOW!', PALETTE.cyan, -0.1);
        drawSpeechBubble(ctx, 640, 175, 'STUPISCICI GEOFF!', { bg: PALETTE.gold });
      }
    },
    {
      id: 'see-you-next-year',
      label: '14 • Al Prossimo Anno!',
      start: 138.0,
      end: 147.0,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#22154A', '#0D081D', {
          sunburst: true,
          floorColor: '#1A1136',
          floorY: 405,
          stars: true,
          spotlights: true,
          t: s.time
        });
        drawConfetti(ctx, s.time, 20);
        // Cute calendar flipping 2026 -> 2027!
        ctx.save();
        ctx.translate(745, 225);
        roundRectPath(ctx, -64, -52, 128, 108, 12);
        strokeAndFill(ctx, '#FFFFFF', 4);
        roundRectPath(ctx, -64, -52, 128, 32, 12);
        strokeAndFill(ctx, PALETTE.coral, 4);
        ctx.fillStyle = INK;
        ctx.font = '900 40px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.localTime > 4.2 ? '2027!' : '2026', 0, 30);
        ctx.restore();

        drawBuddy(ctx, 210, 345, { shirt: PALETTE.cyan, bounce: s.beat.bounce, cheer: true, prop: 'slice', t: s.time });
        drawPizzino(ctx, 430, 315 - s.beat.bounce * 18, { scale: 1.24, pose: 'wave', mood: 'love', costume: 'host', t: s.time });
        drawSpeechBubble(ctx, 430, 165, 'GRAZIE A TUTTI!!', { bg: PALETTE.gold });
      }
    },
    {
      id: 'outro-finale',
      label: '15 • Sipario & Arrivederci!',
      start: 147.0,
      end: OUTRO_DURATION_SEC + 1,
      draw(ctx, s) {
        drawComicStageBg(ctx, '#2A144C', '#0A0616', {
          sunburst: true,
          floorColor: '#1A1134',
          floorY: 405,
          stars: true,
          spotlights: true,
          t: s.time
        });
        [
          { x: 185, y: 140, color: PALETTE.gold },
          { x: 775, y: 130, color: PALETTE.cyan },
          { x: 480, y: 105, color: PALETTE.coral }
        ].forEach((fw, idx) => {
          drawStar(ctx, fw.x, fw.y, 10, 42 + Math.sin(s.time * 5 + idx) * 10, 15, fw.color, 3);
        });

        drawEmptyPizzaBox(ctx, 595, 368, 1.15);
        drawBuddy(ctx, 210, 345, { shirt: PALETTE.coral, hatColor: PALETTE.gold, bounce: s.beat.bounce, cheer: true, t: s.time });
        drawBuddy(ctx, 765, 345, { shirt: PALETTE.cyan, bounce: s.beat.bounce, cheer: true, t: s.time });
        drawPizzino(ctx, 415, 312 - s.beat.bounce * 18, {
          scale: 1.28,
          pose: 'wave',
          mood: 'happy',
          costume: 'host',
          t: s.time
        });
        ctx.save();
        ctx.translate(VIRTUAL_W / 2, 130);
        roundRectPath(ctx, -235, -36, 470, 72, 18);
        strokeAndFill(ctx, PALETTE.gold, 4.5);
        ctx.fillStyle = INK;
        ctx.font = '900 38px "Barlow Condensed", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ARRIVEDERCI AL 2027!', 0, 2, 430);
        ctx.restore();
      }
    }
  ];

  class PostShowClipPlayer extends CartoonClipPlayer {
    constructor(options) {
      super({
        ...options,
        storyDuration: OUTRO_DURATION_SEC,
        bpm: 128,
        scenes: OUTRO_SCENES,
        lyricCues: OUTRO_LYRICS
      });
    }
  }

  window.PizzArcade = window.PizzArcade || {};
  window.PizzArcade.OUTRO_DURATION_SEC = OUTRO_DURATION_SEC;
  window.PizzArcade.PostShowClipPlayer = PostShowClipPlayer;
})();
