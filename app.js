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
    loadWinnersData
  } = window.PizzArcade || {};

const STORAGE_KEY = 'pizzarcade_awards_2026_revealed_v1';
const DATA_URL = './data/winners.json';
const SHOW_UNLOCK_AT_MS = Date.parse('2026-12-10T12:00:00+01:00');
const KONAMI_SEQUENCE = ['p', 'i', 'z', 'z', 'i', 'n', 'o'];
const audioEngine = new ShowAudioEngine();

const SUSPENSE_DURATION_MS = 3000;

const state = {
  categories: [],
  revealedIds: loadRevealedSet(),
  activeCategoryId: null,
  lastFocusedElement: null,
  restoreFocusOnClose: false,
  pendingModalTimer: null,
  suspenseTimers: [],
  isRevealingSuspense: false,
  pendingRevealContext: null,
  confettiFrame: null,
  isCountdownOpen: true,
  konamiUnlocked: false,
  konamiBuffer: [],
  countdownTimer: null,
  hasStartedShowExperience: false,
  isIntroOpen: false,
  isOutroOpen: false,
  introTransitionTimer: null,
  outroTransitionTimer: null,
  clipPlayer: null,
  outroClipPlayer: null,
  pizzino: null,
  pizzinoEnterTimer: null,
  isScrubbingClip: false,
  isScrubbingOutroClip: false,
  particleFrames: {
    countdown: null,
    intro: null,
    outro: null
  }
};

const dom = {
  cardsGrid: document.getElementById('cardsGrid'),
  categoriesSection: document.getElementById('categorie'),
  loadError: document.getElementById('loadError'),
  loadErrorText: document.getElementById('loadErrorText'),
  manualJsonBtn: document.getElementById('manualJsonBtn'),
  manualJsonInput: document.getElementById('manualJsonInput'),
  revealCountText: document.getElementById('revealCountText'),
  showToggleBtn: document.getElementById('showToggleBtn'),
  heroShowBtn: document.getElementById('heroShowBtn'),
  muteToggleBtn: document.getElementById('muteToggleBtn'),
  headerConcludeBtn: document.getElementById('headerConcludeBtn'),
  concludeEventBanner: document.getElementById('concludeEventBanner'),
  bannerConcludeBtn: document.getElementById('bannerConcludeBtn'),
  revealAllBtn: document.getElementById('revealAllBtn'),
  resetAllBtn: document.getElementById('resetAllBtn'),
  demoPill: document.getElementById('demoPill'),
  announcementNote: document.getElementById('announcementNote'),
  articleLink: document.getElementById('articleLink'),
  modal: document.getElementById('winnerModal'),
  modalCloseBtn: document.getElementById('modalCloseBtn'),
  modalBackBtn: document.getElementById('modalBackBtn'),
  modalConcludeBtn: document.getElementById('modalConcludeBtn'),
  modalSkipSuspenseBtn: document.getElementById('modalSkipSuspenseBtn'),
  modalReplayAudioBtn: document.getElementById('modalReplayAudioBtn'),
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
  countdownGate: document.getElementById('countdownGate'),
  countdownParticlesCanvas: document.getElementById('countdownParticlesCanvas'),
  cdDays: document.getElementById('cdDays'),
  cdHours: document.getElementById('cdHours'),
  cdMinutes: document.getElementById('cdMinutes'),
  cdSeconds: document.getElementById('cdSeconds'),
  siteHeader: document.getElementById('siteHeader'),
  mainContent: document.getElementById('mainContent'),
  siteFooter: document.getElementById('siteFooter'),
  introOverlay: document.getElementById('introOverlay'),
  introPlayBtn: document.getElementById('introPlayBtn'),
  introMuteBtn: document.getElementById('introMuteBtn'),
  introAudioBtn: document.getElementById('introAudioBtn'),
  introAudioStatusText: document.getElementById('introAudioStatusText'),
  introParticlesCanvas: document.getElementById('introParticlesCanvas'),
  introClipCanvas: document.getElementById('introClipCanvas'),
  introClipSceneBadge: document.getElementById('introClipSceneBadge'),
  introClipCaptionsBtn: document.getElementById('introClipCaptionsBtn'),
  introClipRestartBtn: document.getElementById('introClipRestartBtn'),
  introClipExpandBtn: document.getElementById('introClipExpandBtn'),
  introClipSoundPrompt: document.getElementById('introClipSoundPrompt'),
  introClipScrubber: document.getElementById('introClipScrubber'),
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
  outroClipCaptionsBtn: document.getElementById('outroClipCaptionsBtn'),
  outroClipRestartBtn: document.getElementById('outroClipRestartBtn'),
  outroClipExpandBtn: document.getElementById('outroClipExpandBtn'),
  outroClipSoundPrompt: document.getElementById('outroClipSoundPrompt'),
  outroClipScrubber: document.getElementById('outroClipScrubber'),
  outroClipTimeText: document.getElementById('outroClipTimeText')
};

function loadRevealedSet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function saveRevealedSet() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.revealedIds]));
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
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

function formatVotesText(votes) {
  if (typeof votes !== 'number' || Number.isNaN(votes)) return '— VOTI';
  return votes === 1 ? '1 VOTO' : `${votes} VOTI`;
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
  dom.revealCountText.textContent = `${revealed} / ${total} SVELATE`;
}

function getGotyCategory() {
  return (
    state.categories.find((c) => c.id === 'game-of-the-year') ||
    state.categories.find((c) => c.featured) ||
    null
  );
}

function isGotyCategory(category) {
  if (!category) return false;
  const goty = getGotyCategory();
  return goty ? category.id === goty.id : category.id === 'game-of-the-year';
}

function isGotyRevealed() {
  const goty = getGotyCategory();
  return Boolean(goty && state.revealedIds.has(goty.id));
}

function normalizeAwardTitle(winner, category) {
  if (typeof winner !== 'string') return '';
  const trimmed = winner.trim();
  if (!trimmed || trimmed.toLowerCase() === 'da annunciare') return '';
  if (category?.id === 'best-performance') {
    const parts = trimmed.split(/\s+[–—]\s+/);
    if (parts.length > 1) {
      return parts[parts.length - 1].trim();
    }
  }
  return trimmed;
}

function formatAwardsCount(count) {
  return count === 1 ? '1 PREMIO' : `${count} PREMI`;
}

function buildOutroPodiumSlots(categories) {
  const tally = new Map();
  (categories || []).forEach((cat) => {
    const title = normalizeAwardTitle(cat.winner, cat);
    if (!title) return;
    const key = title.toLowerCase();
    const votes = typeof cat.votes === 'number' && !Number.isNaN(cat.votes) ? cat.votes : 0;
    const share =
      typeof cat.totalVotes === 'number' && cat.totalVotes > 0 ? votes / cat.totalVotes : 0;
    const existing = tally.get(key) || {
      title,
      awards: 0,
      totalVotes: 0,
      totalShare: 0,
      hasGoty: false,
      categoryLabels: []
    };
    if (cat.id !== 'best-performance') {
      existing.title = title;
    }
    existing.awards += 1;
    existing.totalVotes += votes;
    existing.totalShare += share;
    if (isGotyCategory(cat)) {
      existing.hasGoty = true;
    }
    if (cat.categoryIt) {
      existing.categoryLabels.push(cat.categoryIt);
    }
    tally.set(key, existing);
  });

  const sorted = [...tally.values()].sort((a, b) => {
    if (b.awards !== a.awards) return b.awards - a.awards;
    if (b.hasGoty !== a.hasGoty) return Number(b.hasGoty) - Number(a.hasGoty);
    if (b.totalVotes !== a.totalVotes) return b.totalVotes - a.totalVotes;
    if (b.totalShare !== a.totalShare) return b.totalShare - a.totalShare;
    return a.title.localeCompare(b.title, 'it');
  });

  if (sorted.length === 0) return [];

  const slots = [];
  let cursor = 0;
  let rank = 1;
  while (cursor < sorted.length && slots.length < 3) {
    const anchor = sorted[cursor];
    const group = [anchor];
    let next = cursor + 1;
    while (
      next < sorted.length &&
      sorted[next].awards === anchor.awards &&
      sorted[next].hasGoty === anchor.hasGoty &&
      sorted[next].totalVotes === anchor.totalVotes
    ) {
      group.push(sorted[next]);
      next += 1;
    }
    slots.push({
      rank,
      items: group,
      awards: anchor.awards,
      totalVotes: anchor.totalVotes
    });
    rank += group.length;
    cursor = next;
  }

  return slots;
}

function renderOutroPodium() {
  if (!dom.outroPodium || !dom.outroPodiumGrid) return;
  const slots = buildOutroPodiumSlots(state.categories);
  if (slots.length === 0) {
    dom.outroPodium.hidden = true;
    dom.outroPodiumGrid.replaceChildren();
    return;
  }

  const fragment = document.createDocumentFragment();
  slots.forEach((slot, idx) => {
    const slotEl = document.createElement('div');
    slotEl.className = `outro-podium__slot outro-podium__slot--${idx + 1}`;
    if (slot.items.length > 1) {
      slotEl.classList.add('is-tied');
    }

    slotEl.title = slot.items
      .map((item) => `${item.title}: ${item.categoryLabels.join(', ')}`)
      .join(' | ');

    const card = document.createElement('div');
    card.className = 'outro-podium__card';

    const rankRow = document.createElement('div');
    rankRow.className = 'outro-podium__rank-row';

    const rankBadge = document.createElement('span');
    rankBadge.className = 'outro-podium__rank';
    rankBadge.textContent = `${slot.rank}°`;
    rankRow.appendChild(rankBadge);

    if (slot.items.length > 1) {
      const tieBadge = document.createElement('span');
      tieBadge.className = 'outro-podium__tie';
      tieBadge.textContent = 'EX AEQUO';
      rankRow.appendChild(tieBadge);
    }

    card.appendChild(rankRow);

    const titlesWrap = document.createElement('div');
    titlesWrap.className = 'outro-podium__titles';
    const visibleItems = slot.items.slice(0, 3);
    visibleItems.forEach((item) => {
      const nameEl = document.createElement('strong');
      nameEl.className = 'outro-podium__name';
      nameEl.textContent = item.title;
      titlesWrap.appendChild(nameEl);
    });
    if (slot.items.length > visibleItems.length) {
      const extraEl = document.createElement('span');
      extraEl.className = 'outro-podium__more';
      extraEl.textContent = `+ altri ${slot.items.length - visibleItems.length}`;
      titlesWrap.appendChild(extraEl);
    }
    card.appendChild(titlesWrap);

    const meta = document.createElement('div');
    meta.className = 'outro-podium__meta';

    const awardsEl = document.createElement('span');
    awardsEl.className = 'outro-podium__awards';
    awardsEl.textContent = formatAwardsCount(slot.awards);
    meta.appendChild(awardsEl);

    if (slot.totalVotes > 0) {
      const votesEl = document.createElement('span');
      votesEl.className = 'outro-podium__votes';
      votesEl.textContent = slot.awards > 1 ? `${slot.totalVotes} voti tot.` : `${slot.totalVotes} voti`;
      meta.appendChild(votesEl);
    }

    card.appendChild(meta);

    const step = document.createElement('div');
    step.className = 'outro-podium__step';
    step.setAttribute('aria-hidden', 'true');
    const stepNum = document.createElement('span');
    stepNum.textContent = String(slot.rank);
    step.appendChild(stepNum);

    slotEl.appendChild(card);
    slotEl.appendChild(step);
    fragment.appendChild(slotEl);
  });

  dom.outroPodiumGrid.replaceChildren(fragment);
  dom.outroPodium.hidden = false;
}

function getRevealedCount() {
  return state.categories.filter((c) => state.revealedIds.has(c.id)).length;
}

function areAllCategoriesRevealed() {
  return state.categories.length > 0 && getRevealedCount() >= state.categories.length;
}

function isFinalJacketReady() {
  return state.categories.length > 1 && getRevealedCount() >= state.categories.length - 1;
}

function updateConcludeUI() {
  const gotyRevealed = isGotyRevealed();
  if (dom.headerConcludeBtn) dom.headerConcludeBtn.hidden = !gotyRevealed;
  if (dom.concludeEventBanner) dom.concludeEventBanner.hidden = !gotyRevealed;

  if (dom.modalConcludeBtn) {
    const activeCat = state.categories.find((c) => c.id === state.activeCategoryId);
    const showInModal =
      !state.isRevealingSuspense &&
      Boolean(activeCat) &&
      isGotyCategory(activeCat) &&
      state.revealedIds.has(activeCat.id);
    dom.modalConcludeBtn.hidden = !showInModal;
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
      ? `${category.categoryIt}: vincitore ${category.winner || 'da annunciare'}. Clicca per aprire a schermo intero.`
      : `${category.categoryIt} (${category.categoryEn}). Clicca per girare la card e svelare il vincitore.`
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
  ctaLabel.textContent = 'Svela vincitore';

  const ctaArrow = document.createElement('span');
  ctaArrow.className = 'award-card__cta-arrow';
  ctaArrow.setAttribute('aria-hidden', 'true');
  ctaArrow.textContent = '→';

  frontBottom.append(ctaLabel, ctaArrow);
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

  btn.addEventListener('click', (event) => handleCardClick(category, btn, event.detail === 0));

  slot.appendChild(btn);
  return slot;
}

function clearSuspenseTimers() {
  if (state.pendingModalTimer) {
    clearTimeout(state.pendingModalTimer);
    state.pendingModalTimer = null;
  }
  state.suspenseTimers.forEach((id) => clearTimeout(id));
  state.suspenseTimers = [];
  dom.cardsGrid.querySelectorAll('.award-card.is-activating').forEach((el) => {
    el.classList.remove('is-activating');
  });
}

function handleCardClick(category, cardButton, isKeyboard) {
  clearSuspenseTimers();

  const wasAlreadyRevealed = state.revealedIds.has(category.id);

  if (!wasAlreadyRevealed) {
    audioEngine.playFlip();
    const shouldAnimateSuspense =
      !prefersReducedMotion() && Array.isArray(category.nominees) && category.nominees.length > 0;

    if (shouldAnimateSuspense) {
      cardButton.classList.add('is-activating');
      state.pizzino?.onCardOpening(category);
      state.pendingModalTimer = window.setTimeout(() => {
        state.pendingModalTimer = null;
        cardButton.classList.remove('is-activating');
        openWinnerModal(category, cardButton, true, isKeyboard);
      }, 240);
    } else {
      state.revealedIds.add(category.id);
      saveRevealedSet();
      cardButton.classList.add('is-flipped');
      updateCardAriaLabel(cardButton, category, true);
      updateProgressUI();
      openWinnerModal(category, cardButton, true, isKeyboard);
    }
  } else {
    openWinnerModal(category, cardButton, false, isKeyboard);
  }
}

function renderSuspenseMedia(category, spotlightText) {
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
  title.id = 'modalSuspenseHighlightTitle';
  title.textContent = spotlightText || category.categoryIt;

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
  state.isRevealingSuspense = false;
  state.pendingRevealContext = null;

  if (!state.revealedIds.has(category.id)) {
    state.revealedIds.add(category.id);
    saveRevealedSet();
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
  dom.modalSkipSuspenseBtn.hidden = true;
  dom.modalReplayAudioBtn.hidden = false;
  updateConcludeUI();

  renderModalMedia(category);

  // Vote counter & percentage share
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

  if (withCelebration && !prefersReducedMotion()) {
    launchConfettiBurst();
  } else {
    stopConfetti();
  }

  audioEngine.playCategoryWinner(category);
  const allRevealed = areAllCategoriesRevealed() && isGotyRevealed();
  const diamondReady = isFinalJacketReady();
  const isDefinitiveGoty = isGotyCategory(category) && allRevealed;
  state.pizzino?.onWinnerRevealed(category, {
    withCelebration,
    isDefinitiveGoty,
    allRevealed,
    diamondReady
  });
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

  const shouldRunSuspense =
    withCelebration &&
    !prefersReducedMotion() &&
    Array.isArray(category.nominees) &&
    category.nominees.length > 0;

  dom.modal.classList.remove('is-suspense', 'is-revealed');
  dom.modal.hidden = false;
  document.body.classList.add('modal-open');

  if (shouldRunSuspense) {
    state.isRevealingSuspense = true;
    state.pendingRevealContext = { category, cardButton: triggerEl };
    dom.modal.classList.add('is-suspense');
    dom.modalRibbonText.textContent = 'SVELAMENTO IN CORSO...';
    dom.modalWinnerTitle.textContent = 'I CANDIDATI IN NOMINATION';
    dom.modalNomineesLabel.textContent = 'Candidati della categoria:';
    dom.modalSkipSuspenseBtn.hidden = false;
    dom.modalReplayAudioBtn.hidden = true;
    if (dom.modalConcludeBtn) dom.modalConcludeBtn.hidden = true;

    renderSuspenseMedia(category, category.categoryIt);
    renderModalNominees(category, false);
    stopConfetti();

    requestAnimationFrame(() => {
      dom.modal.classList.add('is-open');
      dom.modalCloseBtn.focus({ preventScroll: true });
    });

    audioEngine.playSuspenseRoll(SUSPENSE_DURATION_MS / 1000);
    state.pizzino?.onSuspenseStart(category);

    // Spotlight sweep across candidates over the 3-second buildup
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

    const revealTimer = window.setTimeout(() => {
      finalizeWinnerReveal(category, triggerEl, true);
    }, SUSPENSE_DURATION_MS);
    state.suspenseTimers.push(revealTimer);
  } else {
    finalizeWinnerReveal(category, triggerEl, withCelebration);
    requestAnimationFrame(() => {
      dom.modal.classList.add('is-open');
      dom.modalCloseBtn.focus({ preventScroll: true });
    });
  }
}

function closeWinnerModal(immediate = false, notifyCompanion = true) {
  if (dom.modal.hidden) return;

  clearSuspenseTimers();
  state.isRevealingSuspense = false;
  state.pendingRevealContext = null;

  dom.modal.classList.remove('is-open', 'is-suspense', 'is-revealed');
  document.body.classList.remove('modal-open');
  stopConfetti();
  audioEngine.stopWinnerAudio();

  if (notifyCompanion && state.pizzino) {
    state.pizzino.onModalClose({
      categoryId: state.activeCategoryId,
      revealedCount: getRevealedCount(),
      totalCount: state.categories.length,
      gotyRevealed: isGotyRevealed(),
      diamondReady: isFinalJacketReady()
    });
  }

  const finalizeClose = () => {
    dom.modal.hidden = true;
    state.activeCategoryId = null;
    if (dom.modalConcludeBtn) dom.modalConcludeBtn.hidden = true;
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
  saveRevealedSet();
  dom.cardsGrid.querySelectorAll('.award-card').forEach((cardEl) => {
    cardEl.classList.add('is-flipped');
    const cat = state.categories.find((c) => c.id === cardEl.dataset.categoryId);
    if (cat) updateCardAriaLabel(cardEl, cat, true);
  });
  updateProgressUI();
  updateConcludeUI();
  state.pizzino?.onRevealAll({
    diamondUnlocked: isFinalJacketReady()
  });
}

function resetAllCards() {
  if (state.pendingModalTimer) {
    clearTimeout(state.pendingModalTimer);
    state.pendingModalTimer = null;
  }
  closeWinnerModal(true, false);
  closeOutroCurtain();
  state.revealedIds.clear();
  saveRevealedSet();
  dom.cardsGrid.querySelectorAll('.award-card').forEach((cardEl) => {
    cardEl.classList.remove('is-flipped');
    const cat = state.categories.find((c) => c.id === cardEl.dataset.categoryId);
    if (cat) updateCardAriaLabel(cardEl, cat, false);
  });
  updateProgressUI();
  updateConcludeUI();
  state.pizzino?.onResetAll();
}

function getCurtainCanvas(key) {
  const map = {
    countdown: dom.countdownParticlesCanvas,
    intro: dom.introParticlesCanvas,
    outro: dom.outroParticlesCanvas
  };
  return map[key] || null;
}

function isCurtainActive(key) {
  const map = {
    countdown: state.isCountdownOpen,
    intro: state.isIntroOpen,
    outro: state.isOutroOpen
  };
  return Boolean(map[key]);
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

  const isRising = key === 'intro' || key === 'countdown';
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
      dom.introAudioStatusText.textContent = 'In riproduzione: Pre-Show Loop';
    } else if (blocked) {
      dom.introAudioStatusText.textContent = 'Clicca qui per avviare la musica Pre-Show';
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

function updateShowUI() {
  const running = audioEngine.isShowRunning;
  const muted = audioEngine.isMuted;

  dom.showToggleBtn.classList.toggle('is-live', running);
  dom.showToggleBtn.setAttribute('aria-pressed', String(running));
  const showLabel = dom.showToggleBtn.querySelector('.show-btn__label');
  if (showLabel) {
    showLabel.textContent = running ? 'Show Live' : 'Avvia Show';
  }

  if (dom.heroShowBtn) {
    const heroLabel = dom.heroShowBtn.querySelector('.hero-show-btn__label');
    const heroIcon = dom.heroShowBtn.querySelector('span[aria-hidden="true"]');
    if (heroLabel) heroLabel.textContent = running ? 'Show in corso (Pausa)' : 'Avvia lo Show';
    if (heroIcon) heroIcon.innerHTML = running ? '&#10074;&#10074;' : '&#9654;';
  }

  [dom.muteToggleBtn, dom.introMuteBtn, dom.outroMuteBtn].forEach((btn) => {
    if (!btn) return;
    btn.classList.toggle('is-muted', muted);
    btn.setAttribute('aria-pressed', String(muted));
    btn.setAttribute('aria-label', muted ? 'Attiva audio' : 'Disattiva audio');
  });

  updateCurtainAudioUI();
}

function playShowFromIntro() {
  if (!state.isIntroOpen) return;
  state.isIntroOpen = false;

  if (state.introTransitionTimer) {
    clearTimeout(state.introTransitionTimer);
    state.introTransitionTimer = null;
  }

  audioEngine.stopIntro();
  audioEngine.startShow();

  if (state.clipPlayer) {
    state.clipPlayer.stop();
  }

  if (dom.introOverlay) {
    dom.introOverlay.classList.remove('is-open', 'is-clip-expanded');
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
    state.pizzino?.enterStage({
      diamondUnlocked: isFinalJacketReady()
    });
  } else {
    state.introTransitionTimer = window.setTimeout(finalizeHide, 520);
    if (state.pizzinoEnterTimer) {
      clearTimeout(state.pizzinoEnterTimer);
    }
    state.pizzinoEnterTimer = window.setTimeout(() => {
      state.pizzinoEnterTimer = null;
      if (!state.isIntroOpen && !state.isOutroOpen) {
        state.pizzino?.enterStage({
          diamondUnlocked: isFinalJacketReady()
        });
      }
    }, 240);
  }

  updateShowUI();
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

  if (state.pendingModalTimer) {
    clearTimeout(state.pendingModalTimer);
    state.pendingModalTimer = null;
  }

  closeWinnerModal(true, false);

  const goty = getGotyCategory();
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

  renderOutroPodium();

  state.isOutroOpen = true;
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
      if (dom.outroBackBtn) {
        dom.outroBackBtn.focus({ preventScroll: true });
      }
    });
  });

  if (prefersReducedMotion()) {
    state.pizzino?.enterOutro({
      diamondUnlocked: isFinalJacketReady()
    });
  } else {
    state.pizzinoEnterTimer = window.setTimeout(() => {
      state.pizzinoEnterTimer = null;
      if (state.isOutroOpen) {
        state.pizzino?.enterOutro({
          diamondUnlocked: isFinalJacketReady()
        });
      }
    }, 260);
  }

  updateShowUI();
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
    dom.outroOverlay.classList.remove('is-open', 'is-clip-expanded');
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
    state.pizzino?.enterStage({
      fromOutro: true,
      diamondUnlocked: isFinalJacketReady()
    });
  } else {
    state.outroTransitionTimer = window.setTimeout(finalizeHide, 520);
    if (state.pizzinoEnterTimer) {
      clearTimeout(state.pizzinoEnterTimer);
    }
    state.pizzinoEnterTimer = window.setTimeout(() => {
      state.pizzinoEnterTimer = null;
      if (!state.isOutroOpen && !state.isIntroOpen) {
        state.pizzino?.enterStage({
          fromOutro: true,
          diamondUnlocked: isFinalJacketReady()
        });
      }
    }, 240);
  }

  updateShowUI();
}

function bindEvents() {
  dom.modalCloseBtn.addEventListener('click', closeWinnerModal);
  dom.modalBackBtn.addEventListener('click', closeWinnerModal);

  dom.modalSkipSuspenseBtn.addEventListener('click', () => {
    if (state.isRevealingSuspense && state.pendingRevealContext) {
      const { category, cardButton } = state.pendingRevealContext;
      audioEngine.stopSuspense();
      finalizeWinnerReveal(category, cardButton, true);
    }
  });

  dom.modalReplayAudioBtn.addEventListener('click', () => {
    const active = state.categories.find((c) => c.id === state.activeCategoryId);
    if (active) {
      if (audioEngine.isMuted) {
        audioEngine.setMuted(false);
        updateShowUI();
      }
      audioEngine.playCategoryWinner(active);
      state.pizzino?.onReplayAudio();
    }
  });

  dom.showToggleBtn.addEventListener('click', () => {
    if (audioEngine.isMuted && !audioEngine.isShowRunning) {
      audioEngine.setMuted(false);
    }
    audioEngine.toggleShow();
    updateShowUI();
    state.pizzino?.onAudioStateChange({
      isShowRunning: audioEngine.isShowRunning,
      isMuted: audioEngine.isMuted
    });
  });

  if (dom.heroShowBtn) {
    dom.heroShowBtn.addEventListener('click', () => {
      if (audioEngine.isMuted && !audioEngine.isShowRunning) {
        audioEngine.setMuted(false);
      }
      const wasRunning = audioEngine.isShowRunning;
      audioEngine.toggleShow();
      updateShowUI();
      state.pizzino?.onAudioStateChange({
        isShowRunning: audioEngine.isShowRunning,
        isMuted: audioEngine.isMuted
      });
      if (!wasRunning && dom.categoriesSection) {
        dom.categoriesSection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    });
  }

  dom.muteToggleBtn.addEventListener('click', () => {
    audioEngine.toggleMute();
    updateShowUI();
    if (!state.isIntroOpen && !state.isOutroOpen) {
      state.pizzino?.onAudioStateChange({
        isShowRunning: audioEngine.isShowRunning,
        isMuted: audioEngine.isMuted
      });
    }
  });

  if (dom.introPlayBtn) {
    dom.introPlayBtn.addEventListener('click', playShowFromIntro);
  }

  if (dom.introMuteBtn) {
    dom.introMuteBtn.addEventListener('click', () => {
      const muted = audioEngine.toggleMute();
      if (!muted && state.isIntroOpen && !audioEngine.isIntroStreamRunning) {
        audioEngine.startIntro();
      }
      updateShowUI();
    });
  }

  if (dom.introAudioBtn) {
    dom.introAudioBtn.addEventListener('click', () => {
      if (audioEngine.isMuted) {
        audioEngine.setMuted(false);
      }
      if (!audioEngine.isIntroStreamRunning) {
        audioEngine.startIntro();
      }
      updateShowUI();
    });
  }

  const bindClipControls = ({
    overlay,
    isOpen,
    canvas,
    soundPrompt,
    restartBtn,
    captionsBtn,
    expandBtn,
    scrubber,
    timeText,
    defaultDuration,
    getPlayer,
    getScrubbing,
    setScrubbing,
    isStreamRunning,
    isBlocked,
    startStream,
    seekStream
  }) => {
    if (overlay) {
      overlay.addEventListener('click', (event) => {
        if (!isOpen()) return;
        const target = event.target;
        if (target instanceof Element && target.closest('button, a, input')) return;
        if (isBlocked() || (!isStreamRunning() && !audioEngine.isMuted)) {
          startStream();
        }
      });
    }

    const startWithSound = () => {
      if (audioEngine.isMuted) {
        audioEngine.setMuted(false);
      }
      if (!isStreamRunning()) {
        startStream();
      }
      updateShowUI();
    };

    if (soundPrompt) {
      soundPrompt.addEventListener('click', startWithSound);
    }

    if (canvas) {
      canvas.addEventListener('click', () => {
        if (audioEngine.isMuted || isBlocked() || !isStreamRunning()) {
          startWithSound();
        }
      });
    }

    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        seekStream(0);
        const player = getPlayer();
        if (player) player.seekFallback(0);
        if (!isStreamRunning() && !audioEngine.isMuted) {
          startStream();
        }
        updateShowUI();
      });
    }

    if (captionsBtn) {
      captionsBtn.addEventListener('click', () => {
        const next = !captionsBtn.classList.contains('is-active');
        captionsBtn.classList.toggle('is-active', next);
        captionsBtn.setAttribute('aria-pressed', String(next));
        const player = getPlayer();
        if (player) player.setCaptionsEnabled(next);
      });
    }

    if (expandBtn && overlay) {
      expandBtn.addEventListener('click', () => {
        const expanded = overlay.classList.toggle('is-clip-expanded');
        expandBtn.classList.toggle('is-active', expanded);
        expandBtn.setAttribute('aria-pressed', String(expanded));
        overlay.scrollTop = 0;
      });
    }

    if (scrubber) {
      scrubber.addEventListener('input', () => {
        setScrubbing(true);
        const targetSec = Number(scrubber.value) || 0;
        seekStream(targetSec);
        const player = getPlayer();
        if (player) player.seekFallback(targetSec);
        if (timeText) {
          const dur = Number(scrubber.max) || defaultDuration;
          timeText.textContent = `${formatClipTime(targetSec)} / ${formatClipTime(dur)}`;
        }
      });
      const finishScrub = () => setScrubbing(false);
      scrubber.addEventListener('change', finishScrub);
      scrubber.addEventListener('pointerup', finishScrub);
    }
  };

  bindClipControls({
    overlay: dom.introOverlay,
    isOpen: () => state.isIntroOpen,
    canvas: dom.introClipCanvas,
    soundPrompt: dom.introClipSoundPrompt,
    restartBtn: dom.introClipRestartBtn,
    captionsBtn: dom.introClipCaptionsBtn,
    expandBtn: dom.introClipExpandBtn,
    scrubber: dom.introClipScrubber,
    timeText: dom.introClipTimeText,
    defaultDuration: STORY_DURATION_SEC || 168.048,
    getPlayer: () => state.clipPlayer,
    getScrubbing: () => state.isScrubbingClip,
    setScrubbing: (v) => { state.isScrubbingClip = v; },
    isStreamRunning: () => audioEngine.isIntroStreamRunning,
    isBlocked: () => audioEngine.introBlocked,
    startStream: () => audioEngine.startIntro(),
    seekStream: (s) => audioEngine.seekIntro(s)
  });

  bindClipControls({
    overlay: dom.outroOverlay,
    isOpen: () => state.isOutroOpen,
    canvas: dom.outroClipCanvas,
    soundPrompt: dom.outroClipSoundPrompt,
    restartBtn: dom.outroClipRestartBtn,
    captionsBtn: dom.outroClipCaptionsBtn,
    expandBtn: dom.outroClipExpandBtn,
    scrubber: dom.outroClipScrubber,
    timeText: dom.outroClipTimeText,
    defaultDuration: OUTRO_DURATION_SEC || 158.448,
    getPlayer: () => state.outroClipPlayer,
    getScrubbing: () => state.isScrubbingOutroClip,
    setScrubbing: (v) => { state.isScrubbingOutroClip = v; },
    isStreamRunning: () => audioEngine.isOutroStreamRunning,
    isBlocked: () => audioEngine.outroBlocked,
    startStream: () => audioEngine.startOutro(),
    seekStream: (s) => audioEngine.seekOutro(s)
  });

  [dom.headerConcludeBtn, dom.bannerConcludeBtn, dom.modalConcludeBtn].forEach((btn) => {
    if (btn) {
      btn.addEventListener('click', openOutroCurtain);
    }
  });

  if (dom.outroMuteBtn) {
    dom.outroMuteBtn.addEventListener('click', () => {
      const muted = audioEngine.toggleMute();
      if (!muted && state.isOutroOpen && !audioEngine.isOutroStreamRunning) {
        audioEngine.startOutro();
      }
      updateShowUI();
    });
  }

  if (dom.outroAudioBtn) {
    dom.outroAudioBtn.addEventListener('click', () => {
      if (audioEngine.isMuted) {
        audioEngine.setMuted(false);
      }
      if (!audioEngine.isOutroStreamRunning) {
        audioEngine.startOutro();
      }
      updateShowUI();
    });
  }

  if (dom.outroBackBtn) {
    dom.outroBackBtn.addEventListener('click', closeOutroCurtain);
  }

  dom.modal.addEventListener('click', (event) => {
    if (event.target instanceof HTMLElement && event.target.dataset.closeModal === 'true') {
      closeWinnerModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !dom.modal.hidden) {
      closeWinnerModal();
    } else if (
      event.key === 'Escape' &&
      state.isIntroOpen &&
      dom.introOverlay?.classList.contains('is-clip-expanded')
    ) {
      dom.introOverlay.classList.remove('is-clip-expanded');
      if (dom.introClipExpandBtn) {
        dom.introClipExpandBtn.classList.remove('is-active');
        dom.introClipExpandBtn.setAttribute('aria-pressed', 'false');
      }
    } else if (
      event.key === 'Escape' &&
      state.isOutroOpen &&
      dom.outroOverlay?.classList.contains('is-clip-expanded')
    ) {
      dom.outroOverlay.classList.remove('is-clip-expanded');
      if (dom.outroClipExpandBtn) {
        dom.outroClipExpandBtn.classList.remove('is-active');
        dom.outroClipExpandBtn.setAttribute('aria-pressed', 'false');
      }
    }
  });

  dom.revealAllBtn.addEventListener('click', revealAllCards);
  dom.resetAllBtn.addEventListener('click', resetAllCards);

  if (dom.manualJsonBtn && dom.manualJsonInput) {
    dom.manualJsonBtn.addEventListener('click', () => {
      dom.manualJsonInput.click();
    });
    dom.manualJsonInput.addEventListener('change', async () => {
      const file = dom.manualJsonInput.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        applyWinnersPayload(parsed);
        dom.loadError.hidden = true;
        dom.loadError.classList.remove('is-fallback');
      } catch (err) {
        console.error('JSON selezionato non valido:', err);
        if (dom.loadErrorText) {
          dom.loadErrorText.textContent = 'Il file selezionato non è un JSON valido di winners.json.';
        }
        dom.loadError.classList.remove('is-fallback');
        dom.loadError.hidden = false;
      }
      dom.manualJsonInput.value = '';
    });
  }
}

function applyWinnersPayload(payload) {
  state.categories = Array.isArray(payload.categories) ? payload.categories : [];
  dom.demoPill.hidden = !payload.isDemo;

  if (payload.event?.announcementNote) {
    dom.announcementNote.textContent = payload.event.announcementNote;
  }
  if (payload.event?.articleUrl) {
    dom.articleLink.href = payload.event.articleUrl;
    if (dom.outroArticleLink) {
      dom.outroArticleLink.href = payload.event.articleUrl;
    }
  }
  audioEngine.setIntroAudioUrl(payload.event?.introAudio || '');
  audioEngine.setShowAudioUrl(payload.event?.showAudio || '');
  audioEngine.setOutroAudioUrl(payload.event?.outroAudio || '');

  if (state.isIntroOpen && audioEngine.isIntroActive && !audioEngine.introBlocked) {
    audioEngine.startIntro();
  }

  const fragment = document.createDocumentFragment();
  state.categories.forEach((category) => {
    fragment.appendChild(createCategoryCard(category));
  });
  dom.cardsGrid.innerHTML = '';
  dom.cardsGrid.appendChild(fragment);

  updateProgressUI();
  updateConcludeUI();
}

function isShowUnlocked() {
  return state.konamiUnlocked || Date.now() >= SHOW_UNLOCK_AT_MS;
}

function handleKonamiKeydown(event) {
  if (!state.isCountdownOpen || state.konamiUnlocked) return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;

  const target = event.target;
  if (
    target instanceof HTMLElement &&
    (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
  ) {
    return;
  }

  const key = String(event.key || '').toLowerCase();
  if (!key) return;

  state.konamiBuffer.push(key);
  if (state.konamiBuffer.length > KONAMI_SEQUENCE.length) {
    state.konamiBuffer.shift();
  }

  const matched =
    state.konamiBuffer.length === KONAMI_SEQUENCE.length &&
    KONAMI_SEQUENCE.every((expected, idx) => state.konamiBuffer[idx] === expected);

  if (matched) {
    state.konamiUnlocked = true;
    state.konamiBuffer = [];
    document.removeEventListener('keydown', handleKonamiKeydown);
    audioEngine.playFlip();
    syncCountdownGate();
  }
}

function renderCountdownValues(remainingMs) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (dom.cdDays) dom.cdDays.textContent = String(days).padStart(2, '0');
  if (dom.cdHours) dom.cdHours.textContent = String(hours).padStart(2, '0');
  if (dom.cdMinutes) dom.cdMinutes.textContent = String(minutes).padStart(2, '0');
  if (dom.cdSeconds) dom.cdSeconds.textContent = String(seconds).padStart(2, '0');
}

function hideShowSectionsForLock() {
  if (dom.siteHeader) dom.siteHeader.hidden = true;
  if (dom.mainContent) dom.mainContent.hidden = true;
  if (dom.siteFooter) dom.siteFooter.hidden = true;
  if (dom.introOverlay) {
    dom.introOverlay.hidden = true;
    dom.introOverlay.classList.remove('is-open');
  }
  if (dom.cardsGrid) {
    dom.cardsGrid.innerHTML = '';
  }
}

function revealUnlockedShowShell() {
  if (dom.siteHeader) dom.siteHeader.hidden = false;
  if (dom.mainContent) dom.mainContent.hidden = false;
  if (dom.siteFooter) dom.siteFooter.hidden = false;
  if (dom.introOverlay) {
    dom.introOverlay.hidden = false;
    dom.introOverlay.classList.add('is-open');
  }
  document.body.classList.add('curtain-open');
}

function dismissCountdownGate(animateExit) {
  if (state.countdownTimer) {
    clearInterval(state.countdownTimer);
    state.countdownTimer = null;
  }
  document.removeEventListener('visibilitychange', syncCountdownGate);
  document.removeEventListener('keydown', handleKonamiKeydown);
  state.isCountdownOpen = false;
  stopCurtainParticles('countdown');

  if (!dom.countdownGate) return;

  if (!animateExit || prefersReducedMotion()) {
    dom.countdownGate.classList.remove('is-open', 'is-leaving');
    dom.countdownGate.hidden = true;
    return;
  }

  dom.countdownGate.classList.remove('is-open');
  dom.countdownGate.classList.add('is-leaving');
  window.setTimeout(() => {
    if (dom.countdownGate) {
      dom.countdownGate.hidden = true;
      dom.countdownGate.classList.remove('is-leaving');
    }
  }, 520);
}

async function startShowExperience() {
  if (state.hasStartedShowExperience || !isShowUnlocked()) return;
  state.hasStartedShowExperience = true;
  state.isIntroOpen = true;

  revealUnlockedShowShell();
  audioEngine.setStateChangeHandler(updateShowUI);
  bindEvents();
  startCurtainParticles('intro');

  if (dom.introClipCanvas && PreShowClipPlayer) {
    state.clipPlayer = new PreShowClipPlayer({
      canvas: dom.introClipCanvas,
      getTimeState: () => audioEngine.getIntroPlaybackState(),
      onUpdate: ({ currentTime, duration, sceneLabel }) => {
        if (dom.introClipSceneBadge && sceneLabel) {
          dom.introClipSceneBadge.textContent = sceneLabel;
        }
        const dur = duration > 0 ? duration : STORY_DURATION_SEC;
        if (dom.introClipScrubber && !state.isScrubbingClip) {
          dom.introClipScrubber.max = String(Math.floor(dur));
          dom.introClipScrubber.value = String(currentTime);
        }
        if (dom.introClipTimeText) {
          dom.introClipTimeText.textContent = `${formatClipTime(currentTime)} / ${formatClipTime(dur)}`;
        }
      }
    });
    state.clipPlayer.setReducedMotion(prefersReducedMotion());
    state.clipPlayer.start();
  }

  if (dom.outroClipCanvas && PostShowClipPlayer) {
    state.outroClipPlayer = new PostShowClipPlayer({
      canvas: dom.outroClipCanvas,
      getTimeState: () => audioEngine.getOutroPlaybackState(),
      onUpdate: ({ currentTime, duration, sceneLabel }) => {
        if (dom.outroClipSceneBadge && sceneLabel) {
          dom.outroClipSceneBadge.textContent = sceneLabel;
        }
        const dur = duration > 0 ? duration : OUTRO_DURATION_SEC;
        if (dom.outroClipScrubber && !state.isScrubbingOutroClip) {
          dom.outroClipScrubber.max = String(Math.floor(dur));
          dom.outroClipScrubber.value = String(currentTime);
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
          : audioEngine.getOutroPlaybackState()?.currentTime || 0,
      onProtestSfx: () => audioEngine.playPizzinoProtest(),
      onUnlockAudio: () => {
        if (!audioEngine.isMuted) {
          audioEngine.ensureContext();
        }
      }
    });
  }

  audioEngine.startIntro();
  updateShowUI();

  try {
    const { payload } = await loadWinnersData(DATA_URL);
    applyWinnersPayload(payload);
  } catch (err) {
    console.error('Errore nel caricamento di winners.json:', err);
    if (dom.loadError) {
      dom.loadError.classList.remove('is-fallback');
      dom.loadError.hidden = false;
    }
  }
}

function syncCountdownGate() {
  if (isShowUnlocked()) {
    dismissCountdownGate(true);
    startShowExperience();
    return;
  }
  renderCountdownValues(SHOW_UNLOCK_AT_MS - Date.now());
}

function init() {
  if (isShowUnlocked()) {
    dismissCountdownGate(false);
    startShowExperience();
    return;
  }

  state.isCountdownOpen = true;
  state.isIntroOpen = false;
  hideShowSectionsForLock();
  if (dom.countdownGate) {
    dom.countdownGate.hidden = false;
    dom.countdownGate.classList.add('is-open');
  }
  document.body.classList.add('curtain-open');

  renderCountdownValues(SHOW_UNLOCK_AT_MS - Date.now());
  startCurtainParticles('countdown');
  state.countdownTimer = window.setInterval(syncCountdownGate, 250);
  document.addEventListener('visibilitychange', syncCountdownGate);
  document.addEventListener('keydown', handleKonamiKeydown);
}

  init();
})();
