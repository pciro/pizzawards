/**
 * PizzArcade Awards 2026 — Pre-Show Cartoon Story Clip Engine
 * Renders an elementary, Saturday-morning cartoon storyboard synced to
 * `Pizzarcade Auòrds pre show.mp3` (168.048s loop) on an HTML5 2D canvas.
 */
(() => {
  'use strict';

  const STORY_DURATION_SEC = 168.048;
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
    drawSpeaker,
    drawGameBadge,
    CartoonClipPlayer
  } = window.PizzArcade.CartoonKit;

function drawChorusCelebration(ctx, s) {
  const { time, localTime, beat } = s;
  const sub = localTime;
  drawComicStageBg(ctx, '#29154B', '#120A24', {
    sunburst: true,
    sunburstColor: 'rgba(255, 214, 112, 0.1)',
    floorColor: '#1E1538',
    floorY: 405,
    stars: true,
    spotlights: true,
    t: time
  });

  // Confetti pops
  const confettiColors = [PALETTE.gold, PALETTE.coral, PALETTE.cyan, '#FFFFFF'];
  for (let i = 0; i < 24; i++) {
    const cx = ((i * 83 + time * 45) % VIRTUAL_W);
    const cy = ((i * 59 + time * 130) % 410);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 3 + i);
    ctx.fillStyle = confettiColors[i % confettiColors.length];
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }

  if (sub < 3.4) {
    // "PizzArcade Awards! Il momento è arrivato!"
    drawComicBurst(ctx, VIRTUAL_W / 2, 130, 88 + beat.pulse * 12, 'AWARDS!', PALETTE.gold, -0.04);
    drawPizzino(ctx, VIRTUAL_W / 2, 326 - beat.bounce * 22, {
      scale: 1.32,
      pose: 'jump',
      mood: 'sing',
      costume: 'host',
      squash: beat.pulse * 0.1,
      t: time
    });
    drawSpeechBubble(ctx, VIRTUAL_W / 2 + 165, 235, 'IL MOMENTO!', { bg: PALETTE.cyan });
  } else if (sub < 6.8) {
    // "Ogni voto è una sfida, ogni amico è schierato!"
    drawBuddy(ctx, 210, 345, { shirt: PALETTE.coral, hatColor: PALETTE.gold, bounce: beat.bounce, cheer: true, prop: 'vote', t: time });
    drawBuddy(ctx, 320, 350, { shirt: '#8B5CF6', bounce: 1 - beat.bounce, cheer: true, prop: 'controller', t: time });
    drawBuddy(ctx, 640, 350, { shirt: PALETTE.cyan, bounce: 1 - beat.bounce, cheer: true, prop: 'vote', t: time });
    drawBuddy(ctx, 750, 345, { shirt: '#2ECC71', hatColor: PALETTE.coral, bounce: beat.bounce, cheer: true, prop: 'slice', t: time });
    drawComicBurst(ctx, VIRTUAL_W / 2, 155, 66 + beat.pulse * 10, 'VS!', PALETTE.coral, 0.05, '#FFFFFF');
    drawPizzino(ctx, VIRTUAL_W / 2, 325 - beat.bounce * 16, {
      scale: 1.15,
      pose: 'wave',
      mood: 'sing',
      costume: 'host',
      t: time
    });
  } else if (sub < 10.2) {
    // "Dal Game of the Year fino all'ultima fetta,"
    drawTrophy(ctx, 320, 290 - beat.bounce * 10, 1.55, true);
    drawGameBadge(ctx, 320, 395, 'GAME OF THE YEAR', PALETTE.gold);

    // Open pizza box with lid & last slice!
    ctx.save();
    ctx.translate(650, 345);
    // Tilted open lid behind
    ctx.beginPath();
    ctx.moveTo(-72, -22);
    ctx.lineTo(-56, -78);
    ctx.lineTo(56, -78);
    ctx.lineTo(72, -22);
    ctx.closePath();
    strokeAndFill(ctx, '#C2823D', 4);
    roundRectPath(ctx, -78, -22, 156, 62, 8);
    strokeAndFill(ctx, '#D4954D', 4);
    roundRectPath(ctx, -64, -12, 128, 40, 4);
    strokeAndFill(ctx, '#F7E7CA', 2.5);
    ctx.restore();
    drawPizzino(ctx, 650, 305 - beat.bounce * 20, {
      scale: 1.18,
      pose: 'jump',
      mood: 'love',
      t: time
    });
    drawSpeechBubble(ctx, 650, 185, "L'ULTIMA FETTA!", { bg: PALETTE.gold });
  } else {
    // "Alza il volume, si parte in diretta!"
    drawSpeaker(ctx, 175, 295, beat.pulse, 1.25);
    drawSpeaker(ctx, VIRTUAL_W - 175, 295, beat.pulse, 1.25);
    // Soundwave rings
    ctx.save();
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 4;
    for (let r = 0; r < 3; r++) {
      const rad = 70 + ((time * 160 + r * 45) % 130);
      ctx.globalAlpha = 1 - rad / 210;
      ctx.beginPath();
      ctx.arc(VIRTUAL_W / 2, 260, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    // Giant Volume MAX knob + ON AIR sign
    roundRectPath(ctx, VIRTUAL_W / 2 - 86, 82, 172, 46, 12);
    strokeAndFill(ctx, (Math.floor(time * 4) % 2 === 0) ? PALETTE.coral : '#9E2A1C', 3.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 26px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('● IN DIRETTA!', VIRTUAL_W / 2, 113);

    drawPizzino(ctx, VIRTUAL_W / 2, 330 - beat.bounce * 20, {
      scale: 1.28,
      pose: 'jump',
      mood: 'sing',
      costume: 'host',
      squash: beat.pulse * 0.12,
      t: time
    });
    drawSpeechBubble(ctx, VIRTUAL_W / 2 + 150, 215, 'VOL. MAX!', { bg: PALETTE.gold });
  }
}

const LYRIC_CUES = [
  { t0: 0.0, t1: 4.5, text: '♪ Accensione cabinato PizzArcade... ♪', accent: PALETTE.cyan },
  { t0: 4.5, t1: 9.2, text: '♪ Oh-oh-oh PizzArcade! ♪', accent: PALETTE.gold },
  { t0: 9.2, t1: 13.0, text: 'Insert Coin... SI VA!', accent: PALETTE.coral },
  { t0: 13.0, t1: 27.8, text: '♪ Tutti in pista — Comincia la notte degli Awards! ♪', accent: PALETTE.cyan },
  { t0: 27.8, t1: 31.6, text: 'Da 007 fino a Phantom Blade Zero,', accent: PALETTE.gold },
  { t0: 31.6, t1: 35.4, text: 'Control e Resident Evil, dimmi tu chi è il re vero!', accent: PALETTE.coral },
  { t0: 35.4, t1: 39.2, text: 'Torna Zelda Ocarina, sfonda tutto Gears of War,', accent: '#2ECC71' },
  { t0: 39.2, t1: 44.2, text: 'Forza Horizon a tavoletta, scatta il tifo come al bar!', accent: PALETTE.gold },
  { t0: 44.2, t1: 47.6, text: '19 categorie, una sola verità:', accent: PALETTE.cyan },
  { t0: 47.6, t1: 51.1, text: 'Chi si prende la corona? Ruba tutto GTA!', accent: PALETTE.coral },
  { t0: 51.1, t1: 54.5, text: 'PizzArcade Awards! Il momento è arrivato!', accent: PALETTE.gold },
  { t0: 54.5, t1: 57.9, text: 'Ogni voto è una sfida, ogni amico è schierato!', accent: PALETTE.cyan },
  { t0: 57.9, t1: 61.3, text: "Dal Game of the Year fino all'ultima fetta,", accent: PALETTE.gold },
  { t0: 61.3, t1: 64.9, text: 'Alza il volume, si parte in diretta!', accent: PALETTE.coral },
  { t0: 64.9, t1: 77.5, text: '♪ Oh-oh-oh PizzArcade! Festa sul palco! ♪', accent: PALETTE.gold },
  { t0: 77.5, t1: 94.6, text: '♪ Assolo Arcade — Decollo verso il Secondo Round! ♪', accent: PALETTE.cyan },
  { t0: 94.6, t1: 98.7, text: 'Star Wars vola tra le stelle, Final Fantasy è con noi,', accent: PALETTE.cyan },
  { t0: 98.7, t1: 102.8, text: "Wolverine e Lego Batman, sfida epica d'eroi!", accent: PALETTE.gold },
  { t0: 102.8, t1: 108.0, text: 'E guardando già al futuro tra The Witcher e God of War,', accent: PALETTE.cyan },
  { t0: 108.0, t1: 113.3, text: 'Mentre Fable torna in pista, batte forte il nostro cuor!', accent: PALETTE.coral },
  { t0: 113.3, t1: 116.8, text: 'Player One, sei pronto? La sentenza è solo qua:', accent: PALETTE.gold },
  { t0: 116.8, t1: 120.5, text: 'Chi si prende la corona? Ruba tutto GTA!', accent: PALETTE.coral },
  { t0: 120.5, t1: 123.9, text: 'PizzArcade Awards! Il momento è arrivato!', accent: PALETTE.gold },
  { t0: 123.9, t1: 127.4, text: 'Ogni voto è una sfida, ogni amico è schierato!', accent: PALETTE.cyan },
  { t0: 127.4, t1: 130.9, text: "Dal Game of the Year fino all'ultima fetta,", accent: PALETTE.gold },
  { t0: 130.9, t1: 134.5, text: 'Alza il volume, si parte in diretta!', accent: PALETTE.coral },
  { t0: 134.5, t1: 144.6, text: '♪ Oh-oh-oh PizzArcade! Tutti insieme! ♪', accent: PALETTE.gold },
  { t0: 144.6, t1: 150.2, text: 'Mettetevi comodi! Press Start!', accent: PALETTE.cyan },
  { t0: 150.2, t1: 156.5, text: 'I PizzArcade Awards stanno per iniziare!', accent: PALETTE.gold },
  { t0: 156.5, t1: 168.1, text: '♪ Oh-oh-oh... PIZZARCADE! ♪', accent: PALETTE.coral }
];

const STORY_SCENES = [
  {
    id: 'boot',
    label: '01 • Accensione Arcade',
    start: 0.0,
    end: 4.5,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#0B0718', '#160F30', { stars: true, floorColor: '#130D24', floorY: 420, t: s.time });
      const power = easeOutBack(s.localTime / 1.4);
      // Retro Arcade Cabinet waking up
      ctx.save();
      ctx.translate(VIRTUAL_W / 2, 270);
      ctx.scale(0.85 + power * 0.15, 0.85 + power * 0.15);
      roundRectPath(ctx, -145, -165, 290, 315, 18);
      strokeAndFill(ctx, '#281F4A', 5);
      // Marquee header
      roundRectPath(ctx, -125, -150, 250, 44, 8);
      strokeAndFill(ctx, s.localTime > 1.2 ? PALETTE.coral : '#3A2E66', 3.5);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 24px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PIZZARCADE 2026', 0, -120);
      // CRT Screen
      roundRectPath(ctx, -118, -92, 236, 154, 12);
      strokeAndFill(ctx, s.localTime > 0.8 ? '#152A3E' : '#080610', 4);
      if (s.localTime > 0.8) {
        ctx.fillStyle = PALETTE.cyan;
        ctx.font = '800 26px "Barlow Condensed", sans-serif';
        ctx.fillText('LOADING SHOW...', 0, -18);
        // Cute mini pizza icon inside CRT
        ctx.beginPath();
        ctx.moveTo(-22, 10);
        ctx.lineTo(22, 10);
        ctx.lineTo(0, 44);
        ctx.closePath();
        strokeAndFill(ctx, PALETTE.gold, 3);
      }
      // Joystick & buttons deck
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(-55, 86, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.coral;
      ctx.beginPath();
      ctx.arc(35, 92, 9, 0, Math.PI * 2);
      ctx.arc(65, 86, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (s.localTime > 2.2) {
        drawComicBurst(ctx, 690, 140, 56, 'BZZT!', PALETTE.cyan, 0.14);
      }
    }
  },
  {
    id: 'intro-hello',
    label: '02 • Oh-oh-oh PizzArcade!',
    start: 4.5,
    end: 9.2,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#241447', '#110A22', {
        sunburst: true,
        floorColor: '#1E1538',
        floorY: 405,
        spotlights: true,
        t: s.time
      });
      const pop = easeOutBack(s.localTime / 0.55);
      drawMusicNotes(ctx, VIRTUAL_W / 2, 160, s.time, 4);
      drawPizzino(ctx, VIRTUAL_W / 2, 318 - s.beat.bounce * 24, {
        scale: 1.38 * pop,
        pose: 'wave',
        mood: 'sing',
        squash: s.beat.pulse * 0.1,
        t: s.time
      });
      drawSpeechBubble(ctx, VIRTUAL_W / 2 + 165, 195, 'CIAO AMICI!', { bg: PALETTE.gold });
    }
  },
  {
    id: 'insert-coin',
    label: '03 • Insert Coin — Si Va!',
    start: 9.2,
    end: 13.0,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#2C123E', '#120A22', {
        sunburst: true,
        sunburstColor: 'rgba(255,91,61,0.12)',
        floorColor: '#1D1436',
        floorY: 410,
        t: s.time
      });
      if (s.localTime < 2.2) {
        // Coin dropping into slot
        const dropY = lerp(70, 268, clamp(s.localTime / 1.4, 0, 1));
        ctx.save();
        ctx.translate(340, dropY);
        ctx.beginPath();
        ctx.ellipse(0, 0, 38, 44, 0, 0, Math.PI * 2);
        strokeAndFill(ctx, PALETTE.gold, 4.5);
        ctx.fillStyle = INK;
        ctx.font = '900 28px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('1€', 0, 10);
        ctx.restore();

        // Coin slot
        roundRectPath(ctx, 275, 280, 130, 90, 12);
        strokeAndFill(ctx, '#282047', 4);
        roundRectPath(ctx, 326, 294, 28, 58, 6);
        strokeAndFill(ctx, '#090711', 3);

        drawPizzino(ctx, 610, 315 - s.beat.bounce * 12, {
          scale: 1.15,
          pose: 'point',
          flipX: true,
          mood: 'hype',
          t: s.time
        });
        drawComicBurst(ctx, 208, 168, 62, 'CLINK!', PALETTE.cyan, -0.08);
      } else {
        // SI VA!!
        drawSpeedLines(ctx, s.time, 'rgba(255, 214, 112, 0.45)');
        drawPizzino(ctx, 380, 295 - s.beat.bounce * 28, {
          scale: 1.35,
          pose: 'jump',
          mood: 'hype',
          rot: 0.12,
          t: s.time
        });
        drawComicBurst(ctx, 640, 210, 102 + s.beat.pulse * 12, 'SI VA!!', PALETTE.coral, 0.08, '#FFFFFF');
      }
    }
  },
  {
    id: 'groove-ride',
    label: '04 • Sulla Strada degli Awards',
    start: 13.0,
    end: 27.8,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#1A1144', '#391D5C', {
        grid: true,
        floorColor: '#160E2E',
        floorY: 360,
        stars: true,
        t: s.time
      });
      // Synthwave cartoon sun
      const sunGrad = ctx.createLinearGradient(0, 110, 0, 320);
      sunGrad.addColorStop(0, PALETTE.gold);
      sunGrad.addColorStop(1, PALETTE.coral);
      ctx.beginPath();
      ctx.arc(VIRTUAL_W / 2, 260, 115, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = sunGrad;
      ctx.fill();

      drawSpeedLines(ctx, s.time, 'rgba(53, 230, 201, 0.3)');

      // Flying buddies cheering from the roadside/clouds
      const passX = VIRTUAL_W - ((s.localTime * 190) % (VIRTUAL_W + 240)) + 120;
      drawBuddy(ctx, passX, 345, {
        shirt: PALETTE.cyan,
        bounce: s.beat.bounce,
        cheer: true,
        prop: 'slice',
        scale: 0.9,
        t: s.time
      });

      // Pizzino surfing on a giant arcade gamepad!
      const bob = Math.sin(s.time * 6) * 10;
      ctx.save();
      ctx.translate(420, 330 + bob);
      roundRectPath(ctx, -95, 24, 190, 36, 18);
      strokeAndFill(ctx, '#292247', 4);
      ctx.fillStyle = PALETTE.cyan;
      ctx.fillRect(-62, 37, 24, 10);
      ctx.fillStyle = PALETTE.coral;
      ctx.beginPath();
      ctx.arc(46, 42, 7, 0, Math.PI * 2);
      ctx.arc(68, 42, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawPizzino(ctx, 420, 290 + bob - s.beat.bounce * 8, {
        scale: 1.18,
        pose: 'wave',
        mood: 'cool',
        rot: 0.08,
        t: s.time
      });
      drawMusicNotes(ctx, 420, 185 + bob, s.time, 3);
      if (s.localTime > 7) {
        drawSpeechBubble(ctx, 625, 190 + bob, 'TUTTI PRONTI?!', { bg: PALETTE.gold });
      }
    }
  },
  {
    id: 'verse1-spy-shinobi',
    label: '05 • 007 & Phantom Blade Zero',
    start: 27.8,
    end: 31.6,
    draw(ctx, s) {
      if (s.localTime < 1.9) {
        // 007 Spy stealth!
        drawComicStageBg(ctx, '#121829', '#1D2944', { floorColor: '#101423', floorY: 405, spotlights: true, t: s.time });
        drawGameBadge(ctx, 480, 72, '007 FIRST LIGHT', PALETTE.gold);
        // Giant classic spy circle aperture behind Pizzino
        ctx.beginPath();
        ctx.arc(480, 275, 130, 0, Math.PI * 2);
        strokeAndFill(ctx, 'rgba(255, 214, 112, 0.16)', 4);
        drawPizzino(ctx, 460 + Math.sin(s.localTime * 4) * 24, 315, {
          scale: 1.25,
          pose: 'run',
          mood: 'cool',
          costume: 'spy',
          t: s.time
        });
        drawSpeechBubble(ctx, 645, 200, 'AGENTE PIZZA 007', { bg: '#FFFFFF' });
      } else {
        // Phantom Blade Zero!
        drawComicStageBg(ctx, '#2E1128', '#150B1D', {
          sunburst: true,
          sunburstColor: 'rgba(255,91,61,0.14)',
          floorColor: '#1A0E24',
          floorY: 405,
          t: s.time
        });
        drawGameBadge(ctx, 480, 72, 'PHANTOM BLADE ZERO', PALETTE.coral);
        drawSpeedLines(ctx, s.time, 'rgba(255, 255, 255, 0.4)');
        drawPizzino(ctx, 440, 305 - s.beat.bounce * 16, {
          scale: 1.25,
          pose: 'jump',
          mood: 'hype',
          costume: 'shinobi',
          t: s.time
        });
        drawComicBurst(ctx, 665, 215, 72, 'SHING!', '#DDF6FF', 0.12);
      }
    }
  },
  {
    id: 'verse1-control-re',
    label: '06 • Control & Resident Evil',
    start: 31.6,
    end: 35.4,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#1A1334', '#2A183B', { floorColor: '#140F26', floorY: 405, t: s.time });
      drawGameBadge(ctx, 260, 72, 'CONTROL RESONANT', PALETTE.coral);
      drawGameBadge(ctx, 700, 72, 'RESIDENT EVIL', PALETTE.cyan);

      // Left: Pizzino floating with telekinetic cubes!
      const floatY = Math.sin(s.time * 4) * 14;
      for (let c = 0; c < 4; c++) {
        const a = s.time * 2.5 + (c * Math.PI) / 2;
        const cx = 270 + Math.cos(a) * 95;
        const cy = 275 + Math.sin(a) * 55;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(s.time * 2 + c);
        roundRectPath(ctx, -16, -16, 32, 32, 4);
        strokeAndFill(ctx, c % 2 === 0 ? PALETTE.coral : PALETTE.cyan, 3);
        ctx.restore();
      }
      drawPizzino(ctx, 270, 285 + floatY, { scale: 1.08, pose: 'wave', mood: 'shocked', t: s.time });

      // Right: Cute goofy cartoon zombie peeking around spooky door!
      roundRectPath(ctx, 645, 165, 110, 240, 8);
      strokeAndFill(ctx, '#4B3227', 4);
      ctx.save();
      ctx.translate(615 + Math.sin(s.time * 5) * 10, 320);
      roundRectPath(ctx, -20, -4, 40, 40, 12);
      strokeAndFill(ctx, '#516B58', 3.5);
      ctx.beginPath();
      ctx.arc(0, -24, 22, 0, Math.PI * 2);
      strokeAndFill(ctx, '#7FD97A', 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-7, -26, 6, 0, Math.PI * 2);
      ctx.arc(7, -26, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-7, -26, 2.5, 0, Math.PI * 2);
      ctx.arc(7, -26, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawSpeechBubble(ctx, 480, 165, 'CHI È IL RE VERO?!', { bg: PALETTE.gold });
    }
  },
  {
    id: 'verse1-zelda-gears',
    label: '07 • Zelda Ocarina & Gears of War',
    start: 35.4,
    end: 39.2,
    draw(ctx, s) {
      if (s.localTime < 1.9) {
        // Peaceful Zelda Ocarina doodle!
        drawComicStageBg(ctx, '#1E5B78', '#3EA875', { floorColor: '#2D8652', floorY: 400, t: s.time });
        drawGameBadge(ctx, 480, 72, 'ZELDA: OCARINA OF TIME', PALETTE.gold);
        drawPizzino(ctx, 480, 315 - s.beat.bounce * 8, {
          scale: 1.24,
          pose: 'idle',
          mood: 'happy',
          costume: 'link',
          t: s.time
        });
        drawMusicNotes(ctx, 480, 190, s.time, 5);
      } else {
        // SMASH!! Gears of War buddy breaks through brick wall!
        const shake = s.reducedMotion ? 0 : Math.max(0, 1 - (s.localTime - 1.9) * 1.8) * 12;
        ctx.save();
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        drawComicStageBg(ctx, '#381B1E', '#1E111B', { floorColor: '#29171B', floorY: 405, t: s.time });

        // Flying bricks
        const smashT = s.localTime - 1.9;
        for (let b = 0; b < 8; b++) {
          const ang = (b * Math.PI) / 4;
          const dist = 45 + smashT * 180;
          ctx.save();
          ctx.translate(480 + Math.cos(ang) * dist, 270 + Math.sin(ang) * dist);
          ctx.rotate(smashT * 6 + b);
          roundRectPath(ctx, -20, -11, 40, 22, 3);
          strokeAndFill(ctx, '#B84A39', 3);
          ctx.restore();
        }
        drawGameBadge(ctx, 480, 72, 'GEARS OF WAR: E-DAY', PALETTE.coral);
        drawBuddy(ctx, 480, 325, { shirt: '#5B6C7D', hatColor: '#374151', scale: 1.45, bounce: s.beat.bounce, cheer: true, t: s.time });
        drawComicBurst(ctx, 685, 200, 76, 'SFONDA!', PALETTE.gold, 0.1);
        ctx.restore();
      }
    }
  },
  {
    id: 'verse1-forza-bar',
    label: '08 • Forza Horizon & Tifo al Bar',
    start: 39.2,
    end: 44.2,
    draw(ctx, s) {
      if (s.localTime < 2.6) {
        // Forza Horizon zooming car!
        drawComicStageBg(ctx, '#FF9E44', '#FF5B3D', { floorColor: '#2B2538', floorY: 380, t: s.time });
        drawGameBadge(ctx, 480, 72, 'FORZA HORIZON 6', PALETTE.gold);
        drawSpeedLines(ctx, s.time, 'rgba(255,255,255,0.55)');

        const carX = lerp(-120, 1020, clamp(s.localTime / 2.5, 0, 1));
        // Little red convertible
        ctx.save();
        ctx.translate(carX, 345);
        // Flame exhaust
        drawStar(ctx, -108, 12, 6, 26 + s.beat.pulse * 12, 12, PALETTE.gold, 3);
        drawPizzino(ctx, -6, -34, { scale: 0.78, pose: 'wave', mood: 'hype', costume: 'racer', t: s.time });
        roundRectPath(ctx, -90, -14, 180, 48, 16);
        strokeAndFill(ctx, '#E63946', 4);
        ctx.fillStyle = PALETTE.gold;
        ctx.fillRect(-85, 6, 170, 8);
        // Wheels
        [-52, 52].forEach((wx) => {
          ctx.beginPath();
          ctx.arc(wx, 34, 21, 0, Math.PI * 2);
          strokeAndFill(ctx, '#181427', 4);
          ctx.beginPath();
          ctx.arc(wx, 34, 9, 0, Math.PI * 2);
          strokeAndFill(ctx, '#D1D5DB', 2);
        });
        ctx.restore();
        drawComicBurst(ctx, 250, 175, 76, 'VROOOM!', '#FFFFFF', -0.09);
      } else {
        // Bar Ciro cheering squad!
        drawComicStageBg(ctx, '#2C1B3D', '#1A1128', { floorColor: '#4A2C22', floorY: 380, t: s.time });
        // Neon BAR sign
        roundRectPath(ctx, 360, 56, 240, 52, 12);
        strokeAndFill(ctx, '#140E24', 4);
        ctx.fillStyle = PALETTE.gold;
        ctx.font = '900 30px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('☕ BAR PIZZARCADE', 480, 91);

        // Bar counter
        roundRectPath(ctx, 130, 328, 700, 75, 10);
        strokeAndFill(ctx, '#8A4F2B', 4);

        drawBuddy(ctx, 230, 295, { shirt: PALETTE.coral, hatColor: PALETTE.gold, bounce: s.beat.bounce, cheer: true, prop: 'slice', t: s.time });
        drawPizzino(ctx, 480, 285 - s.beat.bounce * 18, { scale: 1.15, pose: 'jump', mood: 'hype', t: s.time });
        drawBuddy(ctx, 730, 295, { shirt: PALETTE.cyan, bounce: 1 - s.beat.bounce, cheer: true, prop: 'vote', t: s.time });
        drawSpeechBubble(ctx, 480, 158, 'OLÉÉÉ! DAI RAGAZZI!', { bg: PALETTE.gold });
      }
    }
  },
  {
    id: 'prechorus1-19',
    label: '09 • 19 Categorie',
    start: 44.2,
    end: 47.6,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#1B133A', '#0E091E', {
        sunburst: true,
        floorColor: '#191133',
        floorY: 410,
        spotlights: true,
        t: s.time
      });
      // Fan of 19 cards!
      for (let i = -4; i <= 4; i++) {
        ctx.save();
        ctx.translate(VIRTUAL_W / 2, 330);
        ctx.rotate(i * 0.17 + Math.sin(s.time * 4 + i) * 0.03);
        roundRectPath(ctx, -34, -185, 68, 96, 8);
        strokeAndFill(ctx, i === 0 ? PALETTE.gold : '#271E47', 3.5);
        ctx.fillStyle = i === 0 ? INK : PALETTE.gold;
        ctx.font = '800 20px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(i === 0 ? '★' : String(10 + i), 0, -130);
        ctx.restore();
      }
      drawComicBurst(ctx, 215, 190, 68 + s.beat.pulse * 8, '19!', PALETTE.cyan, -0.1);
      drawPizzino(ctx, VIRTUAL_W / 2, 326 - s.beat.bounce * 16, {
        scale: 1.2,
        pose: 'point',
        mood: 'sing',
        costume: 'host',
        t: s.time
      });
    }
  },
  {
    id: 'prechorus1-gta',
    label: '10 • Ruba Tutto GTA!',
    start: 47.6,
    end: 51.1,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#2C1232', '#12081B', { floorColor: '#1C112B', floorY: 405, spotlights: true, t: s.time });
      drawGameBadge(ctx, 480, 72, 'GRAND THEFT AUTO VI', PALETTE.coral);

      // Wanted stars blinking top right
      const starsLit = 1 + Math.floor(s.localTime * 2) % 5;
      for (let k = 0; k < 5; k++) {
        drawStar(ctx, 690 + k * 42, 118, 5, 15, 7, k < starsLit ? PALETTE.gold : '#33294E', 2.5);
      }

      // Velvet pedestal
      roundRectPath(ctx, 395, 320, 170, 90, 10);
      strokeAndFill(ctx, '#4B285C', 4);

      if (s.localTime < 1.3) {
        drawCrown(ctx, 480, 290 - Math.sin(s.time * 6) * 6, 1.1, 0);
        drawPizzino(ctx, 220, 325, { scale: 1.08, pose: 'point', mood: 'happy', t: s.time });
      } else {
        // Bandit swoops across grabbing the crown!
        const bx = lerp(470, 960, clamp((s.localTime - 1.3) / 1.9, 0, 1));
        drawBandit(ctx, bx, 320, { scale: 1.22, carryingCrown: true, t: s.time });
        drawPizzino(ctx, 230, 325 - s.beat.bounce * 8, { scale: 1.15, pose: 'wave', mood: 'shocked', t: s.time });
        drawComicBurst(ctx, 480, 210, 68, 'YOINK!', PALETTE.coral, -0.07, '#FFFFFF');
      }
    }
  },
  {
    id: 'chorus-1',
    label: '11 • Ritornello PizzArcade Awards!',
    start: 51.1,
    end: 64.9,
    draw: drawChorusCelebration
  },
  {
    id: 'party-1',
    label: '12 • Oh-oh-oh PizzArcade!',
    start: 64.9,
    end: 77.5,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#211148', '#0D081D', {
        sunburst: true,
        sunburstColor: 'rgba(53, 230, 201, 0.08)',
        floorColor: '#191033',
        floorY: 405,
        spotlights: true,
        t: s.time
      });
      // Equalizer bars behind the squad
      const barColors = [PALETTE.coral, PALETTE.gold, PALETTE.cyan];
      for (let i = 0; i < 14; i++) {
        const bh = 45 + Math.abs(Math.sin(s.time * 8 + i * 0.7)) * 135;
        roundRectPath(ctx, 90 + i * 58, 405 - bh, 38, bh, 6);
        ctx.fillStyle = barColors[i % barColors.length];
        ctx.globalAlpha = 0.28;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      drawBuddy(ctx, 205, 345, { shirt: PALETTE.coral, hatColor: PALETTE.gold, bounce: s.beat.bounce, cheer: true, t: s.time });
      drawBuddy(ctx, 755, 345, { shirt: PALETTE.cyan, hatColor: PALETTE.coral, bounce: s.beat.bounce, cheer: true, t: s.time });
      drawPizzino(ctx, VIRTUAL_W / 2, 315 - s.beat.bounce * 26, {
        scale: 1.32,
        pose: 'dance',
        mood: 'sing',
        squash: s.beat.pulse * 0.12,
        t: s.time
      });
      drawMusicNotes(ctx, VIRTUAL_W / 2, 165, s.time, 5);
    }
  },
  {
    id: 'synth-rush',
    label: '13 • Sfida Arcade & Decollo',
    start: 77.5,
    end: 94.6,
    draw(ctx, s) {
      if (s.localTime < 8.5) {
        // Intense arcade joystick mashing
        drawComicStageBg(ctx, '#161134', '#261447', { floorColor: '#150F2B', floorY: 405, stars: true, t: s.time });
        drawGameBadge(ctx, 480, 72, 'HIGH SCORE: 99.999!', PALETTE.gold);
        // Oversized arcade stick
        roundRectPath(ctx, 430, 320, 210, 88, 12);
        strokeAndFill(ctx, '#2C2352', 4);
        const tilt = Math.sin(s.time * 24) * 0.35;
        ctx.save();
        ctx.translate(495, 320);
        ctx.rotate(tilt);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -56);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -60, 18, 0, Math.PI * 2);
        strokeAndFill(ctx, PALETTE.coral, 3.5);
        ctx.restore();

        drawPizzino(ctx, 320, 325 - s.beat.bounce * 12, {
          scale: 1.2,
          pose: 'point',
          mood: 'hype',
          t: s.time
        });
        if (Math.floor(s.time * 4) % 2 === 0) {
          drawComicBurst(ctx, 645, 225, 58, 'TAP!', PALETTE.cyan, 0.14);
        }
      } else {
        // Rocket blasting to the stars for Verse 2!
        drawComicStageBg(ctx, '#0B0B2A', '#221549', { stars: true, floorColor: null, t: s.time });
        drawSpeedLines(ctx, s.time, 'rgba(255, 214, 112, 0.35)');
        const rx = lerp(120, 840, (s.localTime - 8.5) / 8.6);
        const ry = 260 + Math.sin(s.time * 5) * 26;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(0.12);
        drawStar(ctx, -84, 0, 6, 30 + s.beat.pulse * 12, 13, PALETTE.coral, 3);
        roundRectPath(ctx, -64, -30, 128, 60, 28);
        strokeAndFill(ctx, PALETTE.gold, 4);
        ctx.beginPath();
        ctx.arc(20, 0, 18, 0, Math.PI * 2);
        strokeAndFill(ctx, PALETTE.cyan, 3);
        ctx.restore();
        drawPizzino(ctx, rx - 10, ry - 52, { scale: 0.72, pose: 'wave', mood: 'hype', t: s.time });
      }
    }
  },
  {
    id: 'verse2-space-ff',
    label: '14 • Star Wars & Final Fantasy',
    start: 94.6,
    end: 98.7,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#060718', '#151238', { stars: true, floorColor: null, t: s.time });
      drawGameBadge(ctx, 270, 72, 'STAR WARS', PALETTE.gold);
      drawGameBadge(ctx, 690, 72, 'FINAL FANTASY', PALETTE.cyan);

      // Left: Pizzino in tiny triangle cartoon starfighter!
      const sx = 270 + Math.sin(s.time * 4) * 35;
      const sy = 250 + Math.cos(s.time * 5) * 22;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.beginPath();
      ctx.moveTo(64, 0);
      ctx.lineTo(-42, -36);
      ctx.lineTo(-24, 0);
      ctx.lineTo(-42, 36);
      ctx.closePath();
      strokeAndFill(ctx, '#E5E7EB', 4);
      ctx.restore();
      drawPizzino(ctx, sx - 8, sy - 32, { scale: 0.7, pose: 'wave', mood: 'hype', t: s.time });
      // Cartoon laser pews
      ctx.strokeStyle = PALETTE.cyan;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sx + 80, sy - 10);
      ctx.lineTo(sx + 135, sy - 10);
      ctx.stroke();

      // Right: Cute spiky-haired buddy lifting huge cartoon sword!
      drawBuddy(ctx, 695, 310, { shirt: '#2A4065', scale: 1.15, bounce: s.beat.bounce, cheer: true, t: s.time });
      ctx.save();
      ctx.translate(730, 265 - s.beat.bounce * 10);
      ctx.rotate(-0.45);
      roundRectPath(ctx, -12, -135, 24, 130, 4);
      strokeAndFill(ctx, '#CBD5E1', 3.5);
      roundRectPath(ctx, -20, -6, 40, 12, 3);
      strokeAndFill(ctx, PALETTE.gold, 3);
      ctx.restore();
    }
  },
  {
    id: 'verse2-heroes',
    label: '15 • Wolverine & Lego Batman',
    start: 98.7,
    end: 102.8,
    draw(ctx, s) {
      // Diagonal comic split!
      ctx.fillStyle = '#E59A28';
      ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
      ctx.beginPath();
      ctx.moveTo(520, 0);
      ctx.lineTo(VIRTUAL_W, 0);
      ctx.lineTo(VIRTUAL_W, VIRTUAL_H);
      ctx.lineTo(440, VIRTUAL_H);
      ctx.closePath();
      strokeAndFill(ctx, '#1E2547', 6);

      drawGameBadge(ctx, 235, 72, "MARVEL'S WOLVERINE", '#FFFFFF');
      drawGameBadge(ctx, 725, 72, 'LEGO BATMAN', PALETTE.gold);

      // Left: Wolverine Pizzino!
      drawPizzino(ctx, 250, 305 - s.beat.bounce * 18, {
        scale: 1.24,
        pose: 'point',
        mood: 'hype',
        costume: 'wolverine',
        t: s.time
      });
      drawComicBurst(ctx, 135, 195, 56, 'SNIKT!', '#FFFFFF', -0.1);

      // Right: Blocky square-brick mini bat-hero!
      ctx.save();
      ctx.translate(715, 315 - s.beat.bounce * 18);
      // Cape
      ctx.beginPath();
      ctx.moveTo(-42, -12);
      ctx.lineTo(-65, 56);
      ctx.lineTo(65, 56);
      ctx.lineTo(42, -12);
      ctx.closePath();
      strokeAndFill(ctx, '#111827', 3.5);
      // Blocky torso
      roundRectPath(ctx, -34, -10, 68, 52, 6);
      strokeAndFill(ctx, '#334155', 4);
      // Yellow utility belt
      ctx.fillStyle = PALETTE.gold;
      ctx.fillRect(-32, 26, 64, 12);
      // Square brick head + pointy ears
      roundRectPath(ctx, -28, -68, 56, 54, 8);
      strokeAndFill(ctx, '#1E293B', 4);
      ctx.beginPath();
      ctx.moveTo(-26, -66);
      ctx.lineTo(-24, -96);
      ctx.lineTo(-10, -66);
      ctx.closePath();
      strokeAndFill(ctx, '#1E293B', 3.5);
      ctx.beginPath();
      ctx.moveTo(26, -66);
      ctx.lineTo(24, -96);
      ctx.lineTo(10, -66);
      ctx.closePath();
      strokeAndFill(ctx, '#1E293B', 3.5);
      // Glowing white cartoon eyes
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-17, -46, 12, 7);
      ctx.fillRect(5, -46, 12, 7);
      ctx.restore();
      drawComicBurst(ctx, 825, 195, 56, 'POW!', PALETTE.gold, 0.12);
    }
  },
  {
    id: 'verse2-future',
    label: '16 • Guardando al Futuro',
    start: 102.8,
    end: 108.0,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#181842', '#2E225E', { stars: true, floorColor: '#1E163B', floorY: 405, t: s.time });
      drawGameBadge(ctx, 480, 72, 'THE WITCHER 4  •  GOD OF WAR', PALETTE.cyan);

      // Left: Pizzino peeking into a giant cartoon brass telescope!
      drawPizzino(ctx, 210, 325, { scale: 1.15, pose: 'point', mood: 'happy', t: s.time });
      ctx.save();
      ctx.translate(295, 290);
      ctx.rotate(-0.24);
      roundRectPath(ctx, -30, -14, 130, 28, 8);
      strokeAndFill(ctx, PALETTE.goldDeep, 4);
      ctx.fillStyle = PALETTE.cyan;
      ctx.fillRect(92, -12, 10, 24);
      ctx.restore();

      // Glowing future thought cloud on the right! (Outline circles first, then fluffy fill)
      ctx.save();
      ctx.translate(680, 225);
      const puffs = [
        { cx: -70, cy: 10, r: 62 },
        { cx: 0, cy: -24, r: 78 },
        { cx: 75, cy: 10, r: 62 },
        { cx: 0, cy: 36, r: 70 }
      ];
      ctx.fillStyle = INK;
      puffs.forEach((pf) => {
        ctx.beginPath();
        ctx.arc(pf.cx, pf.cy, pf.r + 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#EDE9FE';
      puffs.forEach((pf) => {
        ctx.beginPath();
        ctx.arc(pf.cx, pf.cy, pf.r, 0, Math.PI * 2);
        ctx.fill();
      });
      // Witcher-style dual swords + Wolf badge doodle
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-78, 35);
      ctx.lineTo(-32, -45);
      ctx.moveTo(-36, 35);
      ctx.lineTo(-82, -45);
      ctx.stroke();
      // God of War glowing icy axe doodle
      ctx.beginPath();
      ctx.moveTo(45, 42);
      ctx.lineTo(45, -42);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(45, -40);
      ctx.quadraticCurveTo(86, -42, 74, -8);
      ctx.lineTo(45, -16);
      ctx.closePath();
      strokeAndFill(ctx, PALETTE.cyan, 3);
      ctx.restore();
    }
  },
  {
    id: 'verse2-fable-heart',
    label: '17 • Fable & Cuore Che Batte',
    start: 108.0,
    end: 113.3,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#2F4858', '#3E6B65', { floorColor: '#2B5343', floorY: 405, t: s.time });
      drawGameBadge(ctx, 480, 72, 'FABLE', PALETTE.gold);

      // Open storybook
      ctx.save();
      ctx.translate(480, 360);
      roundRectPath(ctx, -185, -30, 185, 76, 8);
      strokeAndFill(ctx, PALETTE.cream, 4);
      roundRectPath(ctx, 0, -30, 185, 76, 8);
      strokeAndFill(ctx, '#F3E3C3', 4);
      ctx.strokeStyle = 'rgba(19, 13, 34, 0.25)';
      ctx.lineWidth = 2.5;
      for (let ln = -14; ln <= 26; ln += 13) {
        ctx.beginPath();
        ctx.moveTo(-160, ln);
        ctx.lineTo(-24, ln);
        ctx.moveTo(24, ln);
        ctx.lineTo(160, ln);
        ctx.stroke();
      }
      ctx.restore();

      // Cute fairytale castle turret popping out
      roundRectPath(ctx, 290, 215, 92, 118, 6);
      strokeAndFill(ctx, '#D8C7E8', 4);
      ctx.beginPath();
      ctx.moveTo(282, 215);
      ctx.lineTo(336, 145);
      ctx.lineTo(390, 215);
      ctx.closePath();
      strokeAndFill(ctx, PALETTE.coral, 4);

      // Giant pulsing cartoon heart!
      const hScale = 1 + s.beat.pulse * 0.24;
      ctx.save();
      ctx.translate(615, 238);
      ctx.scale(hScale, hScale);
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.bezierCurveTo(-84, -8, -48, -76, 0, -30);
      ctx.bezierCurveTo(48, -76, 84, -8, 0, 48);
      ctx.closePath();
      strokeAndFill(ctx, PALETTE.coral, 4.5);
      ctx.restore();
      drawComicBurst(ctx, 735, 165, 48, 'BUM!', PALETTE.gold, 0.14);

      drawPizzino(ctx, 470, 305 - s.beat.bounce * 12, { scale: 1.05, pose: 'wave', mood: 'love', t: s.time });
    }
  },
  {
    id: 'prechorus2-playerone',
    label: '18 • Player One, Sei Pronto?',
    start: 113.3,
    end: 120.5,
    draw(ctx, s) {
      if (s.localTime < 3.5) {
        // Player One close-up!
        drawComicStageBg(ctx, '#1A1038', '#0D081F', {
          sunburst: true,
          sunburstColor: 'rgba(53,230,201,0.1)',
          floorColor: '#191136',
          floorY: 410,
          t: s.time
        });
        drawPizzino(ctx, 360, 315 - s.beat.bounce * 14, {
          scale: 1.38,
          pose: 'point',
          mood: 'hype',
          t: s.time
        });
        drawSpeechBubble(ctx, 645, 200, 'PLAYER ONE, SEI PRONTO?!', { bg: PALETTE.gold, maxWidth: 290, fontSize: 25 });
      } else {
        // GTA Getaway car repeat joke!
        drawComicStageBg(ctx, '#2C1232', '#12081B', { floorColor: '#1D122C', floorY: 405, t: s.time });
        drawGameBadge(ctx, 480, 72, 'RUBA TUTTO GTA!', PALETTE.coral);
        const carX = lerp(220, 980, clamp((s.localTime - 3.5) / 3.3, 0, 1));
        drawBandit(ctx, carX, 320, { scale: 1.25, carryingCrown: true, t: s.time });
        drawPizzino(ctx, 190, 325, { scale: 1.15, pose: 'wave', mood: 'shocked', t: s.time });
        drawComicBurst(ctx, 510, 195, 68, 'DI NUOVO?!', PALETTE.gold, -0.06);
      }
    }
  },
  {
    id: 'chorus-2',
    label: '19 • Gran Ritornello Finale!',
    start: 120.5,
    end: 134.5,
    draw: drawChorusCelebration
  },
  {
    id: 'party-2',
    label: '20 • Tutti sul Palco!',
    start: 134.5,
    end: 144.6,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#26134B', '#0E081F', {
        sunburst: true,
        floorColor: '#1B1136',
        floorY: 405,
        spotlights: true,
        stars: true,
        t: s.time
      });
      drawBuddy(ctx, 165, 345, { shirt: PALETTE.coral, hatColor: PALETTE.gold, bounce: s.beat.bounce, cheer: true, prop: 'slice', t: s.time });
      drawBuddy(ctx, 315, 345, { shirt: '#8B5CF6', bounce: 1 - s.beat.bounce, cheer: true, prop: 'vote', t: s.time });
      drawPizzino(ctx, VIRTUAL_W / 2, 312 - s.beat.bounce * 28, {
        scale: 1.36,
        pose: 'jump',
        mood: 'sing',
        costume: 'host',
        squash: s.beat.pulse * 0.14,
        t: s.time
      });
      drawBuddy(ctx, 645, 345, { shirt: PALETTE.cyan, bounce: 1 - s.beat.bounce, cheer: true, prop: 'controller', t: s.time });
      drawBuddy(ctx, 795, 345, { shirt: '#2ECC71', hatColor: PALETTE.coral, bounce: s.beat.bounce, cheer: true, prop: 'slice', t: s.time });
    }
  },
  {
    id: 'comfy-press-start',
    label: '21 • Mettetevi Comodi — Press Start!',
    start: 144.6,
    end: 150.2,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#22143D', '#10091E', { floorColor: '#1B1133', floorY: 410, t: s.time });
      // Cozy red armchair on the left
      ctx.save();
      ctx.translate(275, 330);
      roundRectPath(ctx, -84, -64, 168, 125, 22);
      strokeAndFill(ctx, '#C93B3B', 4);
      roundRectPath(ctx, -104, -14, 34, 78, 14);
      strokeAndFill(ctx, '#A52B2B', 4);
      roundRectPath(ctx, 70, -14, 34, 78, 14);
      strokeAndFill(ctx, '#A52B2B', 4);
      ctx.restore();
      drawPizzino(ctx, 275, 295, { scale: 1.08, pose: 'sit', mood: 'happy', t: s.time });

      // Popcorn tub
      roundRectPath(ctx, 130, 315, 44, 52, 6);
      strokeAndFill(ctx, '#FFFFFF', 3);
      ctx.fillStyle = PALETTE.coral;
      ctx.fillRect(140, 317, 10, 48);
      ctx.fillRect(158, 317, 10, 48);

      // Giant glowing PRESS START button on the right!
      const pressed = s.localTime > 2.4 && Math.floor(s.localTime * 5) % 2 === 0;
      roundRectPath(ctx, 510, 335, 270, 74, 16);
      strokeAndFill(ctx, '#292247', 4);
      roundRectPath(ctx, 528, pressed ? 302 : 284, 234, 54, 18);
      strokeAndFill(ctx, PALETTE.coral, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 28px "Barlow Condensed", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PRESS START!', 645, pressed ? 336 : 318);
      if (s.localTime > 2.4) {
        drawComicBurst(ctx, 645, 195, 74, 'START!', PALETTE.gold, -0.06);
      }
    }
  },
  {
    id: 'starting-soon',
    label: '22 • Stanno per Iniziare!',
    start: 150.2,
    end: 156.5,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#2A164E', '#0D081D', {
        sunburst: true,
        floorColor: '#191136',
        floorY: 405,
        spotlights: true,
        stars: true,
        t: s.time
      });
      const rise = easeOutBack(s.localTime / 1.4);
      drawTrophy(ctx, VIRTUAL_W / 2, lerp(395, 240, rise), 1.65, true);
      drawPizzino(ctx, 250, 326 - s.beat.bounce * 18, { scale: 1.15, pose: 'wave', mood: 'hype', costume: 'host', t: s.time });
      drawBuddy(ctx, 710, 345, { shirt: PALETTE.cyan, hatColor: PALETTE.gold, bounce: s.beat.bounce, cheer: true, prop: 'slice', t: s.time });
      drawComicBurst(ctx, VIRTUAL_W / 2, 98, 74 + s.beat.pulse * 12, 'SI INIZIA!', PALETTE.gold, 0);
    }
  },
  {
    id: 'finale',
    label: '23 • PIZZARCADE!',
    start: 156.5,
    end: STORY_DURATION_SEC + 1,
    draw(ctx, s) {
      drawComicStageBg(ctx, '#2C144C', '#0C071B', {
        sunburst: true,
        floorColor: '#1D133C',
        floorY: 405,
        spotlights: true,
        stars: true,
        t: s.time
      });
      // Fireworks
      [
        { x: 185, y: 145, color: PALETTE.gold },
        { x: 775, y: 135, color: PALETTE.cyan },
        { x: 480, y: 105, color: PALETTE.coral }
      ].forEach((fw, idx) => {
        drawStar(ctx, fw.x, fw.y, 10, 44 + Math.sin(s.time * 6 + idx) * 12, 16, fw.color, 3);
      });

      drawBuddy(ctx, 215, 345, { shirt: PALETTE.coral, hatColor: PALETTE.gold, bounce: s.beat.bounce, cheer: true, prop: 'vote', t: s.time });
      drawBuddy(ctx, 745, 345, { shirt: PALETTE.cyan, hatColor: PALETTE.coral, bounce: s.beat.bounce, cheer: true, prop: 'slice', t: s.time });

      const slam = s.localTime > 8.2 ? 1 + Math.sin(s.localTime * 12) * 0.05 : 1;
      drawTrophy(ctx, 590, 320 - s.beat.bounce * 12, 1.35, true);
      drawPizzino(ctx, 435, 315 - s.beat.bounce * 22, {
        scale: 1.35 * slam,
        pose: 'jump',
        mood: 'hype',
        costume: 'host',
        squash: s.beat.pulse * 0.12,
        t: s.time
      });
      if (s.localTime > 7.8) {
        ctx.save();
        ctx.translate(VIRTUAL_W / 2, 124);
        ctx.rotate(-0.025);
        roundRectPath(ctx, -210, -44, 420, 88, 20);
        strokeAndFill(ctx, PALETTE.gold, 5);
        ctx.fillStyle = INK;
        ctx.font = '900 52px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PIZZARCADE!', 0, 3, 380);
        ctx.restore();
      }
    }
  }
];

  class PreShowClipPlayer extends CartoonClipPlayer {
    constructor(options) {
      super({
        ...options,
        storyDuration: STORY_DURATION_SEC,
        bpm: 139.1,
        scenes: STORY_SCENES,
        lyricCues: LYRIC_CUES
      });
    }
  }

  window.PizzArcade = window.PizzArcade || {};
  window.PizzArcade.STORY_DURATION_SEC = STORY_DURATION_SEC;
  window.PizzArcade.PreShowClipPlayer = PreShowClipPlayer;
})();
