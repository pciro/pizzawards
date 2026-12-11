/**
 * PizzArcade Awards 2026 — Shared UI Icons, Data Loader & Winners Podium Helpers
 * Used by the digital show (`index.html`), winners archive (`vincitori.html`), and ballot (`vota.html`).
 */
(() => {
  'use strict';

  const ICONS = {
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a1 1 0 0 0-1 1v1a3 3 0 0 0 3 3h1M17 6h3a1 1 0 0 1 1 1v1a3 3 0 0 1-3 3h-1"/>',
    clapperboard: '<path d="M4 11h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9z"/><path d="M4 11V7a1 1 0 0 1 1-1l14-3 1 4-16 4z"/><path d="M9 5.9l2.5 3.6M14 4.8l2.5 3.6"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    palette: '<path d="M12 2a10 10 0 0 0 0 20c1.6 0 2.5-1.1 2.5-2.3 0-.6-.2-1.1-.5-1.5-.3-.4-.5-.9-.5-1.5 0-1.2 1-2.2 2.2-2.2H18a4 4 0 0 0 4-4c0-4.7-4.5-8.5-10-8.5z"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="10.5" cy="7.5" r="1.2"/><circle cx="15" cy="8" r="1.2"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
    masks: '<path d="M2 5c0 7 4 12 8 12s8-5 8-12c-3 1-5 1-8 0-3 1-5 1-8 0z"/><path d="M6.5 9.5h.01M13.5 9.5h.01M7.5 13c1.5 1.2 3.5 1.2 5 0"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z"/>',
    sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    fist: '<path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    gamepad: '<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="13" r="1"/><circle cx="18" cy="11" r="1"/><rect x="2" y="6" width="20" height="12" rx="4"/>',
    chess: '<path d="M12 2l2 4h-4l2-4z"/><path d="M9 6h6l-1 4h-4L9 6z"/><path d="M8 10h8l1.5 7h-11L8 10z"/><rect x="5" y="17" width="14" height="4" rx="1"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    infinity: '<path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/>',
    film: '<rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/>',
    telescope: '<path d="M10.065 12.493l-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44"/><path d="M13.56 11.747l4.332-.924"/><path d="M16 21l-3.105-6.21"/><path d="M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z"/><path d="M9 21l3-6"/>'
  };

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function createIconSvg(iconName, size = 20) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = ICONS[iconName] || ICONS.trophy;
    return svg;
  }

  async function loadWinnersData(dataUrl = './data/winners.json') {
    const fallback = window.PizzArcade?.FALLBACK_DATA || null;
    try {
      const response = await fetch(dataUrl, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      return { payload, isFallback: false };
    } catch (err) {
      if (window.location.protocol === 'file:' && fallback) {
        return { payload: fallback, isFallback: true };
      }
      throw err;
    }
  }

  function formatVotesText(votes) {
    if (typeof votes !== 'number' || Number.isNaN(votes)) return '— VOTI';
    return votes === 1 ? '1 VOTO' : `${votes} VOTI`;
  }

  function getGotyCategory(categories) {
    if (!Array.isArray(categories)) return null;
    return (
      categories.find((c) => c.id === 'game-of-the-year') ||
      categories.find((c) => c.featured) ||
      null
    );
  }

  function isGotyCategory(category, categories) {
    if (!category) return false;
    const goty = getGotyCategory(categories);
    return goty ? category.id === goty.id : category.id === 'game-of-the-year';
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

  function buildAwardsPodiumSlots(categories) {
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
      if (isGotyCategory(cat, categories)) {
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

  function renderAwardsPodium(categories, containerEl, gridEl) {
    if (!containerEl || !gridEl) return;
    const slots = buildAwardsPodiumSlots(categories);
    if (slots.length === 0) {
      containerEl.hidden = true;
      gridEl.replaceChildren();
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

    gridEl.replaceChildren(fragment);
    containerEl.hidden = false;
  }

  window.PizzArcade = window.PizzArcade || {};
  window.PizzArcade.ICONS = ICONS;
  window.PizzArcade.prefersReducedMotion = prefersReducedMotion;
  window.PizzArcade.createIconSvg = createIconSvg;
  window.PizzArcade.loadWinnersData = loadWinnersData;
  window.PizzArcade.formatVotesText = formatVotesText;
  window.PizzArcade.getGotyCategory = getGotyCategory;
  window.PizzArcade.isGotyCategory = isGotyCategory;
  window.PizzArcade.normalizeAwardTitle = normalizeAwardTitle;
  window.PizzArcade.buildAwardsPodiumSlots = buildAwardsPodiumSlots;
  window.PizzArcade.renderAwardsPodium = renderAwardsPodium;
})();
