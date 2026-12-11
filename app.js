(() => {
  'use strict';

  const {
    ShowAudioEngine,
    PreShowClipPlayer,
    PostShowClipPlayer,
    PizzinoCompanion,
    STORY_DURATION_SEC,
    OUTRO_DURATION_SEC,
    createIconSvg,
    prefersReducedMotion,
    loadWinnersData,
    formatVotesText,
    getGotyCategory,
    isGotyCategory,
    renderAwardsPodium
  } = window.PizzArcade || {};

  const COMPLETED_STORAGE_KEY = 'pizzarcade_awards_2026_archive_completed_v1';
  const DATA_URL = './data/winners.json';
  const SUSPENSE_DURATION_MS = 3000;
  const POST_REVEAL_HOLD_MS = 3000;
  const FAREWELL_DURATION_MS = 8000;

  const audioEngine = new ShowAudioEngine();

  const state = {
    mode: 'loading', // loading | intro | presenting | outro | consultable
    categories: [],
    revealedIds: new Set(),
    activeCategoryId: null,
    lastFocusedElement: null,
    restoreFocusOnClose: false,
    suspenseTimers: [],
    activeTimers: new Set(),
    presentationRunId: 0,
    confettiFrame: null,
    isIntroOpen: false,
    isOutroOpen: false,
    introTransitionTimer: null,
    outroTransitionTimer: null,
    pizzinoEnterTimer: null,
    clipPlayer: null,
    outroClipPlayer: null,
    pizzino: null,
    particleFrames: {
      intro: null,
      outro: null
    }
  };

  const dom = {
    cardsGrid: document.getElementById('cardsGrid'),
    categoriesSection: document.getElementById('categorie'),
    categoriesHint: document.getElementById('categoriesHint'),
    loadError: document.getElementById('loadError'),
    revealCountText: document.getElementById('revealCountText'),
    muteToggleBtn: document.getElementById('muteToggleBtn'),
    replayShowBtn: document.getElementById('replayShowBtn'),
    replayShowHeroBtn: document.getElementById('replayShowHeroBtn'),
    announcementNote: document.getElementById('announcementNote'),
    articleLink: document.getElementById('articleLink'),
    modal: document.getElementById('winnerModal'),
    modalCloseBtn: document.getElementById('modalCloseBtn'),
    modalBackBtn: document.getElementById('modalBackBtn'),
    modalCatPill: document.getElementById('modalCatPill'),
    modalCatIt: document.getElementById('modalCatIt'),
    modalCatEn: document.getElementById('modalCatEn'),
    modalRibbonText: document.getElementById('modalRibbonText'),
    modalWinnerTitle: document.getElementById('modalWinnerTitle'),
    modalMedia: document.getElementById('modalMedia'),
    modalVotesValue: document.getElementById('modalVotesValue'),
    modalVotesLabel: document.getElementById('modalVotesLabel'),
    modalVoteShareWrap: document.getElementById('modalVoteShareWrap'),
    modalVotePercent: document.getElementById('modalVotePercent'),
    modalVoteBar: document.getElementById('modalVoteBar'),
    modalNomineesWrap: document.getElementById('modalNomineesWrap'),
    modalNomineesLabel: document.getElementById('modalNomineesLabel'),
    modalNomineesList: document.getElementById('modalNomineesList'),
    confettiCanvas: document.getElementById('confettiCanvas'),
    introOverlay: document.getElementById('introOverlay'),
    introSkipBtn: document.getElementById('introSkipBtn'),
    introMuteBtn: document.getElementById('introMuteBtn'),
    introAudioBtn: document.getElementById('introAudioBtn'),
    introAudioStatusText: document.getElementById('introAudioStatusText'),
    introParticlesCanvas: document.getElementById('introParticlesCanvas'),
    introClipCanvas: document.getElementById('introClipCanvas'),
    introClipSceneBadge: document.getElementById('introClipSceneBadge'),
    introClipSoundPrompt: document.getElementById('introClipSoundPrompt'),
    introClipProgressFill: document.getElementById('introClipProgressFill'),
    introClipTimeText: document.getElementById('introClipTimeText'),
    outroOverlay: document.getElementById('outroOverlay'),
    outroMuteBtn: document.getElementById('outroMuteBtn'),
    outroAudioBtn: document.getElementById('outroAudioBtn'),
    outroAudioStatusText: document.getElementById('outroAudioStatusText'),
    outroBackBtn: document.getElementById('outroBackBtn'),
    outroArticleLink: document.getElementById('outroArticleLink'),
    outroGotyCard: document.getElementById('outroGotyCard'),
    outroGotyWinnerName: document.getElementById('outroGotyWinnerName'),
    outroGotyWinnerVotes: document.getElementById('outroGotyWinnerVotes'),
    outroPodium: document.getElementById('outroPodium'),
    outroPodiumGrid: document.getElementById('outroPodiumGrid'),
    outroParticlesCanvas: document.getElementById('outroParticlesCanvas'),
    outroClipCanvas: document.getElementById('outroClipCanvas'),
    outroClipSceneBadge: document.getElementById('outroClipSceneBadge'),
    outroClipSoundPrompt: document.getElementById('outroClipSoundPrompt'),
    outroClipProgressFill: document.getElementById('outroClipProgressFill'),
    outroClipTimeText: document.getElementById('outroClipTimeText')
  };

  function hasCompletedShowBefore() {
    try {
      return localStorage.getItem(COMPLETED_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function markShowCompleted() {
    try {
      localStorage.setItem(COMPLETED_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function scheduleTimer(fn, ms) {
    const id = window.setTimeout(() => {
      state.activeTimers.delete(id);
      fn();
    }, ms);
    state.activeTimers.add(id);
    return id;
  }

  function clearAllActiveTimers() {
    state.activeTimers.forEach((id) => clearTimeout(id));
    state.activeTimers.clear();
  }

  function waitMs(ms, runId) {
    return new Promise((resolve) => {
      scheduleTimer(() => {
        resolve(runId === state.presentationRunId);
      }, ms);
    });
  }

  function getInitials(title) {
    if (!title) return 'PA';
    const words = title
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
    return words
      .slice(0, 3)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  }

  function formatClipTime(seconds) {
    const safe = Math.max(0, Math.floor(Number(seconds) || 0));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function updateProgressUI() {
    const total = state.categories.length;
    const revealed = state.categories.filter((c) => state.revealedIds.has(c.id)).length;
    if (dom.revealCountText) {
      dom.revealCountText.textContent = `${revealed} / ${total} SVELATE`;
    }
  }

  function buildCardBackMedia(container, category) {
    const bg = document.createElement('div');
    bg.className = 'award-card__bg';

    const makeFallback = () => {
      const fb = document.createElement('div');
      fb.className = 'award-card__bg-fallback';
      const mono = document.createElement('span');
      mono.className = 'award-card__bg-monogram';
      mono.textContent = getInitials(category.winner);
      fb.appendChild(mono);
      return fb;
    };

    if (category.image && category.image.trim()) {
      const img = document.createElement('img');
      img.className = 'award-card__bg-img';
      img.src = category.image.trim();
      img.alt = category.winner || category.categoryIt;
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        img.replaceWith(makeFallback());
      });
      bg.appendChild(img);
    } else {
      bg.appendChild(makeFallback());
    }

    container.appendChild(bg);
  }

  function updateCardAriaLabel(btn, category, revealed) {
    btn.setAttribute(
      'aria-label',
      revealed
        ? `${category.categoryIt}: vincitore ${category.winner || 'da annunciare'}.`
        : `${category.categoryIt} (${category.categoryEn}).`
    );
  }

  function createCategoryCard(category) {
    const slot = document.createElement('div');
    slot.className = 'card-slot';
    slot.setAttribute('role', 'listitem');

    const isRevealed = state.revealedIds.has(category.id);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'award-card';
    if (category.featured) btn.classList.add('award-card--featured');
    if (isRevealed) btn.classList.add('is-flipped');
    btn.dataset.categoryId = category.id;

    updateCardAriaLabel(btn, category, isRevealed);

    const inner = document.createElement('div');
    inner.className = 'award-card__inner';

    // FRONT FACE (Covered)
    const front = document.createElement('div');
    front.className = 'award-card__face award-card__face--front';

    const frontTop = document.createElement('div');
    frontTop.className = 'award-card__top';

    const num = document.createElement('span');
    num.className = 'award-card__num';
    num.textContent = `CAT. ${category.number}`;

    const iconBox = document.createElement('span');
    iconBox.className = 'award-card__icon';
    iconBox.appendChild(createIconSvg(category.icon, 19));

    frontTop.append(num, iconBox);

    const frontCenter = document.createElement('div');
    frontCenter.className = 'award-card__center';

    if (category.featured) {
      const gotyTag = document.createElement('span');
      gotyTag.className = 'award-card__goty-tag';
      gotyTag.textContent = 'PREMIO PRINCIPALE';
      frontCenter.appendChild(gotyTag);
    }

    const titleIt = document.createElement('h3');
    titleIt.className = 'award-card__title-it';
    titleIt.textContent = category.categoryIt;

    const titleEn = document.createElement('p');
    titleEn.className = 'award-card__title-en';
    titleEn.textContent = category.categoryEn;

    frontCenter.append(titleIt, titleEn);

    const frontBottom = document.createElement('div');
    frontBottom.className = 'award-card__bottom';

    const ctaLabel = document.createElement('span');
    ctaLabel.textContent = 'In attesa';

    frontBottom.appendChild(ctaLabel);
    front.append(frontTop, frontCenter, frontBottom);

    // BACK FACE (Revealed Winner)
    const back = document.createElement('div');
    back.className = 'award-card__face award-card__face--back';

    buildCardBackMedia(back, category);

    const scrim = document.createElement('div');
    scrim.className = 'award-card__scrim';

    const backTop = document.createElement('div');
    backTop.className = 'award-card__back-top';

    const backCat = document.createElement('span');
    backCat.className = 'award-card__back-cat';
    backCat.textContent = `${category.number} • ${category.categoryIt}`;

    const expandBadge = document.createElement('span');
    expandBadge.className = 'award-card__expand';
    expandBadge.setAttribute('aria-hidden', 'true');
    expandBadge.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';

    backTop.append(backCat, expandBadge);

    const backBottom = document.createElement('div');
    backBottom.className = 'award-card__back-bottom';

    const winnerLabel = document.createElement('span');
    winnerLabel.className = 'award-card__winner-label';
    winnerLabel.textContent = '★ VINCITORE';

    const winnerName = document.createElement('p');
    winnerName.className = 'award-card__winner-name';
    winnerName.textContent = category.winner || 'Da annunciare';

    const votesPill = document.createElement('span');
    votesPill.className = 'award-card__votes-pill';
    votesPill.textContent = formatVotesText(category.votes);

    backBottom.append(winnerLabel, winnerName, votesPill);
    back.append(scrim, backTop, backBottom);

    inner.append(front, back);
    btn.appendChild(inner);

    btn.addEventListener('click', (event) => {
      if (state.mode !== 'consultable') return;
      openWinnerModal(category, btn, false, event.detail === 0);
    });

    slot.appendChild(btn);
    return slot;
  }

  function clearSuspenseTimers() {
    state.suspenseTimers.forEach((id) => clearTimeout(id));
    state.suspenseTimers = [];
    dom.cardsGrid?.querySelectorAll('.award-card.is-activating').forEach((el) => {
      el.classList.remove('is-activating');
    });
  }

  function renderSuspenseMedia(category) {
    dom.modalMedia.innerHTML = '';
    const inner = document.createElement('div');
    inner.className = 'winner-modal__media-inner';

    const poster = document.createElement('div');
    poster.className = 'winner-poster-fallback';

    const crest = document.createElement('div');
    crest.className = 'winner-poster-fallback__crest';
    crest.appendChild(createIconSvg(category.icon || 'trophy', 58));

    const title = document.createElement('div');
    title.className = 'winner-poster-fallback__title';
    title.textContent = category.categoryIt;

    const note = document.createElement('div');
    note.className = 'winner-poster-fallback__note';
    note.textContent = 'IN NOMINATION • 2026';

    const bar = document.createElement('div');
    bar.className = 'winner-poster-suspense-bar';
    bar.setAttribute('aria-hidden', 'true');

    poster.append(crest, title, note, bar);
    inner.appendChild(poster);
    dom.modalMedia.appendChild(inner);
  }

  function renderModalNominees(category, highlightWinner) {
    dom.modalNomineesList.innerHTML = '';
    if (Array.isArray(category.nominees) && category.nominees.length > 0) {
      dom.modalNomineesWrap.hidden = false;
      category.nominees.forEach((nominee, idx) => {
        const li = document.createElement('li');
        li.className = 'nominees-list__item';
        li.style.setProperty('--i', String(idx));
        const isWinner =
          highlightWinner &&
          category.winner &&
          nominee.trim().toLowerCase() === category.winner.trim().toLowerCase();
        if (isWinner) {
          li.classList.add('nominees-list__item--winner');
          li.textContent = `★ ${nominee}`;
        } else {
          li.textContent = nominee;
        }
        dom.modalNomineesList.appendChild(li);
      });
    } else {
      dom.modalNomineesWrap.hidden = true;
    }
  }

  function renderModalMedia(category) {
    dom.modalMedia.innerHTML = '';

    const inner = document.createElement('div');
    inner.className = 'winner-modal__media-inner';

    const buildPosterFallback = () => {
      const poster = document.createElement('div');
      poster.className = 'winner-poster-fallback';

      const crest = document.createElement('div');
      crest.className = 'winner-poster-fallback__crest';
      crest.appendChild(createIconSvg(category.icon || 'trophy', 62));

      const title = document.createElement('div');
      title.className = 'winner-poster-fallback__title';
      title.textContent = category.winner || 'In attesa di verdetto';

      const note = document.createElement('div');
      note.className = 'winner-poster-fallback__note';
      note.textContent = `${category.categoryEn} • 2026`;

      poster.append(crest, title, note);
      return poster;
    };

    if (category.image && category.image.trim()) {
      const img = document.createElement('img');
      img.className = 'winner-modal__img';
      img.src = category.image.trim();
      img.alt = category.winner || category.categoryIt;
      img.addEventListener('error', () => {
        img.replaceWith(buildPosterFallback());
      });
      inner.appendChild(img);
    } else {
      inner.appendChild(buildPosterFallback());
    }

    dom.modalMedia.appendChild(inner);
  }

  function finalizeWinnerReveal(category, cardButton, withCelebration) {
    clearSuspenseTimers();

    if (!state.revealedIds.has(category.id)) {
      state.revealedIds.add(category.id);
      if (cardButton) {
        cardButton.classList.add('is-flipped');
        updateCardAriaLabel(cardButton, category, true);
      }
      updateProgressUI();
    }

    dom.modal.classList.remove('is-suspense');
    dom.modal.classList.add('is-revealed');
    dom.modalRibbonText.textContent = 'VINCITORE UFFICIALE';
    dom.modalWinnerTitle.textContent = category.winner || 'Da annunciare';
    dom.modalNomineesLabel.textContent = 'In nomination:';

    renderModalMedia(category);

    const hasVotes = typeof category.votes === 'number' && !Number.isNaN(category.votes);
    dom.modalVotesValue.textContent = hasVotes ? String(category.votes) : '—';
    dom.modalVotesLabel.textContent = category.votes === 1 ? 'VOTO RICEVUTO' : 'VOTI RICEVUTI';

    if (hasVotes && typeof category.totalVotes === 'number' && category.totalVotes > 0) {
      const pct = Math.min(100, Math.max(0, (category.votes / category.totalVotes) * 100));
      const rounded = Math.round(pct * 10) / 10;
      dom.modalVoteShareWrap.hidden = false;
      dom.modalVotePercent.textContent = `${rounded}% (${category.votes}/${category.totalVotes})`;
      dom.modalVoteBar.style.width = '0%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          dom.modalVoteBar.style.width = `${pct}%`;
        });
      });
    } else {
      dom.modalVoteShareWrap.hidden = true;
    }

    renderModalNominees(category, true);

    if (withCelebration) {
      if (!prefersReducedMotion()) {
        launchConfettiBurst();
      } else {
        stopConfetti();
      }
      audioEngine.playCategoryWinner(category);

      const isDefinitiveGoty = isGotyCategory(category, state.categories);

      state.pizzino?.onWinnerRevealed(category, {
        withCelebration: true,
        isDefinitiveGoty,
        diamondReady: isDefinitiveGoty
      });
    } else {
      stopConfetti();
    }
  }

  function openWinnerModal(category, triggerEl, withCelebration, restoreFocus = false) {
    clearSuspenseTimers();
    state.activeCategoryId = category.id;
    state.lastFocusedElement = triggerEl || document.activeElement;
    state.restoreFocusOnClose = restoreFocus;

    const totalCount = state.categories.length;
    dom.modalCatPill.textContent = `CAT. ${category.number} / ${String(totalCount).padStart(2, '0')}`;
    dom.modalCatIt.textContent = category.categoryIt;
    dom.modalCatEn.textContent = category.categoryEn;

    const isPresenting = state.mode === 'presenting' && withCelebration;
    const shouldRunSuspense =
      isPresenting &&
      Array.isArray(category.nominees) &&
      category.nominees.length > 0;

    dom.modal.classList.remove('is-suspense', 'is-revealed', 'is-presenting');
    if (isPresenting) {
      dom.modal.classList.add('is-presenting');
    }
    dom.modal.hidden = false;
    document.body.classList.add('modal-open');

    if (shouldRunSuspense) {
      dom.modal.classList.add('is-suspense');
      dom.modalRibbonText.textContent = 'SVELAMENTO IN CORSO...';
      dom.modalWinnerTitle.textContent = 'I CANDIDATI IN NOMINATION';
      dom.modalNomineesLabel.textContent = 'Candidati della categoria:';

      renderSuspenseMedia(category);
      renderModalNominees(category, false);
      stopConfetti();

      requestAnimationFrame(() => {
        dom.modal.classList.add('is-open');
      });

      audioEngine.playSuspenseRoll(SUSPENSE_DURATION_MS / 1000);
      state.pizzino?.onSuspenseStart(category);

      const nominees = category.nominees;
      const hopTimings = [420, 740, 1050, 1340, 1620, 1900, 2190, 2500, 2760];
      hopTimings.forEach((ms, hopIdx) => {
        const timerId = window.setTimeout(() => {
          const items = dom.modalNomineesList.querySelectorAll('.nominees-list__item');
          items.forEach((el) => el.classList.remove('is-spotlight'));
          const nomineeIdx = hopIdx % nominees.length;
          const activeItem = items[nomineeIdx];
          if (activeItem) {
            activeItem.classList.add('is-spotlight');
          }
          audioEngine.playSpotlightTick(hopIdx);
          state.pizzino?.onSuspenseHop(nominees[nomineeIdx], hopIdx);
        }, ms);
        state.suspenseTimers.push(timerId);
      });
    } else {
      finalizeWinnerReveal(category, triggerEl, withCelebration);
      requestAnimationFrame(() => {
        dom.modal.classList.add('is-open');
        if (!isPresenting) {
          dom.modalCloseBtn?.focus({ preventScroll: true });
        }
      });
    }
  }

  function closeWinnerModal(immediate = false) {
    if (dom.modal.hidden) return;

    clearSuspenseTimers();
    dom.modal.classList.remove('is-open', 'is-suspense', 'is-revealed', 'is-presenting');
    document.body.classList.remove('modal-open');
    stopConfetti();
    audioEngine.stopWinnerAudio();

    const finalizeClose = () => {
      dom.modal.hidden = true;
      state.activeCategoryId = null;
      if (
        !immediate &&
        state.restoreFocusOnClose &&
        state.lastFocusedElement &&
        typeof state.lastFocusedElement.focus === 'function'
      ) {
        state.lastFocusedElement.focus({ preventScroll: true });
      } else if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      state.restoreFocusOnClose = false;
    };

    if (immediate || prefersReducedMotion()) {
      finalizeClose();
    } else {
      window.setTimeout(finalizeClose, 220);
    }
  }

  function stopConfetti() {
    if (state.confettiFrame) {
      cancelAnimationFrame(state.confettiFrame);
      state.confettiFrame = null;
    }
    const ctx = dom.confettiCanvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);
    }
  }

  function launchConfettiBurst() {
    stopConfetti();
    const canvas = dom.confettiCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#FFD670', '#E5B85C', '#FF5B3D', '#35E6C9', '#FFFFFF'];
    const particles = Array.from({ length: 72 }, (_, idx) => {
      const fromLeft = idx % 2 === 0;
      const originX = fromLeft ? width * 0.14 : width * 0.86;
      const angle = fromLeft
        ? -Math.PI / 3 + (Math.random() - 0.5) * 0.65
        : -Math.PI * (2 / 3) + (Math.random() - 0.5) * 0.65;
      const speed = 7 + Math.random() * 11;
      return {
        x: originX + (Math.random() - 0.5) * 40,
        y: height * 0.72,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.22,
        alpha: 1
      };
    });

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.vx *= 0.99;
        p.rotation += p.spin;
        p.alpha -= 0.0085;

        if (p.alpha > 0.02 && p.y < height + 40) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          ctx.restore();
        }
      }

      if (alive) {
        state.confettiFrame = requestAnimationFrame(tick);
      } else {
        stopConfetti();
      }
    };

    state.confettiFrame = requestAnimationFrame(tick);
  }

  function revealAllCards() {
    state.categories.forEach((cat) => state.revealedIds.add(cat.id));
    dom.cardsGrid.querySelectorAll('.award-card').forEach((cardEl) => {
      cardEl.classList.add('is-flipped');
      const cat = state.categories.find((c) => c.id === cardEl.dataset.categoryId);
      if (cat) updateCardAriaLabel(cardEl, cat, true);
    });
    updateProgressUI();
  }

  function resetAllCards() {
    closeWinnerModal(true);
    state.revealedIds.clear();
    dom.cardsGrid.querySelectorAll('.award-card').forEach((cardEl) => {
      cardEl.classList.remove('is-flipped', 'is-activating');
      const cat = state.categories.find((c) => c.id === cardEl.dataset.categoryId);
      if (cat) updateCardAriaLabel(cardEl, cat, false);
    });
    updateProgressUI();
  }

  function getCurtainCanvas(key) {
    return key === 'intro' ? dom.introParticlesCanvas : dom.outroParticlesCanvas;
  }

  function isCurtainActive(key) {
    return key === 'intro' ? state.isIntroOpen : state.isOutroOpen;
  }

  function stopCurtainParticles(key) {
    const frameId = state.particleFrames[key];
    if (frameId) {
      cancelAnimationFrame(frameId);
      state.particleFrames[key] = null;
    }
    const canvas = getCurtainCanvas(key);
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function startCurtainParticles(key) {
    stopCurtainParticles(key);
    const canvas = getCurtainCanvas(key);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isRising = key === 'intro';
    const colors = isRising
      ? ['rgba(255, 214, 112, 0.72)', 'rgba(255, 91, 61, 0.56)', 'rgba(53, 230, 201, 0.45)']
      : ['rgba(255, 214, 112, 0.8)', 'rgba(53, 230, 201, 0.65)', 'rgba(255, 91, 61, 0.6)', 'rgba(255, 255, 255, 0.55)'];

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncSize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (canvas.width !== nextW * dpr || canvas.height !== nextH * dpr) {
        width = nextW;
        height = nextH;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    syncSize();

    const count = isRising ? 48 : 64;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * (isRising ? 2.8 : 3.2),
      vy: isRising ? -(0.28 + Math.random() * 0.58) : 0.32 + Math.random() * 0.62,
      vx: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    const drawFrame = (animate) => {
      syncSize();
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (animate) {
          p.phase += 0.018;
          p.x += p.vx + Math.sin(p.phase) * 0.24;
          p.y += p.vy;

          if (isRising && p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          } else if (!isRising && p.y > height + 12) {
            p.y = -12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
    };

    if (prefersReducedMotion()) {
      drawFrame(false);
      return;
    }

    const tick = () => {
      if (!isCurtainActive(key)) {
        stopCurtainParticles(key);
        return;
      }
      drawFrame(true);
      state.particleFrames[key] = requestAnimationFrame(tick);
    };

    state.particleFrames[key] = requestAnimationFrame(tick);
  }

  function updateCurtainAudioUI() {
    const muted = audioEngine.isMuted;

    if (dom.introAudioBtn && dom.introAudioStatusText) {
      const playing = audioEngine.isIntroStreamRunning && !muted;
      const blocked = audioEngine.introBlocked && !muted;
      dom.introAudioBtn.classList.toggle('is-playing', playing);
      dom.introAudioBtn.classList.toggle('is-blocked', blocked);
      dom.introAudioBtn.classList.toggle('is-muted', muted);

      if (muted) {
        dom.introAudioStatusText.textContent = 'Audio disattivato (Clicca per riattivare)';
      } else if (playing) {
        dom.introAudioStatusText.textContent = 'In riproduzione: Pre-Show (singolo)';
      } else if (blocked) {
        dom.introAudioStatusText.textContent = 'Clicca qui per ascoltare la sigla Pre-Show';
      } else {
        dom.introAudioStatusText.textContent = 'Avvio musica Pre-Show...';
      }
    }

    if (dom.introClipSoundPrompt) {
      const needsSoundPrompt =
        state.isIntroOpen && (muted || audioEngine.introBlocked || !audioEngine.isIntroActive);
      dom.introClipSoundPrompt.hidden = !needsSoundPrompt;
    }

    if (dom.outroAudioBtn && dom.outroAudioStatusText) {
      const playing = audioEngine.isOutroStreamRunning && !muted;
      const blocked = audioEngine.outroBlocked && !muted;
      dom.outroAudioBtn.classList.toggle('is-playing', playing);
      dom.outroAudioBtn.classList.toggle('is-blocked', blocked);
      dom.outroAudioBtn.classList.toggle('is-muted', muted);

      if (muted) {
        dom.outroAudioStatusText.textContent = 'Audio disattivato (Clicca per riattivare)';
      } else if (playing) {
        dom.outroAudioStatusText.textContent = 'In riproduzione: Post-Show Theme';
      } else if (blocked) {
        dom.outroAudioStatusText.textContent = 'Clicca qui per avviare la musica Post-Show';
      } else {
        dom.outroAudioStatusText.textContent = 'Avvio musica Post-Show...';
      }
    }

    if (dom.outroClipSoundPrompt) {
      const needsOutroSoundPrompt =
        state.isOutroOpen && (muted || audioEngine.outroBlocked || !audioEngine.isOutroActive);
      dom.outroClipSoundPrompt.hidden = !needsOutroSoundPrompt;
    }
  }

  function updateAudioUI() {
    const muted = audioEngine.isMuted;
    [dom.muteToggleBtn, dom.introMuteBtn, dom.outroMuteBtn].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle('is-muted', muted);
      btn.setAttribute('aria-pressed', String(muted));
      btn.setAttribute('aria-label', muted ? 'Attiva audio' : 'Disattiva audio');
    });
    updateCurtainAudioUI();
  }

  function syncModeUI() {
    const isPresenting = state.mode === 'presenting';
    const isConsultable = state.mode === 'consultable';

    if (dom.cardsGrid) {
      dom.cardsGrid.classList.toggle('is-presenting', isPresenting);
    }
    if (dom.replayShowBtn) {
      dom.replayShowBtn.hidden = !isConsultable;
    }
    if (dom.replayShowHeroBtn) {
      dom.replayShowHeroBtn.hidden = !isConsultable;
    }
    if (dom.categoriesHint) {
      dom.categoriesHint.textContent = isConsultable
        ? 'Tutti i verdetti ufficiali dei Pizzarcade Awards 2026. Clicca una scheda per consultare voti e candidati.'
        : 'Pizzino presenta in diretta digitale i vincitori di tutte le 19 categorie.';
    }
  }

  function enterConsultableMode() {
    state.presentationRunId += 1;
    clearAllActiveTimers();
    clearSuspenseTimers();
    audioEngine.stopIntro();
    audioEngine.stopOutro();
    audioEngine.stopShow();
    audioEngine.stopWinnerAudio();
    state.pizzino?.hideForCurtain();

    state.mode = 'consultable';
    state.isIntroOpen = false;
    state.isOutroOpen = false;
    document.body.classList.remove('curtain-open');

    if (dom.introOverlay) {
      dom.introOverlay.hidden = true;
      dom.introOverlay.classList.remove('is-open', 'is-leaving');
    }
    if (dom.outroOverlay) {
      dom.outroOverlay.hidden = true;
      dom.outroOverlay.classList.remove('is-open', 'is-leaving');
    }

    revealAllCards();
    syncModeUI();
    updateAudioUI();
  }

  function openIntroOverlay() {
    state.presentationRunId += 1;
    clearAllActiveTimers();
    clearSuspenseTimers();

    if (state.introTransitionTimer) {
      clearTimeout(state.introTransitionTimer);
      state.introTransitionTimer = null;
    }
    if (state.outroTransitionTimer) {
      clearTimeout(state.outroTransitionTimer);
      state.outroTransitionTimer = null;
    }
    if (state.pizzinoEnterTimer) {
      clearTimeout(state.pizzinoEnterTimer);
      state.pizzinoEnterTimer = null;
    }

    closeWinnerModal(true);
    if (dom.outroOverlay) {
      dom.outroOverlay.hidden = true;
      dom.outroOverlay.classList.remove('is-open', 'is-leaving');
    }
    if (state.outroClipPlayer) {
      state.outroClipPlayer.stop();
    }
    audioEngine.stopOutro();
    audioEngine.stopShow();
    state.pizzino?.hideForCurtain();

    resetAllCards();
    state.mode = 'intro';
    state.isIntroOpen = true;
    state.isOutroOpen = false;
    syncModeUI();

    if (dom.introOverlay) {
      dom.introOverlay.hidden = false;
      dom.introOverlay.classList.remove('is-leaving');
      void dom.introOverlay.offsetWidth;
      dom.introOverlay.classList.add('is-open');
    }
    document.body.classList.add('curtain-open');
    startCurtainParticles('intro');

    if (state.clipPlayer) {
      state.clipPlayer.seekFallback(0);
      state.clipPlayer.start();
    }
    audioEngine.seekIntro(0);
    audioEngine.startIntro();
    updateAudioUI();
  }

  function leaveIntroAndStartPresentation() {
    if (!state.isIntroOpen) return;
    state.isIntroOpen = false;

    if (state.introTransitionTimer) {
      clearTimeout(state.introTransitionTimer);
      state.introTransitionTimer = null;
    }

    audioEngine.stopIntro();
    if (state.clipPlayer) {
      state.clipPlayer.stop();
    }

    if (dom.introOverlay) {
      dom.introOverlay.classList.remove('is-open');
      dom.introOverlay.classList.add('is-leaving');
    }
    document.body.classList.remove('curtain-open');
    window.scrollTo({ top: 0, behavior: 'auto' });

    const finalizeHide = () => {
      state.introTransitionTimer = null;
      if (document.activeElement instanceof HTMLElement && dom.introOverlay?.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      if (dom.introOverlay) {
        dom.introOverlay.hidden = true;
        dom.introOverlay.classList.remove('is-leaving');
      }
      stopCurtainParticles('intro');
    };

    if (prefersReducedMotion()) {
      finalizeHide();
    } else {
      state.introTransitionTimer = window.setTimeout(finalizeHide, 520);
    }

    startPizzinoPresentation();
  }

  async function scrollCardIntoComfortZone(cardEl, runId) {
    if (!cardEl) return true;
    const rect = cardEl.getBoundingClientRect();
    const headerBottom = 96;
    const comfortBottom = window.innerHeight - 96;
    if (rect.top >= headerBottom && rect.bottom <= comfortBottom) {
      return true;
    }
    cardEl.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'center'
    });
    return waitMs(prefersReducedMotion() ? 40 : 380, runId);
  }

  async function startPizzinoPresentation() {
    state.presentationRunId += 1;
    const runId = state.presentationRunId;
    clearAllActiveTimers();
    clearSuspenseTimers();

    if (state.categories.length === 0) {
      enterConsultableMode();
      return;
    }

    state.mode = 'presenting';
    resetAllCards();
    syncModeUI();
    audioEngine.startShow();
    updateAudioUI();

    const isAborted = () => runId !== state.presentationRunId || state.mode !== 'presenting';

    if (!state.pizzino) {
      revealAllCards();
      markShowCompleted();
      openOutroCurtain();
      return;
    }

    await state.pizzino.enterStage({ diamondUnlocked: false });
    if (isAborted()) return;

    // Opening speech: Pizzino explains why he's replacing Ciro digitally
    state.pizzino.presentLine(
      'ECCOMI! La live di ieri sera non è stata salvata da nessuna parte...',
      { pose: 'wave', mood: 'happy', bg: '#FFFFFF', duration: 3600 }
    );
    if (!(await waitMs(3700, runId)) || isAborted()) return;

    state.pizzino.presentLine(
      '...quindi oggi sostituisco io Ciro nella versione digitale! Si parte!',
      { pose: 'point', mood: 'hype', bg: PALETTE_GOLD(), duration: 3600, jump: true }
    );
    if (!(await waitMs(3700, runId)) || isAborted()) return;

    if (dom.categoriesSection) {
      dom.categoriesSection.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
      if (!(await waitMs(prefersReducedMotion() ? 40 : 420, runId)) || isAborted()) return;
    }

    for (let idx = 0; idx < state.categories.length; idx++) {
      if (isAborted()) return;
      const category = state.categories[idx];
      const cardEl = dom.cardsGrid.querySelector(`[data-category-id="${category.id}"]`);

      if (cardEl) {
        const scrollOk = await scrollCardIntoComfortZone(cardEl, runId);
        if (!scrollOk || isAborted()) return;
        await state.pizzino.walkToCard(cardEl);
        if (isAborted()) return;
      }

      if (cardEl) cardEl.classList.add('is-activating');
      audioEngine.playFlip();
      state.pizzino.onCardOpening(category);
      if (!(await waitMs(480, runId)) || isAborted()) return;
      if (cardEl) cardEl.classList.remove('is-activating');

      // Open winner modal with 3-second suspense
      openWinnerModal(category, cardEl, true, false);
      const hasNominees = Array.isArray(category.nominees) && category.nominees.length > 0;
      if (hasNominees) {
        if (!(await waitMs(SUSPENSE_DURATION_MS, runId)) || isAborted()) return;
        finalizeWinnerReveal(category, cardEl, true);
      }

      // Keep revealed card open for 3 seconds while Pizzino announces & reacts
      if (!(await waitMs(POST_REVEAL_HOLD_MS, runId)) || isAborted()) return;

      closeWinnerModal(false);
      if (!(await waitMs(340, runId)) || isAborted()) return;

      // Unlock diamond tuxedo right before GOTY (#19)
      if (idx === state.categories.length - 2) {
        state.pizzino.unlockDiamondJacket();
        if (!(await waitMs(2000, runId)) || isAborted()) return;
      }
    }

    if (isAborted()) return;

    // 5-10 seconds farewell to the audience before closing the show with Outro
    await state.pizzino.walkToCenterFloor();
    if (isAborted()) return;

    const halfFarewell = Math.round(FAREWELL_DURATION_MS / 2);
    state.pizzino.presentLine(
      "E anche quest'anno è andata! Grazie di cuore a tutti per aver votato!",
      {
        pose: 'wave',
        mood: 'love',
        costume: 'diamond',
        bg: PALETTE_GOLD(),
        duration: halfFarewell - 150,
        burst: 20,
        flipX: false
      }
    );
    if (!(await waitMs(halfFarewell, runId)) || isAborted()) return;

    state.pizzino.presentLine(
      'Lo show digitale finisce qui... A presto e sempre forza PizzArcade! 🍕👋',
      {
        pose: 'jump',
        mood: 'stars',
        costume: 'diamond',
        bg: '#35E6C9',
        duration: halfFarewell - 150,
        loud: true,
        jump: true,
        burst: 24,
        flipX: false
      }
    );
    if (!(await waitMs(halfFarewell, runId)) || isAborted()) return;

    markShowCompleted();
    openOutroCurtain();
  }

  function PALETTE_GOLD() {
    return window.PizzArcade?.CartoonKit?.PALETTE?.gold || '#FFD670';
  }

  function openOutroCurtain() {
    if (state.outroTransitionTimer) {
      clearTimeout(state.outroTransitionTimer);
      state.outroTransitionTimer = null;
    }
    if (state.pizzinoEnterTimer) {
      clearTimeout(state.pizzinoEnterTimer);
      state.pizzinoEnterTimer = null;
    }

    closeWinnerModal(true);

    const goty = getGotyCategory(state.categories);
    if (dom.outroGotyCard && dom.outroGotyWinnerName && dom.outroGotyWinnerVotes) {
      if (goty) {
        dom.outroGotyCard.hidden = false;
        dom.outroGotyWinnerName.textContent = goty.winner || 'Da annunciare';
        const hasVotes = typeof goty.votes === 'number' && !Number.isNaN(goty.votes);
        if (hasVotes && typeof goty.totalVotes === 'number' && goty.totalVotes > 0) {
          const pct = Math.round(Math.min(100, Math.max(0, (goty.votes / goty.totalVotes) * 100)) * 10) / 10;
          dom.outroGotyWinnerVotes.textContent = `${formatVotesText(goty.votes)} • ${pct}% DELLE PREFERENZE`;
          dom.outroGotyWinnerVotes.hidden = false;
        } else if (hasVotes) {
          dom.outroGotyWinnerVotes.textContent = formatVotesText(goty.votes);
          dom.outroGotyWinnerVotes.hidden = false;
        } else {
          dom.outroGotyWinnerVotes.hidden = true;
        }
      } else {
        dom.outroGotyCard.hidden = true;
      }
    }

    renderAwardsPodium(state.categories, dom.outroPodium, dom.outroPodiumGrid);

    state.mode = 'outro';
    state.isOutroOpen = true;
    syncModeUI();

    if (dom.outroOverlay) {
      dom.outroOverlay.hidden = false;
      dom.outroOverlay.classList.remove('is-leaving');
      void dom.outroOverlay.offsetWidth;
    }
    document.body.classList.add('curtain-open');
    startCurtainParticles('outro');

    audioEngine.startOutro();
    if (state.outroClipPlayer) {
      state.outroClipPlayer.seekFallback(0);
      state.outroClipPlayer.start();
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (dom.outroOverlay && state.isOutroOpen) {
          dom.outroOverlay.classList.add('is-open');
        }
        dom.outroBackBtn?.focus({ preventScroll: true });
      });
    });

    if (prefersReducedMotion()) {
      state.pizzino?.enterOutro({ diamondUnlocked: true });
    } else {
      state.pizzinoEnterTimer = window.setTimeout(() => {
        state.pizzinoEnterTimer = null;
        if (state.isOutroOpen) {
          state.pizzino?.enterOutro({ diamondUnlocked: true });
        }
      }, 260);
    }

    updateAudioUI();
  }

  function closeOutroCurtain() {
    if (!state.isOutroOpen && (!dom.outroOverlay || dom.outroOverlay.hidden)) return;
    state.isOutroOpen = false;

    if (state.outroTransitionTimer) {
      clearTimeout(state.outroTransitionTimer);
      state.outroTransitionTimer = null;
    }

    audioEngine.stopOutro();
    if (state.outroClipPlayer) {
      state.outroClipPlayer.stop();
    }

    if (dom.outroOverlay) {
      dom.outroOverlay.classList.remove('is-open');
      dom.outroOverlay.classList.add('is-leaving');
    }
    document.body.classList.remove('curtain-open');

    const finalizeHide = () => {
      state.outroTransitionTimer = null;
      if (document.activeElement instanceof HTMLElement && dom.outroOverlay?.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      if (dom.outroOverlay) {
        dom.outroOverlay.hidden = true;
        dom.outroOverlay.classList.remove('is-leaving');
      }
      stopCurtainParticles('outro');
    };

    if (prefersReducedMotion()) {
      finalizeHide();
    } else {
      state.outroTransitionTimer = window.setTimeout(finalizeHide, 520);
    }

    enterConsultableMode();
  }

  function bindEvents() {
    dom.modalCloseBtn?.addEventListener('click', () => closeWinnerModal());
    dom.modalBackBtn?.addEventListener('click', () => closeWinnerModal());

    dom.modal?.addEventListener('click', (event) => {
      if (state.mode !== 'consultable') return;
      if (event.target instanceof HTMLElement && event.target.dataset.closeModal === 'true') {
        closeWinnerModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !dom.modal.hidden && state.mode === 'consultable') {
        closeWinnerModal();
      }
    });

    dom.muteToggleBtn?.addEventListener('click', () => {
      audioEngine.toggleMute();
      updateAudioUI();
    });

    dom.introSkipBtn?.addEventListener('click', () => {
      audioEngine.ensureContext();
      leaveIntroAndStartPresentation();
    });

    dom.introMuteBtn?.addEventListener('click', () => {
      const muted = audioEngine.toggleMute();
      if (!muted && state.isIntroOpen && !audioEngine.isIntroStreamRunning) {
        if (state.clipPlayer) {
          audioEngine.seekIntro(state.clipPlayer.fallbackTime);
        }
        audioEngine.startIntro();
      }
      updateAudioUI();
    });

    const startIntroWithSound = () => {
      if (audioEngine.isMuted) {
        audioEngine.setMuted(false);
      }
      if (!audioEngine.isIntroStreamRunning) {
        if (state.clipPlayer) {
          audioEngine.seekIntro(state.clipPlayer.fallbackTime);
        }
        audioEngine.startIntro();
      }
      updateAudioUI();
    };

    dom.introAudioBtn?.addEventListener('click', startIntroWithSound);
    dom.introClipSoundPrompt?.addEventListener('click', startIntroWithSound);
    dom.introClipCanvas?.addEventListener('click', () => {
      if (audioEngine.isMuted || audioEngine.introBlocked || !audioEngine.isIntroStreamRunning) {
        startIntroWithSound();
      }
    });

    dom.outroMuteBtn?.addEventListener('click', () => {
      const muted = audioEngine.toggleMute();
      if (!muted && state.isOutroOpen && !audioEngine.isOutroStreamRunning) {
        if (state.outroClipPlayer) {
          audioEngine.seekOutro(state.outroClipPlayer.fallbackTime);
        }
        audioEngine.startOutro();
      }
      updateAudioUI();
    });

    const startOutroWithSound = () => {
      if (audioEngine.isMuted) {
        audioEngine.setMuted(false);
      }
      if (!audioEngine.isOutroStreamRunning) {
        if (state.outroClipPlayer) {
          audioEngine.seekOutro(state.outroClipPlayer.fallbackTime);
        }
        audioEngine.startOutro();
      }
      updateAudioUI();
    };

    dom.outroAudioBtn?.addEventListener('click', startOutroWithSound);
    dom.outroClipSoundPrompt?.addEventListener('click', startOutroWithSound);
    dom.outroClipCanvas?.addEventListener('click', () => {
      if (audioEngine.isMuted || audioEngine.outroBlocked || !audioEngine.isOutroStreamRunning) {
        startOutroWithSound();
      }
    });

    dom.outroBackBtn?.addEventListener('click', closeOutroCurtain);

    [dom.replayShowBtn, dom.replayShowHeroBtn].forEach((btn) => {
      btn?.addEventListener('click', () => {
        audioEngine.ensureContext();
        openIntroOverlay();
      });
    });

    // Unlock audio smoothly on first user-activation gesture anywhere if browser blocked autoplay
    const handleFirstGesture = (event) => {
      const target = event.target;
      if (target instanceof Element) {
        if (target.closest('#introMuteBtn, #outroMuteBtn, #muteToggleBtn, #introSkipBtn, #outroBackBtn')) {
          return;
        }
        if (
          event.type === 'click' &&
          target.closest('#introAudioBtn, #introClipSoundPrompt, #introClipCanvas, #outroAudioBtn, #outroClipSoundPrompt, #outroClipCanvas')
        ) {
          return;
        }
      }
      if (!audioEngine.isMuted) {
        audioEngine.ensureContext();
        if (state.isIntroOpen && audioEngine.introBlocked) {
          if (state.clipPlayer) audioEngine.seekIntro(state.clipPlayer.fallbackTime);
          audioEngine.startIntro();
        } else if (state.isOutroOpen && audioEngine.outroBlocked) {
          if (state.outroClipPlayer) audioEngine.seekOutro(state.outroClipPlayer.fallbackTime);
          audioEngine.startOutro();
        }
      }
    };
    document.addEventListener('click', handleFirstGesture, { passive: true });
    document.addEventListener('touchend', handleFirstGesture, { passive: true });
    document.addEventListener('keydown', handleFirstGesture, { passive: true });
  }

  function applyWinnersPayload(payload) {
    state.categories = Array.isArray(payload.categories) ? payload.categories : [];

    if (payload.event?.articleUrl) {
      if (dom.articleLink) dom.articleLink.href = payload.event.articleUrl;
      if (dom.outroArticleLink) dom.outroArticleLink.href = payload.event.articleUrl;
    }
    audioEngine.setIntroAudioUrl(payload.event?.introAudio || '');
    audioEngine.setShowAudioUrl(payload.event?.showAudio || '');
    audioEngine.setOutroAudioUrl(payload.event?.outroAudio || '');

    const fragment = document.createDocumentFragment();
    state.categories.forEach((category) => {
      fragment.appendChild(createCategoryCard(category));
    });
    dom.cardsGrid.innerHTML = '';
    dom.cardsGrid.appendChild(fragment);

    updateProgressUI();
  }

  async function init() {
    audioEngine.setStateChangeHandler(updateAudioUI);
    audioEngine.setIntroEndedHandler(() => {
      if (state.isIntroOpen) {
        leaveIntroAndStartPresentation();
      }
    });

    bindEvents();

    if (dom.introClipCanvas && PreShowClipPlayer) {
      state.clipPlayer = new PreShowClipPlayer({
        canvas: dom.introClipCanvas,
        loop: false,
        onEnded: () => {
          if (state.isIntroOpen) {
            leaveIntroAndStartPresentation();
          }
        },
        getTimeState: () => audioEngine.getIntroPlaybackState(),
        onUpdate: ({ currentTime, duration, sceneLabel }) => {
          if (dom.introClipSceneBadge && sceneLabel) {
            dom.introClipSceneBadge.textContent = sceneLabel;
          }
          const dur = duration > 0 ? duration : STORY_DURATION_SEC;
          if (dom.introClipProgressFill) {
            const pct = Math.min(100, Math.max(0, (currentTime / dur) * 100));
            dom.introClipProgressFill.style.width = `${pct}%`;
          }
          if (dom.introClipTimeText) {
            dom.introClipTimeText.textContent = `${formatClipTime(currentTime)} / ${formatClipTime(dur)}`;
          }
        }
      });
      state.clipPlayer.setReducedMotion(prefersReducedMotion());
    }

    if (dom.outroClipCanvas && PostShowClipPlayer) {
      state.outroClipPlayer = new PostShowClipPlayer({
        canvas: dom.outroClipCanvas,
        loop: true,
        getTimeState: () => audioEngine.getOutroPlaybackState(),
        onUpdate: ({ currentTime, duration, sceneLabel }) => {
          if (dom.outroClipSceneBadge && sceneLabel) {
            dom.outroClipSceneBadge.textContent = sceneLabel;
          }
          const dur = duration > 0 ? duration : OUTRO_DURATION_SEC;
          if (dom.outroClipProgressFill) {
            const pct = Math.min(100, Math.max(0, (currentTime / dur) * 100));
            dom.outroClipProgressFill.style.width = `${pct}%`;
          }
          if (dom.outroClipTimeText) {
            dom.outroClipTimeText.textContent = `${formatClipTime(currentTime)} / ${formatClipTime(dur)}`;
          }
        }
      });
      state.outroClipPlayer.setReducedMotion(prefersReducedMotion());
    }

    if (PizzinoCompanion && !state.pizzino) {
      state.pizzino = new PizzinoCompanion({
        isReducedMotion: prefersReducedMotion,
        getOutroClipTime: () =>
          state.outroClipPlayer
            ? state.outroClipPlayer.getCurrentTimeAndDuration().time
            : audioEngine.getOutroPlaybackState()?.currentTime || 0
      });
    }

    try {
      const { payload } = await loadWinnersData(DATA_URL);
      applyWinnersPayload(payload);
    } catch (err) {
      console.error('Errore nel caricamento di winners.json:', err);
      if (dom.loadError) {
        dom.loadError.hidden = false;
      }
      enterConsultableMode();
      return;
    }

    if (hasCompletedShowBefore()) {
      enterConsultableMode();
    } else {
      openIntroOverlay();
    }
  }

  init();
})();
