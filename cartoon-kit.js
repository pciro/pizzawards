/**
 * PizzArcade Awards 2026 — Shared Cartoon Clip Drawing Toolkit & Synced Player
 * Reusable Saturday-morning cartoon primitives (ink outlines, Pizzino mascot,
 * buddies, trophies, comic bursts, speech bubbles) and frame loop shared by
 * Pre-Show and Post-Show story clips.
 */
(() => {
  'use strict';

  const VIRTUAL_W = 960;
  const VIRTUAL_H = 540;
  const INK = '#130D22';

  const PALETTE = {
    gold: '#FFD670',
    goldDeep: '#E5B85C',
    coral: '#FF5B3D',
    cyan: '#35E6C9',
    cream: '#FFF5DF',
    crust: '#E3973B',
    crustLight: '#F8BA5C',
    cheese: '#FFC93C',
    cheeseLight: '#FFE57F',
    night: '#140F28',
    nightDeep: '#0B0816',
    plum: '#2A1D4B',
    white: '#FFFFFF'
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
  }

  function easeOutBack(t) {
    const x = clamp(t, 0, 1);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function getBeatMetrics(timeSec, bpm, reducedMotion) {
    if (reducedMotion) {
      return { beatIndex: 0, phase: 0, bounce: 0, pulse: 0 };
    }
    const beatSec = 60 / (bpm || 132);
    const beats = Math.max(0, timeSec) / beatSec;
    const phase = beats % 1;
    const bounce = Math.abs(Math.sin(phase * Math.PI));
    const pulse = Math.pow(1 - phase, 2.2);
    return { beatIndex: Math.floor(beats), phase, bounce, pulse };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function strokeAndFill(ctx, fillStyle, lineWidth = 4) {
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (lineWidth > 0) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  function drawStar(ctx, cx, cy, spikes, outerR, innerR, fillStyle, lineWidth = 3) {
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / spikes - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    strokeAndFill(ctx, fillStyle, lineWidth);
  }

  function drawComicBurst(ctx, x, y, r, label, fill = PALETTE.gold, rot = -0.06, textColor = INK) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    drawStar(ctx, 0, 0, 12, r, r * 0.72, fill, 4);
    ctx.fillStyle = textColor;
    const maxTextW = r * 1.24;
    let fontSize = Math.round(r * 0.34);
    ctx.font = `900 ${fontSize}px "Barlow Condensed", "Segoe UI", sans-serif`;
    const measured = ctx.measureText(label).width;
    if (measured > maxTextW && measured > 0) {
      fontSize = Math.max(14, Math.floor(fontSize * (maxTextW / measured)));
      ctx.font = `900 ${fontSize}px "Barlow Condensed", "Segoe UI", sans-serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 2, maxTextW);
    ctx.restore();
  }

  function drawSpeechBubble(ctx, x, y, text, { tailDir = 'down', bg = '#FFFFFF', maxWidth = 260, fontSize = 22 } = {}) {
    ctx.save();
    ctx.font = `800 ${fontSize}px "Barlow Condensed", "Segoe UI", sans-serif`;
    const metrics = ctx.measureText(text);
    const w = clamp(metrics.width + 32, 92, maxWidth);
    const h = fontSize + 20;
    const bx = x - w / 2;
    const by = y - h / 2;

    roundRectPath(ctx, bx, by, w, h, 14);
    strokeAndFill(ctx, bg, 3.5);

    ctx.beginPath();
    if (tailDir === 'down') {
      ctx.moveTo(x - 10, by + h - 2);
      ctx.lineTo(x, by + h + 14);
      ctx.lineTo(x + 12, by + h - 2);
    } else if (tailDir === 'left') {
      ctx.moveTo(bx + 2, y - 8);
      ctx.lineTo(bx - 16, y + 2);
      ctx.lineTo(bx + 2, y + 10);
    } else if (tailDir === 'right') {
      ctx.moveTo(bx + w - 2, y - 8);
      ctx.lineTo(bx + w + 16, y + 2);
      ctx.lineTo(bx + w - 2, y + 10);
    }
    ctx.closePath();
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.fillStyle = bg;
    ctx.fillRect(bx + 4, by + 4, w - 8, h - 8);

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1, w - 20);
    ctx.restore();
  }

  function drawComicStageBg(ctx, bgTop, bgBottom, options = {}) {
    const {
      sunburst = false,
      sunburstColor = 'rgba(255,255,255,0.06)',
      grid = false,
      floorColor = '#21183D',
      floorY = 415,
      stars = false,
      t = 0,
      spotlights = false
    } = options;

    const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_H);
    grad.addColorStop(0, bgTop);
    grad.addColorStop(1, bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    if (sunburst) {
      ctx.save();
      ctx.translate(VIRTUAL_W * 0.5, VIRTUAL_H * 0.48);
      ctx.rotate(t * 0.12);
      ctx.fillStyle = sunburstColor;
      const rays = 14;
      for (let i = 0; i < rays; i++) {
        const a0 = (i * Math.PI * 2) / rays;
        const a1 = a0 + Math.PI / rays;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a0) * 760, Math.sin(a0) * 760);
        ctx.lineTo(Math.cos(a1) * 760, Math.sin(a1) * 760);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (stars) {
      for (let i = 0; i < 28; i++) {
        const sx = ((i * 197 + 43) % (VIRTUAL_W - 40)) + 20;
        const sy = ((i * 113 + 29) % ((floorY || VIRTUAL_H) - 60)) + 20;
        const tw = 0.55 + 0.45 * Math.sin(t * 3.5 + i);
        ctx.fillStyle = i % 3 === 0 ? PALETTE.cyan : PALETTE.gold;
        ctx.globalAlpha = tw;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    if (spotlights) {
      ctx.save();
      const sweep1 = Math.sin(t * 1.4) * 0.16;
      const sweep2 = Math.cos(t * 1.1) * 0.16;
      [
        { x: 180, angle: 0.25 + sweep1, color: 'rgba(255, 214, 112, 0.16)' },
        { x: VIRTUAL_W - 180, angle: -0.25 + sweep2, color: 'rgba(53, 230, 201, 0.14)' }
      ].forEach((beam) => {
        ctx.save();
        ctx.translate(beam.x, -20);
        ctx.rotate(beam.angle);
        ctx.fillStyle = beam.color;
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.lineTo(24, 0);
        ctx.lineTo(175, 580);
        ctx.lineTo(-175, 580);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
    }

    if (floorColor) {
      ctx.fillStyle = floorColor;
      ctx.fillRect(0, floorY, VIRTUAL_W, VIRTUAL_H - floorY);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(VIRTUAL_W, floorY);
      ctx.stroke();
    }

    if (grid && floorColor) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, floorY, VIRTUAL_W, VIRTUAL_H - floorY);
      ctx.clip();
      ctx.strokeStyle = 'rgba(53, 230, 201, 0.34)';
      ctx.lineWidth = 2;
      const horizonX = VIRTUAL_W / 2;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(horizonX + i * 32, floorY);
        ctx.lineTo(horizonX + i * 130, VIRTUAL_H);
        ctx.stroke();
      }
      const speed = (t * 90) % 28;
      for (let y = floorY + speed; y < VIRTUAL_H; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(VIRTUAL_W, y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawSpeedLines(ctx, t, color = 'rgba(255,255,255,0.35)') {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const y = 45 + ((i * 39) % 390);
      const len = 70 + (i % 4) * 45;
      const x = VIRTUAL_W - (((t * 780 + i * 190) % (VIRTUAL_W + 240)) - 120);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMusicNotes(ctx, x, y, t, count = 3) {
    ctx.save();
    const colors = [PALETTE.gold, PALETTE.cyan, PALETTE.coral];
    for (let i = 0; i < count; i++) {
      const phase = (t * 1.4 + i * 0.37) % 1;
      const nx = x + Math.sin(phase * Math.PI * 2 + i) * 18 + (i - 1) * 26;
      const ny = y - phase * 54;
      ctx.globalAlpha = Math.sin(phase * Math.PI);
      ctx.fillStyle = colors[i % colors.length];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(nx, ny, 7, 5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(nx + 5, ny - 2);
      ctx.lineTo(nx + 5, ny - 22);
      ctx.lineTo(nx + 14, ny - 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPizzino(ctx, x, y, opts = {}) {
    const {
      scale = 1,
      rot = 0,
      squash = 0,
      pose = 'idle',
      mood = 'happy',
      costume = 'none',
      variant = 'classic',
      prop = 'none',
      t = 0,
      flipX = false,
      walkPhase = null,
      dangleSwing = 0,
      shadowY = 74,
      shadowScale = 1,
      shadowAlpha = 0.28,
      sweat = false,
      shades = false,
      muzzleFlash = 0
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale((flipX ? -1 : 1) * scale * (1 + squash), scale * (1 - squash));

    if (shadowAlpha > 0 && shadowScale > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${shadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(0, shadowY, 40 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const wp = walkPhase !== null ? walkPhase : t * 10;
    const walkSwing = pose === 'run' ? Math.sin(t * 16) * 16 : pose === 'dance' ? Math.sin(t * 10) * 9 : 0;

    const drawShoe = (lx, ly, tilt = 0) => {
      ctx.save();
      ctx.translate(lx + 4, ly);
      if (tilt) ctx.rotate(tilt);
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, PALETTE.coral, 3.5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-8, 2, 16, 3);
      ctx.restore();
    };

    if (pose === 'sit') {
      ctx.beginPath();
      ctx.moveTo(-16, 40);
      ctx.lineTo(-26, 58);
      ctx.moveTo(16, 40);
      ctx.lineTo(26, 58);
      ctx.stroke();
      drawShoe(-26, 61);
      drawShoe(26, 61);
    } else if (pose === 'walk' || pose === 'push' || (pose === 'run' && walkPhase !== null)) {
      const isRun = pose === 'run' || pose === 'push';
      const strideAmp = isRun ? 21 : 15;
      const liftAmp = isRun ? 14 : 10;
      const leftStep = Math.sin(wp) * strideAmp;
      const rightStep = -Math.sin(wp) * strideAmp;
      const leftLift = Math.max(0, Math.cos(wp)) * liftAmp;
      const rightLift = Math.max(0, -Math.cos(wp)) * liftAmp;
      const leftFootX = -13 + leftStep;
      const leftFootY = 66 - leftLift;
      const rightFootX = 13 + rightStep;
      const rightFootY = 66 - rightLift;
      ctx.beginPath();
      ctx.moveTo(-13, 38);
      ctx.quadraticCurveTo(-15 + leftStep * 0.4, 52 - leftLift * 0.4, leftFootX, leftFootY);
      ctx.moveTo(13, 38);
      ctx.quadraticCurveTo(15 + rightStep * 0.4, 52 - rightLift * 0.4, rightFootX, rightFootY);
      ctx.stroke();
      drawShoe(leftFootX, leftFootY + 3, -leftLift * (isRun ? 0.036 : 0.03));
      drawShoe(rightFootX, rightFootY + 3, -rightLift * (isRun ? 0.036 : 0.03));
    } else if (pose === 'dangle') {
      const sway = dangleSwing * 14;
      const swayB = sway + Math.sin(t * 7) * 4;
      const swayA = sway - Math.sin(t * 7) * 4;
      ctx.beginPath();
      ctx.moveTo(-14, 38);
      ctx.quadraticCurveTo(-16 + swayA * 0.4, 56, -15 + swayA, 73);
      ctx.moveTo(14, 38);
      ctx.quadraticCurveTo(16 + swayB * 0.4, 56, 15 + swayB, 73);
      ctx.stroke();
      drawShoe(-15 + swayA, 76, 0.22);
      drawShoe(15 + swayB, 76, 0.22);
    } else if (pose === 'struggle') {
      const kick = Math.sin(t * 28);
      const kickL = -18 + Math.cos(t * 20) * 12;
      const kickR = 18 - Math.cos(t * 20) * 12;
      const liftL = Math.max(0, kick) * 14;
      const liftR = Math.max(0, -kick) * 14;
      ctx.beginPath();
      ctx.moveTo(-14, 38);
      ctx.lineTo(kickL, 68 - liftL);
      ctx.moveTo(14, 38);
      ctx.lineTo(kickR, 68 - liftR);
      ctx.stroke();
      drawShoe(kickL, 71 - liftL, -0.25);
      drawShoe(kickR, 71 - liftR, 0.25);
    } else if (pose === 'suspense') {
      const jitter = Math.sin(t * 26) * 2.5;
      ctx.beginPath();
      ctx.moveTo(-14, 38);
      ctx.lineTo(-15, 64 + jitter);
      ctx.moveTo(14, 38);
      ctx.lineTo(15, 64 - jitter);
      ctx.stroke();
      drawShoe(-15, 67 + jitter);
      drawShoe(15, 67 - jitter);
    } else if (pose === 'tantrum') {
      const stomp = Math.sin(t * 24);
      const liftL = Math.max(0, stomp) * 14;
      const liftR = Math.max(0, -stomp) * 14;
      ctx.beginPath();
      ctx.moveTo(-14, 38);
      ctx.lineTo(-19, 65 - liftL);
      ctx.moveTo(14, 38);
      ctx.lineTo(19, 65 - liftR);
      ctx.stroke();
      drawShoe(-19, 68 - liftL, -liftL * 0.02);
      drawShoe(19, 68 - liftR, liftR * 0.02);
    } else {
      ctx.beginPath();
      ctx.moveTo(-14, 38);
      ctx.lineTo(-16 + walkSwing, 66);
      ctx.moveTo(14, 38);
      ctx.lineTo(16 - walkSwing, 66);
      ctx.stroke();
      drawShoe(-16 + walkSwing, 69);
      drawShoe(16 - walkSwing, 69);
    }

    const waveAngle = pose === 'wave' || pose === 'jump'
      ? -0.95 + Math.sin(t * 12) * 0.35
      : pose === 'dance'
        ? Math.sin(t * 9) * 0.6
        : pose === 'walk'
          ? Math.sin(wp) * 0.85
          : 0.25;

    const drawArm = (sx, sy, ex, ey) => {
      const cx = (sx + ex) * 0.5;
      const cy = (sy + ey) * 0.5 + 8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.stroke();

      if (costume === 'diamond') {
        const u = 0.66;
        const inv = 1 - u;
        const mx = inv * inv * sx + 2 * inv * u * cx + u * u * ex;
        const my = inv * inv * sy + 2 * inv * u * cy + u * u * ey;
        const scx = sx + u * (cx - sx);
        const scy = sy + u * (cy - sy);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(scx, scy, mx, my);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.strokeStyle = '#BAEFFF';
        ctx.lineWidth = 8.5;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(ex, ey, 9, 0, Math.PI * 2);
      strokeAndFill(ctx, '#FFFFFF', 3.5);
    };

    let leftHandX = pose === 'jump' ? -58 : pose === 'wave' ? -56 : -50;
    let leftHandY = pose === 'jump' || pose === 'wave' ? -24 + Math.sin(t * 12) * 10 : 12 + waveAngle * 14;
    let rightHandX = pose === 'point' ? 66 : pose === 'jump' ? 58 : 52;
    let rightHandY = pose === 'point' ? -10 : pose === 'jump' ? -24 - Math.sin(t * 12) * 10 : 12 - waveAngle * 14;

    if (pose === 'walk' || (pose === 'run' && walkPhase !== null)) {
      const isRun = pose === 'run';
      const armSwing = Math.sin(wp) * (isRun ? 19 : 14);
      leftHandX = -46 - armSwing;
      leftHandY = (isRun ? 8 : 14) - Math.abs(Math.sin(wp)) * (isRun ? 10 : 6);
      rightHandX = 46 - armSwing;
      rightHandY = (isRun ? 8 : 14) - Math.abs(Math.cos(wp)) * (isRun ? 10 : 6);
    } else if (pose === 'push') {
      const heave = Math.sin(t * 16) * 4;
      leftHandX = 48 + heave;
      leftHandY = -2;
      rightHandX = 58 - heave;
      rightHandY = 12;
    } else if (pose === 'dangle') {
      if (mood === 'sad' || mood === 'resigned') {
        leftHandX = -38 + dangleSwing * 6;
        leftHandY = 34;
        rightHandX = 38 + dangleSwing * 6;
        rightHandY = 34;
      } else {
        leftHandX = -56;
        leftHandY = -22 + Math.sin(t * 20) * 12;
        rightHandX = 56;
        rightHandY = -22 - Math.sin(t * 20) * 12;
      }
    } else if (pose === 'struggle') {
      leftHandX = -56 + Math.cos(t * 24) * 9;
      leftHandY = -12 + Math.sin(t * 26) * 20;
      rightHandX = 56 - Math.cos(t * 24) * 9;
      rightHandY = -12 - Math.sin(t * 26) * 20;
    } else if (pose === 'suspense') {
      leftHandX = -38;
      leftHandY = -2 + Math.sin(t * 18) * 3;
      rightHandX = 38;
      rightHandY = -2 - Math.sin(t * 18) * 3;
    } else if (pose === 'tantrum') {
      leftHandX = -58 + Math.cos(t * 20) * 4;
      leftHandY = -6 + Math.sin(t * 20) * 9;
      rightHandX = 44;
      rightHandY = 6 + Math.sin(t * 22) * 3;
    } else if (pose === 'aim-down') {
      leftHandX = -42;
      leftHandY = 14;
      rightHandX = 56;
      rightHandY = 26;
    } else if (pose === 'shrug') {
      leftHandX = -52;
      leftHandY = -6 + Math.sin(t * 8) * 3;
      rightHandX = 52;
      rightHandY = -6 - Math.sin(t * 8) * 3;
    }

    if (prop === 'beer') {
      rightHandX = 50;
      rightHandY = -16 + Math.sin(t * 8) * 4;
    }

    drawArm(-30, 8, leftHandX, leftHandY);
    drawArm(30, 8, rightHandX, rightHandY);

    const cheeseColor =
      variant === 'gourmet' ? '#FFF1AD' : variant === 'gamer' ? '#FFB52E' : PALETTE.cheese;
    const cheeseLightColor =
      variant === 'gourmet' ? '#FFFCE6' : variant === 'gamer' ? '#FFD97D' : PALETTE.cheeseLight;
    const crustColor =
      variant === 'gourmet' ? '#D68932' : variant === 'gamer' ? '#C77524' : PALETTE.crust;

    ctx.beginPath();
    ctx.moveTo(-48, -44);
    ctx.quadraticCurveTo(0, -56, 48, -44);
    ctx.quadraticCurveTo(32, 8, 5, 44);
    ctx.quadraticCurveTo(0, 50, -5, 44);
    ctx.quadraticCurveTo(-32, 8, -48, -44);
    ctx.closePath();
    strokeAndFill(ctx, cheeseColor, 4.5);

    ctx.fillStyle = cheeseLightColor;
    ctx.beginPath();
    ctx.ellipse(-18, -16, 7, 16, -0.3, 0, Math.PI * 2);
    ctx.fill();

    if (variant === 'gourmet') {
      // Black olives + fresh basil leaves
      [
        { px: -22, py: 10 },
        { px: 20, py: 14 }
      ].forEach((ol) => {
        ctx.beginPath();
        ctx.arc(ol.px, ol.py, 7.5, 0, Math.PI * 2);
        strokeAndFill(ctx, '#1E1B2E', 2.5);
        ctx.fillStyle = cheeseColor;
        ctx.beginPath();
        ctx.arc(ol.px, ol.py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.save();
      ctx.translate(2, 27);
      ctx.rotate(0.25);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, '#2ECC71', 2);
      ctx.restore();
    } else if (variant === 'gamer') {
      // Green jalapeno rings + mushrooms
      [
        { px: -20, py: 12 },
        { px: 19, py: 10 }
      ].forEach((jp) => {
        ctx.beginPath();
        ctx.arc(jp.px, jp.py, 7, 0, Math.PI * 2);
        strokeAndFill(ctx, '#22C55E', 2.2);
        ctx.fillStyle = cheeseColor;
        ctx.beginPath();
        ctx.arc(jp.px, jp.py, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.save();
      ctx.translate(0, 27);
      ctx.beginPath();
      ctx.arc(0, 0, 7, Math.PI, 0);
      ctx.lineTo(3, 0);
      ctx.lineTo(3, 5);
      ctx.lineTo(-3, 5);
      ctx.lineTo(-3, 0);
      ctx.closePath();
      strokeAndFill(ctx, '#F3E8D2', 2);
      ctx.restore();
    } else {
      [
        { px: -22, py: 8, r: 8 },
        { px: 20, py: 12, r: 7.5 },
        { px: 0, py: 28, r: 6.5 }
      ].forEach((pep) => {
        ctx.beginPath();
        ctx.arc(pep.px, pep.py, pep.r, 0, Math.PI * 2);
        strokeAndFill(ctx, PALETTE.coral, 2.5);
      });
    }

    ctx.beginPath();
    ctx.moveTo(-53, -44);
    ctx.quadraticCurveTo(0, -64, 53, -44);
    ctx.quadraticCurveTo(56, -34, 47, -31);
    ctx.quadraticCurveTo(0, -45, -47, -31);
    ctx.quadraticCurveTo(-56, -34, -53, -44);
    ctx.closePath();
    strokeAndFill(ctx, crustColor, 4.5);

    if (variant === 'gourmet') {
      // Purple hipster beret
      ctx.beginPath();
      ctx.ellipse(-4, -58, 34, 13, -0.14, 0, Math.PI * 2);
      strokeAndFill(ctx, '#8B5CF6', 3.5);
      ctx.beginPath();
      ctx.moveTo(-6, -71);
      ctx.lineTo(-10, -78);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    } else if (variant === 'gamer') {
      // Gaming headset band + backwards cyan cap
      ctx.beginPath();
      ctx.arc(0, -48, 34, Math.PI, 0);
      strokeAndFill(ctx, PALETTE.cyan, 3.5);
      ctx.beginPath();
      ctx.moveTo(-34, -48);
      ctx.lineTo(-56, -45);
      ctx.lineTo(-54, -39);
      ctx.lineTo(-32, -42);
      ctx.closePath();
      strokeAndFill(ctx, PALETTE.coral, 3);
      // Headset earcups
      roundRectPath(ctx, -45, -24, 12, 22, 5);
      strokeAndFill(ctx, '#1E1B2E', 2.8);
      roundRectPath(ctx, 33, -24, 12, 22, 5);
      strokeAndFill(ctx, '#1E1B2E', 2.8);
    }

    if (costume === 'link') {
      ctx.beginPath();
      ctx.moveTo(-40, -45);
      ctx.quadraticCurveTo(10, -96, 56, -68);
      ctx.quadraticCurveTo(28, -44, 38, -42);
      ctx.closePath();
      strokeAndFill(ctx, '#2ECC71', 3.5);
    } else if (costume === 'shinobi') {
      ctx.beginPath();
      ctx.moveTo(-46, -38);
      ctx.lineTo(46, -38);
      ctx.lineTo(48, -28);
      ctx.lineTo(-48, -28);
      ctx.closePath();
      strokeAndFill(ctx, '#E83E3E', 3);
      ctx.beginPath();
      ctx.moveTo(-46, -33);
      ctx.quadraticCurveTo(-76, -42 + Math.sin(t * 14) * 10, -92, -24 + Math.cos(t * 14) * 8);
      ctx.lineTo(-82, -16 + Math.cos(t * 14) * 8);
      ctx.closePath();
      strokeAndFill(ctx, '#E83E3E', 3);
    } else if (costume === 'wolverine') {
      ctx.beginPath();
      ctx.moveTo(-38, -44);
      ctx.lineTo(-56, -78);
      ctx.lineTo(-18, -48);
      ctx.closePath();
      strokeAndFill(ctx, INK, 3);
      ctx.beginPath();
      ctx.moveTo(38, -44);
      ctx.lineTo(56, -78);
      ctx.lineTo(18, -48);
      ctx.closePath();
      strokeAndFill(ctx, INK, 3);
    } else if (costume === 'angel') {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, -76, 30, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const blink = (t % 3.6) > 3.48;
    const eyeY = -12;
    [-13, 13].forEach((ex, idx) => {
      if (mood === 'love') {
        ctx.fillStyle = PALETTE.coral;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ex, eyeY + 6);
        ctx.bezierCurveTo(ex - 11, eyeY - 2, ex - 6, eyeY - 12, ex, eyeY - 4);
        ctx.bezierCurveTo(ex + 6, eyeY - 12, ex + 11, eyeY - 2, ex, eyeY + 6);
        ctx.fill();
        ctx.stroke();
      } else if (mood === 'stars') {
        drawStar(ctx, ex, eyeY, 5, 11, 5, PALETTE.gold, 2.5);
      } else if (mood === 'struggle') {
        const dir = idx === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(ex - dir * 7, eyeY - 6);
        ctx.lineTo(ex + dir * 5, eyeY);
        ctx.lineTo(ex - dir * 7, eyeY + 6);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.stroke();
      } else if (mood === 'dizzy') {
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 9.5, 11.5, 0, 0, Math.PI * 2);
        strokeAndFill(ctx, '#FFFFFF', 3);
        ctx.beginPath();
        const spin = t * 10 * (idx === 0 ? 1 : -1);
        for (let a = 0; a < Math.PI * 3.4; a += 0.35) {
          const r = (a / (Math.PI * 3.4)) * 7;
          const sx = ex + Math.cos(a + spin) * r;
          const sy = eyeY + Math.sin(a + spin) * r;
          if (a === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      } else if (mood === 'sleepy') {
        ctx.beginPath();
        ctx.arc(ex, eyeY - 1, 7.5, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.stroke();
      } else if (mood === 'laugh') {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 2, 7.5, 1.12 * Math.PI, 1.88 * Math.PI);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.stroke();
      } else if (blink && mood !== 'shocked' && mood !== 'nervous' && mood !== 'angry') {
        ctx.beginPath();
        ctx.moveTo(ex - 8, eyeY);
        ctx.lineTo(ex + 8, eyeY);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.stroke();
      } else {
        const isSadOrResigned = mood === 'sad' || mood === 'resigned';
        const isNervous = mood === 'nervous';
        const eyeH = isSadOrResigned ? 10.5 : isNervous ? 13 : 12.5;
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 9.5, eyeH, 0, 0, Math.PI * 2);
        strokeAndFill(ctx, '#FFFFFF', 3);
        ctx.fillStyle = INK;
        const lookX = mood === 'shocked'
          ? 0
          : mood === 'angry'
            ? (idx === 0 ? 1.8 : -1.8) + Math.sin(t * 16) * 0.9
            : isNervous
              ? Math.sin(t * 9) * 3.4
              : isSadOrResigned
                ? 0
                : Math.sin(t * 2.2) * 2.2;
        const lookY = isSadOrResigned ? 3.5 : 1;
        const pupilR = mood === 'shocked' || isNervous || mood === 'angry' ? 3.3 : 4.5;
        ctx.beginPath();
        ctx.arc(ex + lookX, eyeY + lookY, pupilR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex + lookX - 1.5, eyeY + lookY - 2, 1.8, 0, Math.PI * 2);
        ctx.fill();
        if (isSadOrResigned) {
          // Heavy resigned upper eyelid
          ctx.beginPath();
          ctx.ellipse(ex, eyeY - 4.5, 9.2, 5.2, idx === 0 ? -0.22 : 0.22, Math.PI, Math.PI * 2);
          ctx.closePath();
          ctx.fillStyle = PALETTE.cheese;
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          if (idx === 0) {
            ctx.moveTo(ex - 9, eyeY - 3);
            ctx.lineTo(ex + 8, eyeY - 8);
          } else {
            ctx.moveTo(ex - 8, eyeY - 8);
            ctx.lineTo(ex + 9, eyeY - 3);
          }
          ctx.stroke();
          if (mood === 'sad') {
            ctx.fillStyle = PALETTE.cyan;
            ctx.beginPath();
            ctx.arc(ex + (idx === 0 ? -6 : 6), eyeY + 8, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (isNervous) {
          ctx.beginPath();
          if (idx === 0) {
            ctx.moveTo(ex - 8, eyeY - 12);
            ctx.lineTo(ex + 7, eyeY - 16);
          } else {
            ctx.moveTo(ex - 7, eyeY - 16);
            ctx.lineTo(ex + 8, eyeY - 12);
          }
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.8;
          ctx.stroke();
        } else if (mood === 'angry') {
          ctx.beginPath();
          if (idx === 0) {
            ctx.moveTo(ex - 10, eyeY - 15);
            ctx.lineTo(ex + 9, eyeY - 7);
          } else {
            ctx.moveTo(ex - 9, eyeY - 7);
            ctx.lineTo(ex + 10, eyeY - 15);
          }
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.8;
          ctx.stroke();
        } else if (mood === 'smug') {
          ctx.beginPath();
          ctx.ellipse(ex, eyeY - 5, 9.5, 5.5, 0, Math.PI, Math.PI * 2);
          ctx.closePath();
          ctx.fillStyle = cheeseColor;
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(ex - 9.5, eyeY - 5);
          ctx.lineTo(ex + 9.5, eyeY - 5);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (mood === 'cool' || mood === 'hype') {
          ctx.beginPath();
          ctx.moveTo(ex - 8, eyeY - 14);
          ctx.lineTo(ex + 8, idx === 0 ? eyeY - 11 : eyeY - 16);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
    });

    if (shades || costume === 'spy' || costume === 'racer' || variant === 'gourmet') {
      ctx.fillStyle = variant === 'gourmet' ? 'rgba(139, 92, 246, 0.65)' : '#181427';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      if (variant === 'gourmet') {
        ctx.beginPath();
        ctx.arc(-13, eyeY - 1, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(13, eyeY - 1, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        roundRectPath(ctx, -26, eyeY - 9, 22, 15, 4);
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, 4, eyeY - 9, 22, 15, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-4, eyeY - 3);
      ctx.lineTo(4, eyeY - 3);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-21, eyeY - 5);
      ctx.lineTo(-14, eyeY + 2);
      ctx.moveTo(9, eyeY - 5);
      ctx.lineTo(16, eyeY + 2);
      ctx.stroke();
    }

    const mouthY = 8;
    if (mood === 'sing' || mood === 'hype') {
      const open = 6 + Math.abs(Math.sin(t * 14)) * 6;
      ctx.beginPath();
      ctx.ellipse(0, mouthY + 2, 10, open, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, '#8F1D2C', 3);
      ctx.fillStyle = '#FF7D8D';
      ctx.beginPath();
      ctx.ellipse(0, mouthY + 5, 6, 3.5, 0, 0, Math.PI);
      ctx.fill();
    } else if (mood === 'shocked') {
      ctx.beginPath();
      ctx.ellipse(0, mouthY + 3, 7, 10, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, '#8F1D2C', 3);
    } else if (mood === 'struggle') {
      const chomp = 4 + Math.abs(Math.sin(t * 18)) * 3;
      roundRectPath(ctx, -11, mouthY - 2, 22, 7 + chomp, 5);
      strokeAndFill(ctx, '#8F1D2C', 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-8, mouthY - 1, 16, 3);
    } else if (mood === 'sad' || mood === 'resigned') {
      ctx.beginPath();
      ctx.arc(0, mouthY + 11, 9, 1.18 * Math.PI, 1.82 * Math.PI);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.stroke();
    } else if (mood === 'nervous' || mood === 'dizzy') {
      ctx.beginPath();
      const wobble = Math.sin(t * 14) * 1.5;
      ctx.moveTo(-9, mouthY + 4 + wobble);
      ctx.quadraticCurveTo(-4, mouthY + 1 - wobble, 0, mouthY + 4 + wobble);
      ctx.quadraticCurveTo(4, mouthY + 7 - wobble, 9, mouthY + 4 + wobble);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.stroke();
    } else if (mood === 'sleepy') {
      ctx.beginPath();
      ctx.ellipse(0, mouthY + 4, 4 + Math.sin(t * 2) * 1, 4.5 + Math.sin(t * 2) * 1.2, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, '#8F1D2C', 2.5);
    } else if (mood === 'angry') {
      const shout = 7 + Math.abs(Math.sin(t * 24)) * 5;
      ctx.beginPath();
      ctx.ellipse(0, mouthY + 3, 11.5, shout, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, '#8F1D2C', 3.2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-7.5, mouthY - shout + 4, 15, 3.2);
      ctx.fillStyle = '#FF7D8D';
      ctx.beginPath();
      ctx.ellipse(0, mouthY + 5.5, 6.5, 3.5, 0, 0, Math.PI);
      ctx.fill();
    } else if (mood === 'smug') {
      ctx.beginPath();
      ctx.moveTo(-8, mouthY + 4);
      ctx.quadraticCurveTo(2, mouthY + 7, 11, mouthY - 1);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.stroke();
    } else if (mood === 'laugh') {
      ctx.beginPath();
      ctx.arc(0, mouthY - 2, 12, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      strokeAndFill(ctx, '#8F1D2C', 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-8, mouthY - 1, 16, 3.5);
    } else {
      ctx.beginPath();
      ctx.arc(0, mouthY - 2, 11, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineTo(-10, mouthY + 1);
      ctx.closePath();
      strokeAndFill(ctx, '#8F1D2C', 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-7, mouthY + 1, 14, 3);
    }

    if (mood === 'angry') {
      // Flushed cheeks & comic anger vein mark
      ctx.save();
      ctx.fillStyle = 'rgba(255, 91, 61, 0.52)';
      ctx.beginPath();
      ctx.ellipse(-26, 2, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.ellipse(26, 2, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(29, -31);
      const pulse = 1 + Math.sin(t * 20) * 0.14;
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = PALETTE.coral;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      [
        [-5, -1, -1, -5],
        [5, -1, 1, -5],
        [-5, 1, -1, 5],
        [5, 1, 1, 5]
      ].forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(0, 0, x2, y2);
        ctx.stroke();
      });
      ctx.restore();
    }

    if (sweat) {
      [
        { sx: 46, sy: -36, phase: 0 },
        { sx: -48, sy: -26, phase: 0.5 }
      ].forEach((drop) => {
        const cyc = (t * 1.8 + drop.phase) % 1;
        const dx = drop.sx + (drop.sx > 0 ? 1 : -1) * cyc * 14;
        const dy = drop.sy - Math.sin(cyc * Math.PI) * 10 + cyc * 12;
        ctx.save();
        ctx.globalAlpha = Math.sin(cyc * Math.PI);
        ctx.beginPath();
        ctx.moveTo(dx, dy - 7);
        ctx.quadraticCurveTo(dx + 6, dy + 2, dx, dy + 7);
        ctx.quadraticCurveTo(dx - 6, dy + 2, dx, dy - 7);
        ctx.closePath();
        strokeAndFill(ctx, PALETTE.cyan, 2);
        ctx.restore();
      });
    }

    if (costume === 'diamond') {
      // Crisp V-neck dress shirt under the diamond tuxedo
      ctx.beginPath();
      ctx.moveTo(-13, 12);
      ctx.lineTo(13, 12);
      ctx.lineTo(0, 41);
      ctx.closePath();
      strokeAndFill(ctx, '#FFFFFF', 2.5);

      const jacketGrad = ctx.createLinearGradient(-34, 6, 34, 46);
      jacketGrad.addColorStop(0, '#7CE8FF');
      jacketGrad.addColorStop(0.5, '#F4FCFF');
      jacketGrad.addColorStop(1, '#84DCFF');

      [-1, 1].forEach((side) => {
        // Jacket panel hugging the pizza slice contour
        ctx.beginPath();
        ctx.moveTo(side * 36, 7);
        ctx.quadraticCurveTo(side * 25, 9, side * 12, 13);
        ctx.lineTo(side * 3, 40);
        ctx.lineTo(side * 5, 45);
        ctx.quadraticCurveTo(side * 25, 29, side * 36, 7);
        ctx.closePath();
        strokeAndFill(ctx, jacketGrad, 3.2);

        // Satin diamond lapel
        ctx.beginPath();
        ctx.moveTo(side * 12, 13);
        ctx.lineTo(side * 20, 17);
        ctx.lineTo(side * 4, 37);
        ctx.closePath();
        strokeAndFill(ctx, '#FFFFFF', 2);

        // Shimmering diamond sequins
        [
          { dx: side * 24, dy: 16, ph: 0.2 },
          { dx: side * 17, dy: 26, ph: 1.4 },
          { dx: side * 10, dy: 34, ph: 2.6 }
        ].forEach((sq) => {
          const glow = 0.45 + 0.55 * Math.abs(Math.sin(t * 7 + sq.ph + side));
          ctx.save();
          ctx.translate(sq.dx, sq.dy);
          ctx.fillStyle = glow > 0.78 ? '#FFFFFF' : PALETTE.cyan;
          ctx.beginPath();
          ctx.moveTo(0, -3.5);
          ctx.lineTo(3, 0);
          ctx.lineTo(0, 3.5);
          ctx.lineTo(-3, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      });

      // Twinkling 4-point diamond stars over jacket
      [
        { sx: -26, sy: 12, ph: 0 },
        { sx: 27, sy: 15, ph: 1.7 },
        { sx: -13, sy: 33, ph: 3.1 },
        { sx: 15, sy: 29, ph: 4.5 }
      ].forEach((sp) => {
        const pulse = Math.max(0, Math.sin(t * 6.5 + sp.ph));
        if (pulse > 0.22) {
          drawStar(ctx, sp.sx, sp.sy, 4, 2.5 + pulse * 5.2, 1.2 + pulse * 1.6, '#FFFFFF', 1.5);
        }
      });
    }

    if (costume === 'host' || costume === 'spy' || costume === 'diamond') {
      const tieColor = costume === 'spy' ? '#1E1A2E' : costume === 'diamond' ? PALETTE.cyan : PALETTE.coral;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(-14, 18);
      ctx.lineTo(-14, 34);
      ctx.closePath();
      ctx.moveTo(0, 26);
      ctx.lineTo(14, 18);
      ctx.lineTo(14, 34);
      ctx.closePath();
      strokeAndFill(ctx, tieColor, 2.5);
      ctx.beginPath();
      ctx.arc(0, 26, 4.5, 0, Math.PI * 2);
      strokeAndFill(ctx, costume === 'diamond' ? '#FFFFFF' : PALETTE.gold, 2);
    }

    if (costume === 'shinobi') {
      ctx.save();
      ctx.translate(rightHandX, rightHandY);
      ctx.rotate(-0.65 + Math.sin(t * 12) * 0.25);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(68, -28);
      ctx.lineTo(62, -16);
      ctx.lineTo(0, 8);
      ctx.closePath();
      strokeAndFill(ctx, '#DDF6FF', 3);
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(-4, -5, 7, 18);
      ctx.restore();
    } else if (costume === 'link') {
      ctx.save();
      ctx.translate(16, 10);
      ctx.rotate(0.2);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, '#2980B9', 3);
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(-6, -2, 3, 3);
      ctx.fillRect(0, -3, 3, 3);
      ctx.fillRect(6, -1, 3, 3);
      ctx.restore();
    } else if (costume === 'wolverine') {
      ctx.save();
      ctx.translate(rightHandX, rightHandY);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.moveTo(4, c * 6);
        ctx.lineTo(30, c * 8 - 8);
        ctx.lineTo(26, c * 8 - 2);
        ctx.closePath();
        strokeAndFill(ctx, '#E5F6FF', 2.5);
      }
      ctx.restore();
    }

    if (prop === 'megaphone') {
      // Mini 7½ protest placard held in left hand
      ctx.save();
      ctx.translate(leftHandX, leftHandY);
      ctx.rotate(-0.16 + Math.sin(t * 18) * 0.1);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -18);
      ctx.stroke();
      roundRectPath(ctx, -20, -44, 40, 28, 6);
      strokeAndFill(ctx, PALETTE.cream, 3.2);
      roundRectPath(ctx, -16, -40, 32, 20, 4);
      ctx.strokeStyle = PALETTE.coral;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (flipX) {
        ctx.scale(-1, 1);
      }
      ctx.fillStyle = PALETTE.coral;
      ctx.font = '900 15px "Barlow Condensed", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('7½', 0, -29);
      ctx.restore();

      // Comic bullhorn megaphone with animated soundwaves in right hand
      ctx.save();
      ctx.translate(rightHandX, rightHandY);
      ctx.rotate(-0.22 + Math.sin(t * 22) * 0.08);
      roundRectPath(ctx, -4, 4, 9, 15, 3);
      strokeAndFill(ctx, '#2C2248', 3);
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.lineTo(24, -18);
      ctx.lineTo(24, 14);
      ctx.lineTo(-10, 5);
      ctx.closePath();
      strokeAndFill(ctx, PALETTE.coral, 3.2);
      roundRectPath(ctx, -16, -6, 8, 12, 3);
      strokeAndFill(ctx, '#2C2248', 2.8);
      ctx.beginPath();
      ctx.ellipse(24, -2, 5.5, 16, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, PALETTE.gold, 3);
      for (let w = 0; w < 3; w++) {
        const phase = (t * 3.2 + w * 0.33) % 1;
        const arcR = 12 + phase * 24;
        ctx.save();
        ctx.globalAlpha = clamp(1 - phase, 0, 1);
        ctx.strokeStyle = w % 2 === 0 ? PALETTE.gold : PALETTE.cyan;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(26, -2, arcR, -0.55, 0.55);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    if (prop === 'beer') {
      drawBeerMug(ctx, rightHandX, rightHandY - 10, 0.95, 0.12);
    } else if (prop === 'gta-gun') {
      ctx.save();
      ctx.translate(rightHandX, rightHandY);
      ctx.rotate(pose === 'aim-down' ? 0.42 : 0.12);
      // Cartoon retro pistol grip & slide
      roundRectPath(ctx, -4, -1, 10, 18, 3);
      strokeAndFill(ctx, '#2C2248', 3);
      roundRectPath(ctx, -4, -10, 32, 11, 3);
      strokeAndFill(ctx, '#CBD5E1', 3);
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(4, -7, 16, 3);
      if (muzzleFlash > 0) {
        ctx.save();
        ctx.translate(34, -4);
        ctx.scale(muzzleFlash, muzzleFlash);
        drawStar(ctx, 0, 0, 7, 18, 7, '#FFC93C', 2.5);
        drawStar(ctx, 0, 0, 5, 9, 4, '#FFFFFF', 1.5);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBeerMug(ctx, x, y, scale = 1, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    // Handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(12, 2, 7, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    // Amber beer glass
    roundRectPath(ctx, -11, -12, 22, 28, 4);
    strokeAndFill(ctx, '#FBBF24', 3);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(-7, -6, 4, 18);

    // Overflowing white foam head
    [
      { fx: -7, fy: -13, r: 6.5 },
      { fx: 0, fy: -15, r: 7.5 },
      { fx: 7, fy: -13, r: 6 },
      { fx: -9, fy: -8, r: 4 }
    ].forEach((f) => {
      ctx.beginPath();
      ctx.arc(f.fx, f.fy, f.r, 0, Math.PI * 2);
      strokeAndFill(ctx, '#FFFFFF', 2.4);
    });
    ctx.restore();
  }

  function drawCrocche(ctx, x, y, opts = {}) {
    const {
      scale = 1,
      rot = 0,
      squash = 0,
      variant = 0,
      pose = 'sit',
      mood = 'smug',
      prop = 'none',
      flipX = false,
      walkPhase = 0,
      t = 0
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale((flipX ? -1 : 1) * scale * (1 + squash), scale * (1 - squash));

    const shoeColor = variant === 0 ? PALETTE.cyan : PALETTE.gold;
    const bodyColor = variant === 0 ? '#DE8B2C' : '#C97822';
    const highlightColor = variant === 0 ? '#F7BA56' : '#EAA444';

    const drawShoe = (lx, ly) => {
      ctx.save();
      ctx.translate(lx + 3, ly);
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, shoeColor, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-6, 1.5, 12, 2.5);
      ctx.restore();
    };

    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    if (pose === 'sit') {
      ctx.beginPath();
      ctx.moveTo(-12, 28);
      ctx.lineTo(-20, 44);
      ctx.moveTo(12, 28);
      ctx.lineTo(20, 44);
      ctx.stroke();
      drawShoe(-20, 46);
      drawShoe(20, 46);
    } else if (pose === 'push' || pose === 'walk') {
      const stride = Math.sin(walkPhase) * 14;
      const liftL = Math.max(0, Math.cos(walkPhase)) * 9;
      const liftR = Math.max(0, -Math.cos(walkPhase)) * 9;
      ctx.beginPath();
      ctx.moveTo(-10, 26);
      ctx.lineTo(-10 + stride, 48 - liftL);
      ctx.moveTo(10, 26);
      ctx.lineTo(10 - stride, 48 - liftR);
      ctx.stroke();
      drawShoe(-10 + stride, 50 - liftL);
      drawShoe(10 - stride, 50 - liftR);
    } else {
      ctx.beginPath();
      ctx.moveTo(-11, 26);
      ctx.lineTo(-13, 48);
      ctx.moveTo(11, 26);
      ctx.lineTo(13, 48);
      ctx.stroke();
      drawShoe(-13, 50);
      drawShoe(13, 50);
    }

    // Arms
    let leftHandX = pose === 'push' ? 42 + Math.sin(t * 16) * 4 : -40;
    let leftHandY = pose === 'push' ? -4 : pose === 'cheer' ? -20 + Math.sin(t * 10) * 6 : 8;
    let rightHandX = pose === 'push' ? 50 - Math.sin(t * 16) * 4 : pose === 'point' ? 48 : 40;
    let rightHandY =
      pose === 'push'
        ? 10
        : pose === 'point'
          ? -8
          : pose === 'cheer' || prop === 'beer'
            ? -22 + Math.sin(t * 9) * 5
            : 8;

    [
      { sx: -24, sy: 2, ex: leftHandX, ey: leftHandY },
      { sx: 24, sy: 2, ex: rightHandX, ey: rightHandY }
    ].forEach((arm) => {
      ctx.beginPath();
      ctx.moveTo(arm.sx, arm.sy);
      ctx.quadraticCurveTo((arm.sx + arm.ex) * 0.5, (arm.sy + arm.ey) * 0.5 + 7, arm.ex, arm.ey);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(arm.ex, arm.ey, 7.5, 0, Math.PI * 2);
      strokeAndFill(ctx, '#FFFFFF', 3);
    });

    // Golden breaded croquette body
    roundRectPath(ctx, -27, -42, 54, 74, 25);
    strokeAndFill(ctx, bodyColor, 4.2);

    ctx.fillStyle = highlightColor;
    ctx.beginPath();
    ctx.ellipse(-11, -12, 8, 22, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Crispy breadcrumb & herb speckles
    [
      { cx: -16, cy: 14, c: '#FDE098' },
      { cx: 17, cy: 18, c: '#9C5111' },
      { cx: -6, cy: 24, c: '#2ECC71' },
      { cx: 14, cy: -26, c: '#FDE098' },
      { cx: -15, cy: -24, c: '#9C5111' },
      { cx: 4, cy: 19, c: '#FDE098' }
    ].forEach((sp) => {
      ctx.fillStyle = sp.c;
      ctx.fillRect(sp.cx, sp.cy, 4, 3);
    });

    if (variant === 0) {
      // Tilted coral baseball cap
      ctx.beginPath();
      ctx.arc(0, -34, 23, Math.PI, 0);
      strokeAndFill(ctx, PALETTE.coral, 3.2);
      ctx.beginPath();
      ctx.moveTo(2, -34);
      ctx.lineTo(32, -31);
      ctx.lineTo(30, -25);
      ctx.lineTo(0, -29);
      ctx.closePath();
      strokeAndFill(ctx, PALETTE.gold, 2.8);
    }

    // Eyes
    const eyeY = -12;
    [-10, 10].forEach((ex) => {
      if (mood === 'laugh') {
        ctx.beginPath();
        ctx.arc(ex, eyeY + 2, 6, 1.12 * Math.PI, 1.88 * Math.PI);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(ex, eyeY, 7.5, 9, 0, 0, Math.PI * 2);
        strokeAndFill(ctx, '#FFFFFF', 2.8);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(ex + Math.sin(t * 2.5) * 1.4, eyeY + 1, 3.2, 0, Math.PI * 2);
        ctx.fill();
        if (mood === 'smug') {
          ctx.beginPath();
          ctx.ellipse(ex, eyeY - 4, 7.5, 4.5, 0, Math.PI, Math.PI * 2);
          ctx.closePath();
          ctx.fillStyle = bodyColor;
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(ex - 7.5, eyeY - 4);
          ctx.lineTo(ex + 7.5, eyeY - 4);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.6;
          ctx.stroke();
        }
      }
    });

    if (variant === 1) {
      // Cool dark sunglasses
      ctx.fillStyle = '#181427';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      roundRectPath(ctx, -20, eyeY - 7, 17, 12, 3.5);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, 3, eyeY - 7, 17, 12, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3, eyeY - 2);
      ctx.lineTo(3, eyeY - 2);
      ctx.stroke();
    }

    // Mouth
    const mouthY = 6;
    if (mood === 'laugh' || mood === 'talk') {
      const open = mood === 'talk' ? 4 + Math.abs(Math.sin(t * 14)) * 4 : 6;
      ctx.beginPath();
      ctx.ellipse(0, mouthY + 2, 9, open, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, '#8F1D2C', 2.8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-6, mouthY - open + 2, 12, 3);
    } else {
      ctx.beginPath();
      ctx.moveTo(-7, mouthY + 3);
      ctx.quadraticCurveTo(2, mouthY + 6, 9, mouthY - 1);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    if (prop === 'beer') {
      drawBeerMug(ctx, rightHandX, rightHandY - 10, 0.92, 0.1);
    }

    ctx.restore();
  }

  function drawSofa(ctx, x, y, opts = {}) {
    const { scale = 1, rot = 0, squash = 0 } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale * (1 + squash), scale * (1 - squash));

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 118, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stubby dark wooden feet
    [-98, 98].forEach((fx) => {
      roundRectPath(ctx, fx - 8, -10, 16, 11, 3);
      strokeAndFill(ctx, '#3A2318', 3);
    });

    // Plump crimson backrest
    roundRectPath(ctx, -110, -78, 220, 52, 18);
    strokeAndFill(ctx, '#9F2626', 4);
    ctx.strokeStyle = 'rgba(19, 13, 34, 0.35)';
    ctx.lineWidth = 2.5;
    [-55, 0, 55].forEach((tx) => {
      ctx.beginPath();
      ctx.arc(tx, -54, 3, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Seat cushions
    roundRectPath(ctx, -104, -34, 208, 24, 10);
    strokeAndFill(ctx, '#CC3A3A', 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    [-36, 36].forEach((cx) => {
      ctx.beginPath();
      ctx.moveTo(cx, -32);
      ctx.lineTo(cx, -12);
      ctx.stroke();
    });

    // Side armrests
    roundRectPath(ctx, -122, -46, 26, 38, 12);
    strokeAndFill(ctx, '#8A2020', 4);
    roundRectPath(ctx, 96, -46, 26, 38, 12);
    strokeAndFill(ctx, '#8A2020', 4);

    // Front base rail
    roundRectPath(ctx, -112, -14, 224, 10, 4);
    strokeAndFill(ctx, '#6E1919', 3.5);

    ctx.restore();
  }

  function drawBuddy(ctx, x, y, opts = {}) {
    const {
      shirt = PALETTE.cyan,
      skin = '#FFE0B5',
      hatColor = null,
      scale = 1,
      bounce = 0,
      prop = 'none',
      cheer = false,
      t = 0
    } = opts;

    ctx.save();
    ctx.translate(x, y - bounce * 10);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 56 + bounce * 10, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-9, 32);
    ctx.lineTo(-11, 52);
    ctx.moveTo(9, 32);
    ctx.lineTo(11, 52);
    ctx.stroke();

    roundRectPath(ctx, -20, -4, 40, 40, 14);
    strokeAndFill(ctx, shirt, 4);

    const armUp = cheer ? -28 + Math.sin(t * 14 + x) * 8 : 6;
    ctx.beginPath();
    ctx.moveTo(-18, 6);
    ctx.lineTo(-34, armUp);
    ctx.moveTo(18, 6);
    ctx.lineTo(34, armUp);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.stroke();
    [-34, 34].forEach((hx) => {
      ctx.beginPath();
      ctx.arc(hx, armUp, 6.5, 0, Math.PI * 2);
      strokeAndFill(ctx, '#FFFFFF', 3);
    });

    ctx.beginPath();
    ctx.arc(0, -24, 22, 0, Math.PI * 2);
    strokeAndFill(ctx, skin, 4);

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-7, -26, 3.2, 0, Math.PI * 2);
    ctx.arc(7, -26, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -20, 7, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    if (hatColor) {
      ctx.beginPath();
      ctx.arc(0, -28, 22, Math.PI, 0);
      strokeAndFill(ctx, hatColor, 3.5);
      ctx.beginPath();
      ctx.moveTo(-22, -28);
      ctx.lineTo(28, -28);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    if (prop === 'slice') {
      ctx.save();
      ctx.translate(36, armUp - 10);
      ctx.rotate(0.25);
      ctx.beginPath();
      ctx.moveTo(-11, -12);
      ctx.lineTo(11, -12);
      ctx.lineTo(0, 14);
      ctx.closePath();
      strokeAndFill(ctx, PALETTE.cheese, 3);
      ctx.restore();
    } else if (prop === 'vote') {
      ctx.save();
      ctx.translate(36, armUp - 16);
      roundRectPath(ctx, -16, -12, 32, 24, 5);
      strokeAndFill(ctx, PALETTE.gold, 3);
      ctx.fillStyle = INK;
      ctx.font = '800 11px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VOTO!', 0, 4);
      ctx.restore();
    } else if (prop === 'controller') {
      roundRectPath(ctx, -15, 6, 30, 16, 7);
      strokeAndFill(ctx, '#262140', 3);
      ctx.fillStyle = PALETTE.cyan;
      ctx.fillRect(-10, 11, 6, 4);
      ctx.fillStyle = PALETTE.coral;
      ctx.fillRect(5, 11, 5, 4);
    }

    ctx.restore();
  }

  function drawCrown(ctx, x, y, scale = 1, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(-30, 18);
    ctx.lineTo(-34, -18);
    ctx.lineTo(-14, 0);
    ctx.lineTo(0, -26);
    ctx.lineTo(14, 0);
    ctx.lineTo(34, -18);
    ctx.lineTo(30, 18);
    ctx.closePath();
    strokeAndFill(ctx, PALETTE.gold, 4);
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.arc(0, 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.cyan;
    ctx.beginPath();
    ctx.arc(-18, 6, 4, 0, Math.PI * 2);
    ctx.arc(18, 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBandit(ctx, x, y, opts = {}) {
    const { scale = 1, carryingCrown = true, t = 0, flipX = false } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((flipX ? -1 : 1) * scale, scale);

    const stride = Math.sin(t * 20) * 18;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 22);
    ctx.lineTo(-12 + stride, 52);
    ctx.moveTo(8, 22);
    ctx.lineTo(12 - stride, 52);
    ctx.stroke();

    roundRectPath(ctx, -22, -16, 44, 42, 16);
    strokeAndFill(ctx, '#27203B', 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-18, 0, 36, 5);
    ctx.fillRect(-18, 12, 36, 5);

    ctx.beginPath();
    ctx.arc(0, -32, 20, 0, Math.PI * 2);
    strokeAndFill(ctx, '#F8D4B0', 4);
    roundRectPath(ctx, -18, -40, 36, 14, 7);
    strokeAndFill(ctx, '#140E24', 2);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-7, -33, 4, 0, Math.PI * 2);
    ctx.arc(7, -33, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-6, -33, 2, 0, Math.PI * 2);
    ctx.arc(8, -33, 2, 0, Math.PI * 2);
    ctx.fill();

    if (carryingCrown) {
      ctx.beginPath();
      ctx.ellipse(-34, -8, 18, 22, -0.3, 0, Math.PI * 2);
      strokeAndFill(ctx, '#C89D54', 3.5);
      ctx.fillStyle = INK;
      ctx.font = '900 16px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GTA', -34, -3);
      drawCrown(ctx, 26, -24, 0.65, 0.25);
    }
    ctx.restore();
  }

  function drawTrophy(ctx, x, y, scale = 1, glow = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (glow) {
      const g = ctx.createRadialGradient(0, -10, 8, 0, -10, 90);
      g.addColorStop(0, 'rgba(255, 214, 112, 0.45)');
      g.addColorStop(1, 'rgba(255, 214, 112, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -10, 90, 0, Math.PI * 2);
      ctx.fill();
    }

    roundRectPath(ctx, -28, 34, 56, 18, 5);
    strokeAndFill(ctx, '#2C2248', 3.5);
    roundRectPath(ctx, -18, 22, 36, 14, 4);
    strokeAndFill(ctx, PALETTE.goldDeep, 3.5);

    ctx.beginPath();
    ctx.moveTo(-14, 22);
    ctx.lineTo(-42, -32);
    ctx.lineTo(-14, -18);
    ctx.lineTo(0, -44);
    ctx.lineTo(14, -18);
    ctx.lineTo(42, -32);
    ctx.lineTo(14, 22);
    ctx.closePath();
    strokeAndFill(ctx, PALETTE.gold, 4);

    ctx.beginPath();
    ctx.moveTo(-12, -16);
    ctx.lineTo(12, -16);
    ctx.lineTo(0, 10);
    ctx.closePath();
    strokeAndFill(ctx, PALETTE.coral, 2.5);

    ctx.restore();
  }

  function drawSpeaker(ctx, x, y, pulse, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * (1 + pulse * 0.08), scale * (1 + pulse * 0.08));
    roundRectPath(ctx, -40, -60, 80, 120, 12);
    strokeAndFill(ctx, '#221B3A', 4);
    ctx.beginPath();
    ctx.arc(0, -24, 16, 0, Math.PI * 2);
    strokeAndFill(ctx, '#382E59', 3);
    ctx.beginPath();
    ctx.arc(0, 22, 26 + pulse * 3, 0, Math.PI * 2);
    strokeAndFill(ctx, '#140E24', 3.5);
    ctx.beginPath();
    ctx.arc(0, 22, 11 + pulse * 2, 0, Math.PI * 2);
    strokeAndFill(ctx, PALETTE.coral, 2.5);
    ctx.restore();
  }

  function drawGameBadge(ctx, x, y, label, accent = PALETTE.cyan, maxWidth = null) {
    ctx.save();
    ctx.translate(x, y);
    ctx.font = '800 18px "Barlow Condensed", "Segoe UI", sans-serif';
    const rawW = Math.max(96, ctx.measureText(label).width + 26);
    const w = maxWidth ? Math.min(rawW, maxWidth) : rawW;
    roundRectPath(ctx, -w / 2, -16, w, 32, 999);
    strokeAndFill(ctx, '#140F28', 3);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1, w - 22);
    ctx.restore();
  }

  function drawCaptionBar(ctx, text, accent = PALETTE.gold) {
    if (!text) return;
    ctx.save();
    const barW = 790;
    const barH = 50;
    const bx = (VIRTUAL_W - barW) / 2;
    const by = VIRTUAL_H - 64;

    roundRectPath(ctx, bx, by, barW, barH, 14);
    ctx.fillStyle = 'rgba(13, 10, 24, 0.88)';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#FFF9EE';
    ctx.font = '800 24px "Barlow Condensed", "Source Sans 3", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, VIRTUAL_W / 2, by + barH / 2 + 1, barW - 34);
    ctx.restore();
  }

  function drawEmptyPizzaBox(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Open tilted top lid
    ctx.beginPath();
    ctx.moveTo(-64, -14);
    ctx.lineTo(-50, -76);
    ctx.lineTo(50, -76);
    ctx.lineTo(64, -14);
    ctx.closePath();
    strokeAndFill(ctx, '#C58541', 3.5);

    // Bottom tray
    ctx.beginPath();
    ctx.moveTo(-64, -14);
    ctx.lineTo(64, -14);
    ctx.lineTo(78, 30);
    ctx.lineTo(-78, 30);
    ctx.closePath();
    strokeAndFill(ctx, '#D99B52', 3.5);

    // Greaseproof paper & eaten ring + crumbs
    ctx.beginPath();
    ctx.moveTo(-55, -8);
    ctx.lineTo(55, -8);
    ctx.lineTo(66, 24);
    ctx.lineTo(-66, 24);
    ctx.closePath();
    strokeAndFill(ctx, '#F6E6CA', 2);

    ctx.strokeStyle = 'rgba(217, 122, 43, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.ellipse(0, 8, 34, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Crumbs
    ctx.fillStyle = '#C67D32';
    ctx.fillRect(-16, 6, 6, 4);
    ctx.fillRect(10, 11, 5, 4);
    ctx.fillStyle = PALETTE.coral;
    ctx.fillRect(2, 3, 4, 4);

    // Front rim
    roundRectPath(ctx, -78, 28, 156, 14, 3);
    strokeAndFill(ctx, '#A56A2B', 3.5);
    ctx.restore();
  }

  function drawConfetti(ctx, time, count = 22) {
    const colors = [PALETTE.gold, PALETTE.coral, PALETTE.cyan, '#FFFFFF'];
    for (let i = 0; i < count; i++) {
      const cx = (i * 83 + time * 45) % VIRTUAL_W;
      const cy = (i * 59 + time * 125) % 415;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 3 + i);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
  }

  /**
   * Glossy tomato ketchup puddle + splat droplets for the GTA VI pizza parody gag.
   */
  function drawKetchupSplat(ctx, x, y, opts = {}) {
    const { scale = 1, amount = 1, t = 0 } = opts;
    if (amount <= 0.01) return;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * amount, scale * amount);

    // Main irregular ketchup pool on pavement
    ctx.beginPath();
    ctx.moveTo(-58, 2);
    ctx.bezierCurveTo(-66, -12, -26, -18, -2, -13);
    ctx.bezierCurveTo(28, -20, 66, -10, 60, 4);
    ctx.bezierCurveTo(54, 16, 18, 17, -4, 14);
    ctx.bezierCurveTo(-28, 18, -52, 13, -58, 2);
    ctx.closePath();
    strokeAndFill(ctx, '#D91E2A', 3.5);

    // Glossy cartoon highlight swirls
    ctx.fillStyle = '#FF6B6B';
    ctx.beginPath();
    ctx.ellipse(-22, -3, 14, 4, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(24, 2, 11, 3.2, 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Satellite ketchup drops
    [
      { dx: -72, dy: -6, r: 6 },
      { dx: 70, dy: 6, r: 7 },
      { dx: 44, dy: -18, r: 4.5 },
      { dx: -42, dy: 18, r: 5 }
    ].forEach((d, idx) => {
      const pulse = 1 + Math.sin(t * 4 + idx) * 0.05;
      ctx.beginPath();
      ctx.arc(d.dx, d.dy, d.r * pulse, 0, Math.PI * 2);
      strokeAndFill(ctx, '#E11D2E', 2.2);
    });

    // Tipped-over cartoon ketchup squeeze bottle beside the puddle
    ctx.save();
    ctx.translate(58, -10);
    ctx.rotate(1.18);
    roundRectPath(ctx, -10, -18, 20, 32, 6);
    strokeAndFill(ctx, '#E11D2E', 3);
    roundRectPath(ctx, -8, -8, 16, 14, 3);
    strokeAndFill(ctx, '#FFF5DF', 2);
    ctx.fillStyle = '#E11D2E';
    ctx.font = '900 10px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('K', 0, -1);
    // Nozzle cap
    ctx.beginPath();
    ctx.moveTo(-5, -18);
    ctx.lineTo(0, -28);
    ctx.lineTo(5, -18);
    ctx.closePath();
    strokeAndFill(ctx, '#FFFFFF', 2.2);
    ctx.restore();

    ctx.restore();
  }

  /**
   * Cartoon-parody Vice City "Pizzina" NPC slice character.
   */
  function drawPizzinaNpc(ctx, x, y, opts = {}) {
    const {
      scale = 1,
      pose = 'ground', // sit-car | tumble | ground | stand | walk
      mood = 'shocked', // smug | shocked | annoyed
      ketchup = 0,
      flipX = false,
      rot = 0,
      t = 0,
      walkPhase = 0
    } = opts;

    if (pose !== 'sit-car') {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      const shadowOffsetY = pose === 'ground' ? 28 * scale : 72 * scale;
      const shadowRx = pose === 'ground' ? 60 * scale : 36 * scale;
      ctx.ellipse(x, y + shadowOffsetY, shadowRx, 9 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale((flipX ? -1 : 1) * scale, scale);

    const drawHeelBoot = (bx, by, tilt = 0) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      // Tall glam pink boot
      ctx.beginPath();
      ctx.moveTo(-7, -10);
      ctx.lineTo(7, -10);
      ctx.lineTo(13, 6);
      ctx.lineTo(-10, 6);
      ctx.closePath();
      strokeAndFill(ctx, '#FF4FA3', 3);
      // Stiletto heel
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.lineTo(-10, 12);
      ctx.lineTo(-5, 12);
      ctx.lineTo(-4, 6);
      ctx.closePath();
      strokeAndFill(ctx, '#FFD670', 2);
      ctx.restore();
    };

    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.8;
    ctx.lineCap = 'round';

    // Legs
    if (pose === 'ground') {
      ctx.beginPath();
      ctx.moveTo(-14, 38);
      ctx.lineTo(-34, 62);
      ctx.moveTo(14, 38);
      ctx.lineTo(36, 58);
      ctx.stroke();
      drawHeelBoot(-36, 62, -0.45);
      drawHeelBoot(38, 60, 0.38);
    } else if (pose === 'tumble') {
      const flail = Math.sin(t * 20) * 14;
      ctx.beginPath();
      ctx.moveTo(-13, 38);
      ctx.lineTo(-24, 64 + flail * 0.4);
      ctx.moveTo(13, 38);
      ctx.lineTo(24, 62 - flail * 0.4);
      ctx.stroke();
      drawHeelBoot(-24, 66 + flail * 0.4, -0.35);
      drawHeelBoot(24, 64 - flail * 0.4, 0.35);
    } else if (pose === 'stand') {
      ctx.beginPath();
      ctx.moveTo(-13, 38);
      ctx.lineTo(-15, 64);
      ctx.moveTo(13, 38);
      ctx.lineTo(15, 64);
      ctx.stroke();
      drawHeelBoot(-15, 64);
      drawHeelBoot(15, 64);
    } else if (pose === 'walk') {
      const step = Math.sin(walkPhase) * 15;
      const liftL = Math.max(0, Math.cos(walkPhase)) * 10;
      const liftR = Math.max(0, -Math.cos(walkPhase)) * 10;
      ctx.beginPath();
      ctx.moveTo(-12, 38);
      ctx.lineTo(-12 + step, 64 - liftL);
      ctx.moveTo(12, 38);
      ctx.lineTo(12 - step, 64 - liftR);
      ctx.stroke();
      drawHeelBoot(-12 + step, 64 - liftL, -liftL * 0.03);
      drawHeelBoot(12 - step, 64 - liftR, -liftR * 0.03);
    }

    // Back wavy blonde-magenta wig behind crust
    ctx.beginPath();
    ctx.ellipse(-34, -22, 18, 28, 0.2, 0, Math.PI * 2);
    strokeAndFill(ctx, '#FFE074', 4);
    ctx.beginPath();
    ctx.ellipse(34, -22, 18, 28, -0.2, 0, Math.PI * 2);
    strokeAndFill(ctx, '#FFE074', 4);

    // Arms + tiny gold handbag
    let lhX = -46;
    let lhY = 10;
    let rhX = 46;
    let rhY = 10;
    if (pose === 'tumble') {
      lhX = -58;
      lhY = -20 + Math.sin(t * 22) * 10;
      rhX = 58;
      rhY = -22 - Math.sin(t * 22) * 10;
    } else if (pose === 'ground') {
      lhX = -46;
      lhY = 26;
      rhX = 50;
      rhY = -4 + Math.sin(t * 10) * 5;
    } else if (pose === 'stand') {
      lhX = -38;
      lhY = 20;
      rhX = 56;
      rhY = -8 + Math.sin(t * 14) * 3;
    } else if (pose === 'walk') {
      const swing = Math.sin(walkPhase) * 12;
      lhX = -44 - swing;
      lhY = 14;
      rhX = 44 + swing;
      rhY = 12;
    }

    if (pose !== 'sit-car') {
      [
        [-28, 8, lhX, lhY],
        [28, 8, rhX, rhY]
      ].forEach(([sx, sy, ex, ey]) => {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo((sx + ex) * 0.5, (sy + ey) * 0.5 + 8, ex, ey);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex, ey, 8, 0, Math.PI * 2);
        strokeAndFill(ctx, '#FFF4E2', 3);
      });

      // Tiny gold handbag on left arm
      if (pose === 'walk' || pose === 'stand' || pose === 'ground') {
        const bagX = pose === 'ground' ? -54 : lhX;
        const bagY = pose === 'ground' ? 38 : lhY + 12;
        roundRectPath(ctx, bagX - 11, bagY - 7, 22, 16, 4);
        strokeAndFill(ctx, PALETTE.gold, 2.8);
        ctx.beginPath();
        ctx.arc(bagX, bagY - 7, 6, Math.PI, 0);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }

    // Pizza slice body
    ctx.beginPath();
    ctx.moveTo(-45, -42);
    ctx.quadraticCurveTo(0, -54, 45, -42);
    ctx.quadraticCurveTo(30, 8, 5, 42);
    ctx.quadraticCurveTo(0, 48, -5, 42);
    ctx.quadraticCurveTo(-30, 8, -45, -42);
    ctx.closePath();
    strokeAndFill(ctx, PALETTE.cheese, 4.5);

    // Glam neon-magenta mini dress band on lower slice
    ctx.beginPath();
    ctx.moveTo(-24, 14);
    ctx.quadraticCurveTo(0, 18, 24, 14);
    ctx.quadraticCurveTo(15, 34, 5, 42);
    ctx.quadraticCurveTo(0, 47, -5, 42);
    ctx.quadraticCurveTo(-15, 34, -24, 14);
    ctx.closePath();
    strokeAndFill(ctx, '#FF4FA3', 3);

    // Gold chain necklace
    ctx.beginPath();
    ctx.moveTo(-22, 8);
    ctx.quadraticCurveTo(0, 18, 22, 8);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Crust + wavy top hair swoop + hot-pink bow
    ctx.beginPath();
    ctx.moveTo(-50, -42);
    ctx.quadraticCurveTo(0, -61, 50, -42);
    ctx.quadraticCurveTo(53, -32, 44, -30);
    ctx.quadraticCurveTo(0, -43, -44, -30);
    ctx.quadraticCurveTo(-53, -32, -50, -42);
    ctx.closePath();
    strokeAndFill(ctx, PALETTE.crust, 4.2);

    // Glam hair bangs
    ctx.beginPath();
    ctx.moveTo(-44, -42);
    ctx.quadraticCurveTo(-18, -68, 8, -54);
    ctx.quadraticCurveTo(30, -66, 46, -40);
    ctx.quadraticCurveTo(18, -48, 0, -40);
    ctx.quadraticCurveTo(-22, -48, -44, -42);
    ctx.closePath();
    strokeAndFill(ctx, '#FFE074', 3.2);

    // Pink bow on hair
    ctx.save();
    ctx.translate(28, -54);
    ctx.rotate(0.28);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-12, -8);
    ctx.lineTo(-10, 8);
    ctx.closePath();
    ctx.moveTo(0, 0);
    ctx.lineTo(12, -8);
    ctx.lineTo(10, 8);
    ctx.closePath();
    strokeAndFill(ctx, '#FF4FA3', 2.5);
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    strokeAndFill(ctx, PALETTE.gold, 2);
    ctx.restore();

    // Cat-eye pink sunglasses (tilted slightly askew if splashed with ketchup!)
    ctx.save();
    ctx.translate(0, -14);
    if (ketchup > 0.2) ctx.rotate(-0.12);
    ctx.fillStyle = '#FF4FA3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-29, -8);
    ctx.lineTo(-4, -5);
    ctx.quadraticCurveTo(-7, 8, -17, 8);
    ctx.quadraticCurveTo(-27, 8, -29, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(29, -8);
    ctx.lineTo(4, -5);
    ctx.quadraticCurveTo(7, 8, 17, 8);
    ctx.quadraticCurveTo(27, 8, 29, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(4, -4);
    ctx.stroke();
    ctx.restore();

    // Ruby lipstick mouth + beauty mark
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(20, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    if (mood === 'shocked') {
      ctx.beginPath();
      ctx.ellipse(0, 8, 7, 9, 0, 0, Math.PI * 2);
      strokeAndFill(ctx, '#E11D48', 3);
    } else if (mood === 'annoyed') {
      ctx.beginPath();
      ctx.moveTo(-9, 10);
      ctx.quadraticCurveTo(0, 5, 9, 10);
      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = 4;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 5, 8, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Hilarious bright-red ketchup drips covering her slice when splashed!
    if (ketchup > 0.05) {
      ctx.save();
      ctx.globalAlpha = clamp(ketchup, 0, 1);
      [
        { kx: -20, ky: -26, r: 9, drip: 20 },
        { kx: 16, ky: -4, r: 11, drip: 24 },
        { kx: -6, ky: 22, r: 12, drip: 14 }
      ].forEach((kb) => {
        ctx.beginPath();
        ctx.arc(kb.kx, kb.ky, kb.r, 0, Math.PI * 2);
        strokeAndFill(ctx, '#E11D2E', 2);
        roundRectPath(ctx, kb.kx - 3.5, kb.ky, 7, kb.drip, 3.5);
        ctx.fillStyle = '#E11D2E';
        ctx.fill();
      });
      ctx.fillStyle = '#FF7B7B';
      ctx.beginPath();
      ctx.arc(14, -6, 3, 0, Math.PI * 2);
      ctx.arc(-22, -28, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Vice-City style luxury convertible sports car with "GTA VI" branding and hinged door.
   */
  function drawGtaSportsCar(ctx, x, y, opts = {}) {
    const {
      scale = 1,
      doorOpen = 0,
      wheelSpin = 0,
      bounce = 0,
      label = 'GTA VI',
      renderOccupants = null
    } = opts;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 3, 124, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bounce);

    // Rear spoiler wing
    ctx.beginPath();
    ctx.moveTo(-104, -50);
    ctx.lineTo(-116, -68);
    ctx.lineTo(-96, -68);
    ctx.lineTo(-88, -50);
    ctx.closePath();
    strokeAndFill(ctx, '#281042', 3.5);
    roundRectPath(ctx, -124, -74, 34, 8, 3);
    strokeAndFill(ctx, '#FF4FA3', 3);

    // Open convertible interior backrest & headrests (behind passengers)
    roundRectPath(ctx, -64, -56, 108, 26, 8);
    strokeAndFill(ctx, '#1B112B', 3.5);
    roundRectPath(ctx, -46, -66, 22, 16, 6);
    strokeAndFill(ctx, '#FF4FA3', 3);
    roundRectPath(ctx, -4, -66, 22, 16, 6);
    strokeAndFill(ctx, '#FF4FA3', 3);

    // Render seated Pizzino & Pizzina inside the cockpit
    if (typeof renderOccupants === 'function') {
      ctx.save();
      renderOccupants(ctx);
      ctx.restore();
    }

    // Sculpted luxury supercar body (deep metallic plum -> Vice City violet)
    const bodyGrad = ctx.createLinearGradient(-115, -54, 120, -14);
    bodyGrad.addColorStop(0, '#461573');
    bodyGrad.addColorStop(0.55, '#7623A8');
    bodyGrad.addColorStop(1, '#2D104F');

    ctx.beginPath();
    ctx.moveTo(-116, -22);
    ctx.lineTo(-112, -48);
    ctx.lineTo(-56, -50);
    ctx.lineTo(-48, -36);
    ctx.lineTo(34, -36);
    ctx.lineTo(44, -52);
    ctx.quadraticCurveTo(96, -50, 122, -32);
    ctx.lineTo(124, -18);
    ctx.lineTo(-116, -18);
    ctx.closePath();
    strokeAndFill(ctx, bodyGrad, 4);

    // Neon Vice-City pink & gold side racing stripe
    ctx.fillStyle = '#FF4FA3';
    ctx.fillRect(-108, -30, 222, 5);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(-108, -25, 222, 2.5);

    // Raked tinted windshield
    ctx.beginPath();
    ctx.moveTo(26, -80);
    ctx.lineTo(36, -80);
    ctx.lineTo(54, -48);
    ctx.lineTo(40, -48);
    ctx.closePath();
    strokeAndFill(ctx, '#8CEEFF', 3.2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, -74);
    ctx.lineTo(44, -53);
    ctx.stroke();

    // Glowing front LED headlight + rear taillight
    ctx.beginPath();
    ctx.moveTo(106, -37);
    ctx.lineTo(120, -34);
    ctx.lineTo(118, -28);
    ctx.lineTo(104, -30);
    ctx.closePath();
    strokeAndFill(ctx, '#FFF4A3', 2.2);

    roundRectPath(ctx, -115, -42, 10, 9, 3);
    strokeAndFill(ctx, '#FF2E4C', 2.2);

    // Hinged scissor/swing luxury door (pivots upward & outward when doorOpen > 0)
    ctx.save();
    ctx.translate(32, -38);
    ctx.rotate(-doorOpen * 0.92);
    roundRectPath(ctx, -74, -2, 74, 24, 6);
    strokeAndFill(ctx, '#6D209B', 3.5);
    // Bold "GTA VI" logo badge right on the luxury car door!
    roundRectPath(ctx, -64, 2, 54, 16, 4);
    strokeAndFill(ctx, '#130A22', 2.2);
    ctx.fillStyle = '#FF69B4';
    ctx.font = '900 13px "Barlow Condensed", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, -37, 10.5);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(label, -37.8, 9.8);
    ctx.restore();

    // Front luxury license plate with "GTA VI"
    roundRectPath(ctx, 64, -43, 38, 13, 3);
    strokeAndFill(ctx, '#130A22', 2.2);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '900 10px "Barlow Condensed", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 83, -36);

    // Twin alloy sports wheels
    [-70, 74].forEach((wx) => {
      ctx.save();
      ctx.translate(wx, -18);
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      strokeAndFill(ctx, '#161322', 3.5);
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
      strokeAndFill(ctx, '#DCE6F5', 2.5);
      ctx.rotate(wheelSpin);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      for (let sp = 0; sp < 5; sp++) {
        const ang = (sp * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * 10, Math.sin(ang) * 10);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      strokeAndFill(ctx, PALETTE.gold, 1.8);
      ctx.restore();
    });

    ctx.restore();
  }

  /**
   * GTA-style Wanted Stars HUD (supports pulsing red/blue siren and 3 -> 1 star drop).
   */
  function drawWantedStarsHud(ctx, x, y, opts = {}) {
    const {
      scale = 1,
      stars = 0,
      maxStars = 5,
      siren = false,
      statusText = '',
      calm = false,
      alpha = 1,
      t = 0
    } = opts;
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const sirenRed = siren && Math.sin(t * 16) >= 0;
    const borderColor = siren
      ? (sirenRed ? '#FF3B4E' : '#3B82F6')
      : calm
        ? PALETTE.cyan
        : PALETTE.gold;

    // Outer siren glow when active
    if (siren) {
      ctx.save();
      ctx.fillStyle = sirenRed ? 'rgba(255, 59, 78, 0.28)' : 'rgba(59, 130, 246, 0.28)';
      roundRectPath(ctx, -124, -28, 248, statusText ? 68 : 48, 16);
      ctx.fill();
      ctx.restore();
    }

    roundRectPath(ctx, -116, -22, 232, statusText ? 56 : 38, 12);
    ctx.fillStyle = 'rgba(13, 10, 24, 0.92)';
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = siren ? borderColor : calm ? PALETTE.cyan : PALETTE.gold;
    ctx.font = '900 13px "Barlow Condensed", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('WANTED', -102, -3);

    for (let i = 0; i < maxStars; i++) {
      const sx = -30 + i * 31;
      const active = i < stars;
      const pulse = active && siren ? 1 + Math.abs(Math.sin(t * 12 + i)) * 0.14 : 1;
      ctx.save();
      ctx.translate(sx, -3);
      ctx.scale(pulse, pulse);
      drawStar(
        ctx,
        0,
        0,
        5,
        12,
        5.5,
        active ? PALETTE.gold : 'rgba(255, 255, 255, 0.14)',
        active ? 2.4 : 1.5
      );
      ctx.restore();
    }

    if (statusText) {
      ctx.fillStyle = calm ? PALETTE.cyan : '#FFFFFF';
      ctx.font = '800 12px "Barlow Condensed", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(statusText, 0, 21);
    }

    ctx.restore();
  }

  function findTimedEntry(list, timeSec) {
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (timeSec >= item.start && timeSec < item.end) return item;
    }
    return list[0] || null;
  }

  function findCueEntry(list, timeSec) {
    for (let i = 0; i < list.length; i++) {
      const cue = list[i];
      if (timeSec >= cue.t0 && timeSec < cue.t1) return cue;
    }
    return null;
  }

  class CartoonClipPlayer {
    constructor({ canvas, storyDuration, bpm = 139.1, scenes, lyricCues, getTimeState, onUpdate, loop = true, onEnded = null }) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.storyDuration = Number(storyDuration) > 0 ? Number(storyDuration) : 168.048;
      this.bpm = bpm;
      this.scenes = Array.isArray(scenes) ? scenes : [];
      this.lyricCues = Array.isArray(lyricCues) ? lyricCues : [];
      this.getTimeState = typeof getTimeState === 'function' ? getTimeState : null;
      this.onUpdate = typeof onUpdate === 'function' ? onUpdate : null;
      this.loop = loop !== false;
      this.onEnded = typeof onEnded === 'function' ? onEnded : null;

      this.isRunning = false;
      this.rafId = null;
      this.reducedTimerId = null;
      this.captionsEnabled = true;
      this.fallbackTime = 0;
      this.lastFrameTs = null;
      this.lastSceneId = null;
      this.lastUiSyncTs = 0;
      this.reducedMotion = false;
      this.hasEnded = false;
    }

    setReducedMotion(reduced) {
      this.reducedMotion = Boolean(reduced);
    }

    setCaptionsEnabled(enabled) {
      this.captionsEnabled = Boolean(enabled);
      if (!this.isRunning && this.ctx) {
        this.renderAt(this.fallbackTime);
      }
    }

    seekFallback(seconds) {
      const dur = this.storyDuration;
      const raw = Number(seconds) || 0;
      const target = this.loop
        ? ((raw % dur) + dur) % dur
        : clamp(raw, 0, Math.max(0, dur - 0.05));
      this.fallbackTime = target;
      this.hasEnded = false;
      this.lastFrameTs = performance.now();
      if (!this.isRunning || this.reducedMotion) {
        this.renderAt(target);
      }
    }

    syncCanvasSize() {
      if (!this.canvas || !this.ctx) return false;
      const rect = this.canvas.getBoundingClientRect();
      const cssW = Math.max(320, Math.round(rect.width || 640));
      const cssH = Math.max(180, Math.round(rect.height || Math.round((cssW * 9) / 16)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);

      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      this.ctx.setTransform(targetW / VIRTUAL_W, 0, 0, targetH / VIRTUAL_H, 0, 0);
      return true;
    }

    getCurrentTimeAndDuration() {
      const audioState = this.getTimeState ? this.getTimeState() : null;
      const duration =
        audioState && audioState.duration > 0 ? audioState.duration : this.storyDuration;

      if (audioState && audioState.active && audioState.playing) {
        this.fallbackTime = this.loop ? audioState.currentTime % duration : Math.min(audioState.currentTime, duration);
        return { time: this.fallbackTime, duration, syncedToAudio: true };
      }
      const time = this.loop ? this.fallbackTime % duration : Math.min(this.fallbackTime, duration);
      return { time, duration, syncedToAudio: false };
    }

    renderAt(timeSec) {
      if (!this.syncCanvasSize()) return null;
      const ctx = this.ctx;
      const dur = this.storyDuration;
      const t = this.loop ? ((timeSec % dur) + dur) % dur : clamp(timeSec, 0, Math.max(0, dur - 0.01));
      const scene = findTimedEntry(this.scenes, t);
      if (!scene) return null;

      const localTime = Math.max(0, t - scene.start);
      const beat = getBeatMetrics(t, this.bpm, this.reducedMotion);

      ctx.clearRect(0, 0, VIRTUAL_W, VIRTUAL_H);
      scene.draw(ctx, {
        time: t,
        localTime,
        beat,
        reducedMotion: this.reducedMotion
      });

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, VIRTUAL_W - 4, VIRTUAL_H - 4);

      if (this.captionsEnabled) {
        const cue = findCueEntry(this.lyricCues, t);
        if (cue) {
          drawCaptionBar(ctx, cue.text, cue.accent);
        }
      }

      return scene;
    }

    finishSinglePlay(duration) {
      this.fallbackTime = duration;
      if (this.onUpdate) {
        this.onUpdate({
          currentTime: duration,
          duration,
          sceneLabel: this.scenes[this.scenes.length - 1]?.label || '',
          syncedToAudio: false
        });
      }
      this.stop();
      if (!this.hasEnded) {
        this.hasEnded = true;
        this.onEnded?.();
      }
    }

    tick(now) {
      if (!this.isRunning) return;

      if (this.lastFrameTs === null) {
        this.lastFrameTs = now;
      }
      const dt = Math.min(0.1, Math.max(0, (now - this.lastFrameTs) / 1000));
      this.lastFrameTs = now;

      const audioState = this.getTimeState ? this.getTimeState() : null;
      const duration =
        audioState && audioState.duration > 0 ? audioState.duration : this.storyDuration;

      let currentTime;
      let syncedToAudio = false;
      if (audioState && audioState.active && audioState.playing) {
        currentTime = this.loop ? audioState.currentTime % duration : Math.min(audioState.currentTime, duration);
        this.fallbackTime = currentTime;
        syncedToAudio = true;
      } else {
        if (!this.reducedMotion) {
          const nextTime = this.fallbackTime + dt;
          if (!this.loop && nextTime >= duration) {
            this.renderAt(duration - 0.01);
            this.finishSinglePlay(duration);
            return;
          }
          this.fallbackTime = this.loop ? nextTime % duration : nextTime;
        }
        currentTime = this.fallbackTime;
      }

      const scene = this.renderAt(currentTime);

      if (this.onUpdate && (scene?.id !== this.lastSceneId || now - this.lastUiSyncTs > 200)) {
        this.lastSceneId = scene ? scene.id : null;
        this.lastUiSyncTs = now;
        this.onUpdate({
          currentTime,
          duration,
          sceneLabel: scene ? scene.label : '',
          syncedToAudio
        });
      }

      if (!this.reducedMotion) {
        this.rafId = requestAnimationFrame((ts) => this.tick(ts));
      }
    }

    start() {
      if (!this.canvas || !this.ctx || this.isRunning) return;
      this.isRunning = true;
      this.hasEnded = false;
      this.lastFrameTs = performance.now();
      this.lastSceneId = null;

      if (this.reducedMotion) {
        const { time, duration, syncedToAudio } = this.getCurrentTimeAndDuration();
        const scene = this.renderAt(time);
        if (this.onUpdate) {
          this.onUpdate({
            currentTime: time,
            duration,
            sceneLabel: scene ? scene.label : '',
            syncedToAudio
          });
        }
        if (!this.loop) {
          this.reducedTimerId = window.setInterval(() => {
            if (!this.isRunning) return;
            const audioState = this.getTimeState ? this.getTimeState() : null;
            const dur = audioState && audioState.duration > 0 ? audioState.duration : this.storyDuration;
            if (audioState && audioState.active && audioState.playing) {
              this.fallbackTime = Math.min(audioState.currentTime, dur);
            } else {
              this.fallbackTime += 0.25;
              if (this.fallbackTime >= dur) {
                this.finishSinglePlay(dur);
                return;
              }
            }
            const nextScene = findTimedEntry(this.scenes, this.fallbackTime);
            if (nextScene && nextScene.id !== this.lastSceneId) {
              this.lastSceneId = nextScene.id;
              this.renderAt(this.fallbackTime);
            }
            this.onUpdate?.({
              currentTime: this.fallbackTime,
              duration: dur,
              sceneLabel: nextScene ? nextScene.label : '',
              syncedToAudio: Boolean(audioState && audioState.active && audioState.playing)
            });
          }, 250);
        }
        return;
      }

      this.rafId = requestAnimationFrame((ts) => this.tick(ts));
    }

    stop() {
      this.isRunning = false;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.reducedTimerId !== null) {
        clearInterval(this.reducedTimerId);
        this.reducedTimerId = null;
      }
      this.lastFrameTs = null;
    }
  }

  window.PizzArcade = window.PizzArcade || {};
  window.PizzArcade.CartoonKit = {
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
    drawCrocche,
    drawSofa,
    drawBeerMug,
    drawBuddy,
    drawCrown,
    drawBandit,
    drawTrophy,
    drawSpeaker,
    drawGameBadge,
    drawCaptionBar,
    drawEmptyPizzaBox,
    drawConfetti,
    drawKetchupSplat,
    drawPizzinaNpc,
    drawGtaSportsCar,
    drawWantedStarsHud,
    CartoonClipPlayer
  };
})();
