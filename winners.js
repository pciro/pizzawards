/**
 * PizzArcade Awards 2026 — Dedicated Winners-by-Category Page
 */
(() => {
  'use strict';

  const {
    createIconSvg,
    loadWinnersData,
    formatVotesText,
    getGotyCategory,
    isGotyCategory,
    renderAwardsPodium
  } = window.PizzArcade || {};

  const DATA_URL = './data/winners.json';

  const dom = {
    gotyCard: document.getElementById('winnersGotyCard'),
    gotyName: document.getElementById('winnersGotyName'),
    gotyVotes: document.getElementById('winnersGotyVotes'),
    podium: document.getElementById('winnersPodium'),
    podiumGrid: document.getElementById('winnersPodiumGrid'),
    list: document.getElementById('winnersList'),
    summaryHint: document.getElementById('winnersSummaryHint'),
    loadError: document.getElementById('winnersLoadError'),
    articleLink: document.getElementById('winnersArticleLink'),
    footerArticleLink: document.getElementById('winnersFooterArticleLink')
  };

  function createWinnerCategoryCard(category, categories) {
    const isGoty = isGotyCategory(category, categories);
    const card = document.createElement('article');
    card.className = 'winner-row-card';
    if (isGoty) {
      card.classList.add('winner-row-card--goty');
    }
    card.setAttribute('role', 'listitem');

    // Top row: category number, name & icon
    const head = document.createElement('header');
    head.className = 'winner-row-card__head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'winner-row-card__cat-meta';

    const badgeRow = document.createElement('div');
    badgeRow.className = 'winner-row-card__badges';

    const numEl = document.createElement('span');
    numEl.className = 'winner-row-card__num';
    numEl.textContent = `CAT. ${category.number}`;
    badgeRow.appendChild(numEl);

    if (isGoty) {
      const gotyTag = document.createElement('span');
      gotyTag.className = 'award-card__goty-tag';
      gotyTag.textContent = 'PREMIO PRINCIPALE';
      badgeRow.appendChild(gotyTag);
    }

    const catIt = document.createElement('h3');
    catIt.className = 'winner-row-card__cat-it';
    catIt.textContent = category.categoryIt;

    const catEn = document.createElement('p');
    catEn.className = 'winner-row-card__cat-en';
    catEn.textContent = category.categoryEn;

    titleWrap.append(badgeRow, catIt, catEn);

    const iconWrap = document.createElement('span');
    iconWrap.className = 'winner-row-card__icon';
    iconWrap.appendChild(createIconSvg(category.icon || 'trophy', 22));

    head.append(titleWrap, iconWrap);

    // Middle: Winner announcement + vote share bar
    const body = document.createElement('div');
    body.className = 'winner-row-card__body';

    const ribbon = document.createElement('span');
    ribbon.className = 'winner-row-card__ribbon';
    ribbon.textContent = isGoty ? '★ GIOCO DELL\'ANNO' : '★ VINCITORE';

    const winnerTitle = document.createElement('p');
    winnerTitle.className = 'winner-row-card__winner';
    winnerTitle.textContent = category.winner || 'Da annunciare';

    body.append(ribbon, winnerTitle);

    const hasVotes = typeof category.votes === 'number' && !Number.isNaN(category.votes);
    if (hasVotes) {
      const votesRow = document.createElement('div');
      votesRow.className = 'winner-row-card__votes';

      const votesLabel = document.createElement('span');
      votesLabel.className = 'winner-row-card__votes-count';
      const hasTotal = typeof category.totalVotes === 'number' && category.totalVotes > 0;
      if (hasTotal) {
        const pct = Math.round(Math.min(100, Math.max(0, (category.votes / category.totalVotes) * 100)) * 10) / 10;
        votesLabel.textContent = `${formatVotesText(category.votes)} su ${category.totalVotes} (${pct}%)`;

        const track = document.createElement('div');
        track.className = 'vote-share__track winner-row-card__track';
        track.setAttribute('aria-hidden', 'true');

        const fill = document.createElement('div');
        fill.className = 'vote-share__fill';
        fill.style.width = `${pct}%`;
        track.appendChild(fill);

        votesRow.append(votesLabel, track);
      } else {
        votesLabel.textContent = formatVotesText(category.votes);
        votesRow.appendChild(votesLabel);
      }

      body.appendChild(votesRow);
    }

    // Bottom: Nominees list
    if (Array.isArray(category.nominees) && category.nominees.length > 0) {
      const nomineesWrap = document.createElement('div');
      nomineesWrap.className = 'winner-row-card__nominees';

      const nomineesLabel = document.createElement('span');
      nomineesLabel.className = 'winner-row-card__nominees-label';
      nomineesLabel.textContent = 'In nomination:';

      const ul = document.createElement('ul');
      ul.className = 'nominees-list';

      category.nominees.forEach((nominee) => {
        const li = document.createElement('li');
        li.className = 'nominees-list__item';
        const isWinner =
          category.winner &&
          nominee.trim().toLowerCase() === category.winner.trim().toLowerCase();
        if (isWinner) {
          li.classList.add('nominees-list__item--winner');
          li.textContent = `★ ${nominee}`;
        } else {
          li.textContent = nominee;
        }
        ul.appendChild(li);
      });

      nomineesWrap.append(nomineesLabel, ul);
      card.append(head, body, nomineesWrap);
    } else {
      card.append(head, body);
    }

    return card;
  }

  function renderPage(payload) {
    const categories = Array.isArray(payload.categories) ? payload.categories : [];

    if (payload.event?.articleUrl) {
      if (dom.articleLink) dom.articleLink.href = payload.event.articleUrl;
      if (dom.footerArticleLink) dom.footerArticleLink.href = payload.event.articleUrl;
    }

    const goty = getGotyCategory(categories);
    if (dom.gotyCard && dom.gotyName && dom.gotyVotes && goty) {
      dom.gotyCard.hidden = false;
      dom.gotyName.textContent = goty.winner || 'Da annunciare';
      const hasVotes = typeof goty.votes === 'number' && !Number.isNaN(goty.votes);
      if (hasVotes && typeof goty.totalVotes === 'number' && goty.totalVotes > 0) {
        const pct = Math.round(Math.min(100, Math.max(0, (goty.votes / goty.totalVotes) * 100)) * 10) / 10;
        dom.gotyVotes.textContent = `${formatVotesText(goty.votes)} • ${pct}% DELLE PREFERENZE`;
      } else {
        dom.gotyVotes.textContent = hasVotes ? formatVotesText(goty.votes) : '';
      }
    }

    renderAwardsPodium(categories, dom.podium, dom.podiumGrid);

    if (dom.summaryHint) {
      dom.summaryHint.textContent = `${categories.length} categorie ufficiali ordinate dalla 01 alla ${String(categories.length).padStart(2, '0')}.`;
    }

    const fragment = document.createDocumentFragment();
    categories.forEach((cat) => {
      fragment.appendChild(createWinnerCategoryCard(cat, categories));
    });
    dom.list.replaceChildren(fragment);
  }

  async function init() {
    try {
      const { payload } = await loadWinnersData(DATA_URL);
      renderPage(payload);
    } catch (err) {
      console.error('Errore nel caricamento di winners.json:', err);
      if (dom.loadError) dom.loadError.hidden = false;
    }
  }

  init();
})();
