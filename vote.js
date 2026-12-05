(() => {
  'use strict';

  const {
    ShowAudioEngine,
    createIconSvg,
    prefersReducedMotion,
    loadWinnersData
  } = window.PizzArcade || {};

  const DRAFT_STORAGE_KEY = 'pizzarcade_awards_2026_vote_draft_v1';
  const SUBMITTED_STORAGE_KEY = 'pizzarcade_awards_2026_vote_submitted_v1';
  const DATA_URL = './data/winners.json';
  const DEFAULT_FORM_VIEW_URL =
    'https://docs.google.com/forms/d/e/1FAIpQLSeUMi0essj48F8PTtYiCngQq3d880vdKzmCzWnuWuYJpVoPnA/viewform';
  const DEFAULT_FORM_ACTION_URL =
    'https://docs.google.com/forms/d/e/1FAIpQLSeUMi0essj48F8PTtYiCngQq3d880vdKzmCzWnuWuYJpVoPnA/formResponse';

  const NICKNAME_ENTRY_ID = 'entry.2140345321';
  const CATEGORY_ENTRY_MAP = {
    'best-adaptation': 'entry.1842566835',
    'best-ongoing': 'entry.219557899',
    'best-multiplayer': 'entry.1366637386',
    'best-sports-racing': 'entry.1025771137',
    'best-sim-strategy': 'entry.8287434',
    'best-family': 'entry.1392766845',
    'best-fighting': 'entry.8257082',
    'best-rpg': 'entry.413557785',
    'best-action-adventure': 'entry.1837220501',
    'best-action': 'entry.1211558251',
    'best-independent': 'entry.715522646',
    'best-performance': 'entry.1833733084',
    'best-audio-design': 'entry.1008930519',
    'best-score-music': 'entry.1131965530',
    'best-art-direction': 'entry.1780591981',
    'best-narrative': 'entry.1508434640',
    'most-anticipated': 'entry.768863233',
    'best-game-direction': 'entry.1027127896',
    'game-of-the-year': 'entry.1980297679'
  };

  const audioEngine = ShowAudioEngine ? new ShowAudioEngine() : null;

  const state = {
    categories: [],
    nickname: '',
    votes: {},
    formViewUrl: DEFAULT_FORM_VIEW_URL,
    formActionUrl: DEFAULT_FORM_ACTION_URL,
    isSubmitting: false,
    confettiFrame: null,
    submittedReceipt: null
  };

  const dom = {
    voteHero: document.getElementById('voteHero'),
    voteJumpNav: document.getElementById('voteJumpNav'),
    voteJumpWrap: document.querySelector('.vote-jump-wrap'),
    voteBallotForm: document.getElementById('voteBallotForm'),
    voteCategoriesList: document.getElementById('voteCategoriesList'),
    voteLoadError: document.getElementById('voteLoadError'),
    voterNickname: document.getElementById('voterNickname'),
    nicknameCard: document.getElementById('nicknameCard'),
    nicknameError: document.getElementById('nicknameError'),
    originalFormLink: document.getElementById('originalFormLink'),
    voteMuteBtn: document.getElementById('voteMuteBtn'),
    voteProgressDot: document.getElementById('voteProgressDot'),
    voteCountText: document.getElementById('voteCountText'),
    voteResetBtn: document.getElementById('voteResetBtn'),
    voteDock: document.getElementById('voteDock'),
    dockSummaryText: document.getElementById('dockSummaryText'),
    dockPercentText: document.getElementById('dockPercentText'),
    dockProgressFill: document.getElementById('dockProgressFill'),
    voteSubmitError: document.getElementById('voteSubmitError'),
    submitBallotBtn: document.getElementById('submitBallotBtn'),
    voteSuccessSection: document.getElementById('voteSuccessSection'),
    receiptNickname: document.getElementById('receiptNickname'),
    voteReceiptList: document.getElementById('voteReceiptList'),
    copyBallotBtn: document.getElementById('copyBallotBtn'),
    voteAgainBtn: document.getElementById('voteAgainBtn'),
    copyToast: document.getElementById('copyToast'),
    confettiCanvas: document.getElementById('voteConfettiCanvas')
  };

  function safeJsonRead(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function safeJsonWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function saveDraft() {
    safeJsonWrite(DRAFT_STORAGE_KEY, {
      nickname: state.nickname,
      votes: state.votes
    });
  }

  function loadDraft() {
    const draft = safeJsonRead(DRAFT_STORAGE_KEY);
    if (!draft || typeof draft !== 'object') return;
    if (typeof draft.nickname === 'string') {
      state.nickname = draft.nickname;
    }
    if (draft.votes && typeof draft.votes === 'object') {
      state.votes = { ...draft.votes };
    }
  }

  function resolveFormAction(viewUrl) {
    if (typeof viewUrl !== 'string' || !viewUrl.trim()) return DEFAULT_FORM_ACTION_URL;
    const clean = viewUrl.trim();
    if (clean.includes('/formResponse')) return clean;
    if (clean.includes('/viewform')) {
      return clean.replace(/\/viewform(\?.*)?$/, '/formResponse');
    }
    return DEFAULT_FORM_ACTION_URL;
  }

  function buildFormParams() {
    const params = new URLSearchParams();
    params.set(NICKNAME_ENTRY_ID, state.nickname.trim());
    state.categories.forEach((cat) => {
      const entryName = CATEGORY_ENTRY_MAP[cat.id];
      const choice = state.votes[cat.id];
      if (entryName && typeof choice === 'string' && choice.length > 0) {
        params.set(entryName, choice);
      }
    });
    params.set('fvv', '1');
    params.set('pageHistory', '0');
    return params;
  }

  function updateMuteUI() {
    if (!dom.voteMuteBtn || !audioEngine) return;
    const muted = audioEngine.isMuted;
    dom.voteMuteBtn.classList.toggle('is-muted', muted);
    dom.voteMuteBtn.setAttribute('aria-pressed', String(muted));
    dom.voteMuteBtn.setAttribute('aria-label', muted ? 'Attiva effetti sonori' : 'Disattiva effetti sonori');
  }

  function updateProgressUI() {
    const total = state.categories.length;
    const votedCount = state.categories.filter((c) => Boolean(state.votes[c.id])).length;
    const hasNickname = Boolean(state.nickname.trim());
    const pct = total > 0 ? Math.round((votedCount / total) * 100) : 0;
    const missingCount = Math.max(0, total - votedCount);

    if (dom.voteCountText) {
      dom.voteCountText.textContent = `${votedCount} / ${total} VOTATE`;
    }
    if (dom.voteProgressDot) {
      dom.voteProgressDot.style.background =
        votedCount === total && total > 0 ? 'var(--gold-bright)' : 'var(--pa-cyan)';
    }
    if (dom.dockPercentText) {
      dom.dockPercentText.textContent = `${pct}%`;
    }
    if (dom.dockProgressFill) {
      dom.dockProgressFill.style.width = `${pct}%`;
    }

    if (dom.nicknameCard) {
      dom.nicknameCard.classList.toggle('is-filled', hasNickname);
      if (hasNickname) {
        dom.nicknameCard.classList.remove('has-error');
        if (dom.nicknameError) dom.nicknameError.hidden = true;
      }
    }

    const ready = hasNickname && missingCount === 0 && total > 0;
    if (dom.dockSummaryText) {
      if (ready) {
        dom.dockSummaryText.textContent = `Pronto! ${state.nickname.trim()} • Tutte le ${total} categorie completate`;
      } else if (!hasNickname && missingCount === 0) {
        dom.dockSummaryText.textContent = 'Tutte le categorie scelte! Inserisci il tuo nickname per inviare';
      } else {
        dom.dockSummaryText.textContent = `${votedCount} di ${total} categorie votate${hasNickname ? ` • ${state.nickname.trim()}` : ' • Inserisci nickname'}`;
      }
    }

    if (dom.submitBallotBtn) {
      dom.submitBallotBtn.classList.toggle('is-ready', ready);
      if (state.isSubmitting) {
        dom.submitBallotBtn.textContent = 'INVIO IN CORSO...';
      } else if (ready) {
        dom.submitBallotBtn.textContent = `★ INVIA I TUOI ${total} VOTI ★`;
      } else if (missingCount > 0) {
        dom.submitBallotBtn.textContent = `Completa i voti (mancano ${missingCount})`;
      } else {
        dom.submitBallotBtn.textContent = 'Inserisci il nickname per inviare';
      }
    }
  }

  function renderJumpBar() {
    if (!dom.voteJumpNav) return;
    const frag = document.createDocumentFragment();
    state.categories.forEach((cat) => {
      const a = document.createElement('a');
      a.href = `#vote-cat-${cat.id}`;
      a.className = 'vote-jump-pill';
      if (cat.featured) a.classList.add('is-featured');
      if (state.votes[cat.id]) a.classList.add('is-voted');
      a.dataset.jumpCatId = cat.id;
      a.textContent = cat.featured ? `★ ${cat.number} GOTY` : cat.number;
      a.title = cat.categoryIt;
      frag.appendChild(a);
    });
    dom.voteJumpNav.innerHTML = '';
    dom.voteJumpNav.appendChild(frag);
  }

  function syncCategorySelectionUI(catId) {
    const fs = document.getElementById(`vote-cat-${catId}`);
    const chosen = state.votes[catId];
    if (fs) {
      fs.classList.toggle('is-voted', Boolean(chosen));
      fs.classList.remove('is-attention');
      const status = fs.querySelector('.vote-category__status');
      if (status) {
        status.textContent = chosen ? '✓ Scelta fatta' : 'Da votare';
      }
      fs.querySelectorAll('.vote-nominee').forEach((label) => {
        const input = label.querySelector('input[type="radio"]');
        const isSelected = Boolean(input && input.value === chosen);
        label.classList.toggle('is-selected', isSelected);
        if (input) input.checked = isSelected;
      });
    }
    const jumpPill = dom.voteJumpNav?.querySelector(`[data-jump-cat-id="${catId}"]`);
    if (jumpPill) {
      jumpPill.classList.toggle('is-voted', Boolean(chosen));
    }
  }

  function renderCategories() {
    if (!dom.voteCategoriesList) return;
    const frag = document.createDocumentFragment();

    state.categories.forEach((cat) => {
      const fs = document.createElement('fieldset');
      fs.className = 'vote-category';
      fs.id = `vote-cat-${cat.id}`;
      if (cat.featured) fs.classList.add('vote-category--featured');
      if (state.votes[cat.id]) fs.classList.add('is-voted');

      const legend = document.createElement('legend');
      legend.className = 'sr-only';
      legend.textContent = `${cat.number} ${cat.categoryIt}`;
      fs.appendChild(legend);

      const head = document.createElement('div');
      head.className = 'vote-category__head';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'vote-category__title-wrap';

      const iconBox = document.createElement('span');
      iconBox.className = 'vote-category__icon';
      if (createIconSvg) {
        iconBox.appendChild(createIconSvg(cat.icon, 21));
      }

      const textBox = document.createElement('div');
      const numEl = document.createElement('span');
      numEl.className = 'vote-category__num';
      numEl.textContent = cat.featured ? `CAT. ${cat.number} • PREMIO PRINCIPALE` : `CATEGORIA ${cat.number}`;

      const h2 = document.createElement('h2');
      h2.className = 'vote-category__title';
      h2.textContent = cat.categoryIt;

      const enEl = document.createElement('span');
      enEl.className = 'vote-category__en';
      enEl.textContent = cat.categoryEn;

      textBox.append(numEl, h2, enEl);
      titleWrap.append(iconBox, textBox);

      const status = document.createElement('span');
      status.className = 'vote-category__status';
      status.textContent = state.votes[cat.id] ? '✓ Scelta fatta' : 'Da votare';

      head.append(titleWrap, status);
      fs.appendChild(head);

      const grid = document.createElement('div');
      grid.className = 'vote-nominees-grid';
      grid.setAttribute('role', 'radiogroup');
      grid.setAttribute('aria-label', cat.categoryIt);

      (cat.nominees || []).forEach((nominee, nomIdx) => {
        const label = document.createElement('label');
        label.className = 'vote-nominee';
        const isSelected = state.votes[cat.id] === nominee;
        if (isSelected) label.classList.add('is-selected');

        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.className = 'sr-only';
        radio.name = `cat_${cat.id}`;
        radio.value = nominee;
        radio.checked = isSelected;

        radio.addEventListener('change', () => {
          state.votes[cat.id] = nominee;
          saveDraft();
          syncCategorySelectionUI(cat.id);
          if (dom.voteSubmitError) dom.voteSubmitError.hidden = true;
          updateProgressUI();

          if (audioEngine && !audioEngine.isMuted) {
            const ctx = audioEngine.ensureContext();
            if (ctx && audioEngine.playPluckBell) {
              audioEngine.playPluckBell('D5', ctx.currentTime, 0.16, 0.1, ((nomIdx % 3) - 1) * 0.25, audioEngine.sfxBus);
            }
          }
        });

        const nameSpan = document.createElement('span');
        nameSpan.className = 'vote-nominee__name';
        nameSpan.textContent = nominee;

        const checkSpan = document.createElement('span');
        checkSpan.className = 'vote-nominee__check';
        checkSpan.setAttribute('aria-hidden', 'true');
        checkSpan.textContent = '✓';

        label.append(radio, nameSpan, checkSpan);
        grid.appendChild(label);
      });

      fs.appendChild(grid);
      frag.appendChild(fs);
    });

    dom.voteCategoriesList.innerHTML = '';
    dom.voteCategoriesList.appendChild(frag);
  }

  function stopConfetti() {
    if (state.confettiFrame) {
      cancelAnimationFrame(state.confettiFrame);
      state.confettiFrame = null;
    }
    if (dom.confettiCanvas) {
      const ctx = dom.confettiCanvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);
    }
  }

  function launchVoteConfetti() {
    if (!dom.confettiCanvas || (prefersReducedMotion && prefersReducedMotion())) return;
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
    const particles = Array.from({ length: 84 }, (_, idx) => {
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

  function showReceipt(receipt) {
    state.submittedReceipt = receipt;
    if (dom.voteHero) dom.voteHero.hidden = true;
    if (dom.voteJumpWrap) dom.voteJumpWrap.hidden = true;
    if (dom.voteBallotForm) dom.voteBallotForm.hidden = true;
    if (dom.voteDock) dom.voteDock.hidden = true;
    if (dom.voteSuccessSection) dom.voteSuccessSection.hidden = false;

    if (dom.receiptNickname) {
      dom.receiptNickname.textContent = receipt.nickname || 'giocatore';
    }

    if (dom.voteReceiptList) {
      const frag = document.createDocumentFragment();
      state.categories.forEach((cat) => {
        const item = document.createElement('div');
        item.className = 'vote-receipt-item';
        const cLabel = document.createElement('span');
        cLabel.className = 'vote-receipt-item__cat';
        cLabel.textContent = `${cat.number} • ${cat.categoryIt}`;
        const pLabel = document.createElement('strong');
        pLabel.className = 'vote-receipt-item__pick';
        pLabel.textContent = receipt.votes[cat.id] || '—';
        item.append(cLabel, pLabel);
        frag.appendChild(item);
      });
      dom.voteReceiptList.innerHTML = '';
      dom.voteReceiptList.appendChild(frag);
    }

    window.scrollTo({ top: 0, behavior: prefersReducedMotion?.() ? 'auto' : 'smooth' });
  }

  function hideReceiptForNewVote() {
    state.submittedReceipt = null;
    try {
      localStorage.removeItem(SUBMITTED_STORAGE_KEY);
    } catch {
      // ignore
    }
    if (dom.voteHero) dom.voteHero.hidden = false;
    if (dom.voteJumpWrap) dom.voteJumpWrap.hidden = false;
    if (dom.voteBallotForm) dom.voteBallotForm.hidden = false;
    if (dom.voteDock) dom.voteDock.hidden = false;
    if (dom.voteSuccessSection) dom.voteSuccessSection.hidden = true;
    stopConfetti();
  }

  function validateBallot() {
    const cleanNick = state.nickname.trim();
    if (!cleanNick) {
      if (dom.nicknameCard) dom.nicknameCard.classList.add('has-error');
      if (dom.nicknameError) dom.nicknameError.hidden = false;
      if (dom.voteSubmitError) {
        dom.voteSubmitError.textContent = 'Inserisci il tuo nome / nickname prima di inviare.';
        dom.voteSubmitError.hidden = false;
      }
      dom.nicknameCard?.scrollIntoView({ behavior: prefersReducedMotion?.() ? 'auto' : 'smooth', block: 'center' });
      dom.voterNickname?.focus({ preventScroll: true });
      return false;
    }

    const firstMissing = state.categories.find((cat) => !state.votes[cat.id]);
    if (firstMissing) {
      const missingCount = state.categories.filter((c) => !state.votes[c.id]).length;
      const fs = document.getElementById(`vote-cat-${firstMissing.id}`);
      if (fs) {
        fs.classList.add('is-attention');
        fs.scrollIntoView({ behavior: prefersReducedMotion?.() ? 'auto' : 'smooth', block: 'center' });
      }
      if (dom.voteSubmitError) {
        dom.voteSubmitError.textContent = `Mancano ${missingCount} categorie: seleziona un gioco per "${firstMissing.categoryIt}".`;
        dom.voteSubmitError.hidden = false;
      }
      return false;
    }

    return true;
  }

  async function submitBallot() {
    if (state.isSubmitting) return;
    if (!validateBallot()) return;

    state.isSubmitting = true;
    if (dom.submitBallotBtn) dom.submitBallotBtn.disabled = true;
    if (dom.voteSubmitError) dom.voteSubmitError.hidden = true;
    updateProgressUI();

    const params = buildFormParams();

    try {
      await fetch(state.formActionUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: params
      });

      const receipt = {
        nickname: state.nickname.trim(),
        votes: { ...state.votes },
        submittedAt: new Date().toISOString()
      };
      safeJsonWrite(SUBMITTED_STORAGE_KEY, receipt);
      showReceipt(receipt);
      launchVoteConfetti();
      if (audioEngine && !audioEngine.isMuted) {
        audioEngine.playCategoryWinner({ id: 'game-of-the-year' });
      }
    } catch (err) {
      console.error('Errore invio al Google Form:', err);
      if (dom.voteSubmitError) {
        dom.voteSubmitError.textContent =
          'Invio non riuscito (verifica la connessione o un eventuale blocco tracker). Puoi riprovare o ';
        const fallbackLink = document.createElement('a');
        fallbackLink.href = state.formViewUrl;
        fallbackLink.target = '_blank';
        fallbackLink.rel = 'noopener noreferrer';
        fallbackLink.style.color = 'var(--gold-bright)';
        fallbackLink.textContent = 'votare sul Google Form originale';
        dom.voteSubmitError.append(fallbackLink, '.');
        dom.voteSubmitError.hidden = false;
      }
    } finally {
      state.isSubmitting = false;
      if (dom.submitBallotBtn) dom.submitBallotBtn.disabled = false;
      updateProgressUI();
    }
  }

  function resetDraft() {
    state.votes = {};
    saveDraft();
    state.categories.forEach((cat) => syncCategorySelectionUI(cat.id));
    if (dom.voteSubmitError) dom.voteSubmitError.hidden = true;
    updateProgressUI();
  }

  async function copyBallotSummary() {
    const receipt = state.submittedReceipt;
    if (!receipt) return;
    const lines = [
      `🏆 I miei voti ai PizzArcade Awards 2026 (${receipt.nickname}):`,
      ...state.categories.map((c) => `• ${c.categoryIt}: ${receipt.votes[c.id] || '—'}`),
      'Vota anche tu: https://awards.pizzarcade.it/vota.html'
    ];
    const text = lines.join('\n');

    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      ta.remove();
    }

    if (copied && dom.copyToast) {
      dom.copyToast.hidden = false;
      window.setTimeout(() => {
        if (dom.copyToast) dom.copyToast.hidden = true;
      }, 2800);
    }
  }

  function bindEvents() {
    if (dom.voterNickname) {
      dom.voterNickname.addEventListener('input', () => {
        state.nickname = dom.voterNickname.value;
        saveDraft();
        if (dom.voteSubmitError) dom.voteSubmitError.hidden = true;
        updateProgressUI();
      });
    }

    if (dom.voteMuteBtn && audioEngine) {
      dom.voteMuteBtn.addEventListener('click', () => {
        audioEngine.toggleMute();
        updateMuteUI();
      });
    }

    if (dom.voteResetBtn) {
      dom.voteResetBtn.addEventListener('click', () => {
        if (state.submittedReceipt) {
          hideReceiptForNewVote();
        }
        resetDraft();
      });
    }

    if (dom.submitBallotBtn) {
      dom.submitBallotBtn.addEventListener('click', submitBallot);
    }

    if (dom.voteBallotForm) {
      dom.voteBallotForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitBallot();
      });
    }

    if (dom.copyBallotBtn) {
      dom.copyBallotBtn.addEventListener('click', copyBallotSummary);
    }

    if (dom.voteAgainBtn) {
      dom.voteAgainBtn.addEventListener('click', () => {
        hideReceiptForNewVote();
        updateProgressUI();
      });
    }
  }

  async function init() {
    loadDraft();
    if (dom.voterNickname && state.nickname) {
      dom.voterNickname.value = state.nickname;
    }
    bindEvents();
    updateMuteUI();

    try {
      const { payload } = await loadWinnersData(DATA_URL);
      state.categories = Array.isArray(payload.categories) ? payload.categories : [];
      if (payload.event?.formUrl) {
        state.formViewUrl = payload.event.formUrl;
        state.formActionUrl = resolveFormAction(payload.event.formUrl);
        if (dom.originalFormLink) {
          dom.originalFormLink.href = state.formViewUrl;
        }
      }

      renderJumpBar();
      renderCategories();
      updateProgressUI();

      const priorReceipt = safeJsonRead(SUBMITTED_STORAGE_KEY);
      if (
        priorReceipt &&
        priorReceipt.nickname &&
        priorReceipt.votes &&
        state.categories.every((c) => Boolean(priorReceipt.votes[c.id]))
      ) {
        showReceipt(priorReceipt);
      }
    } catch (err) {
      console.error('Errore nel caricamento delle categorie:', err);
      if (dom.voteLoadError) dom.voteLoadError.hidden = false;
      if (dom.voteDock) dom.voteDock.hidden = true;
    }
  }

  init();
})();
