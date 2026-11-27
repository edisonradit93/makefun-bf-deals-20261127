import {
  CATEGORIES,
  COMPARE_GROUPS,
  DEALS,
  STORES,
  VERDICT_META,
} from './deals.js';

const STORAGE_KEY = 'priceproof_bf2026_watchlist_v1';

const state = {
  search: '',
  category: 'all',
  store: 'All Stores',
  verdict: 'all',
  minDiscount: 0,
  sort: 'score',
  savedOnly: false,
  compare: 'xm5',
  compareOpen: true,
  savedIds: loadSavedIds(),
};

const els = {
  kpiTotal: document.getElementById('kpi-total'),
  kpiLows: document.getElementById('kpi-lows'),
  kpiMaxPct: document.getElementById('kpi-max-pct'),
  kpiMaxSave: document.getElementById('kpi-max-save'),
  watchlistToggle: document.getElementById('watchlist-toggle'),
  watchlistCount: document.getElementById('watchlist-count'),
  exportCsv: document.getElementById('export-csv'),
  compareOpenBtn: document.getElementById('compare-open-btn'),
  compareSection: document.getElementById('compare-section'),
  compareTitle: document.getElementById('compare-title'),
  compareNote: document.getElementById('compare-note'),
  compareSelect: document.getElementById('compare-select'),
  compareClose: document.getElementById('compare-close'),
  compareGrid: document.getElementById('compare-grid'),
  searchInput: document.getElementById('search-input'),
  storeSelect: document.getElementById('store-select'),
  verdictSelect: document.getElementById('verdict-select'),
  sortSelect: document.getElementById('sort-select'),
  categoryPills: document.getElementById('category-pills'),
  minDiscount: document.getElementById('min-discount'),
  minDiscountVal: document.getElementById('min-discount-val'),
  resetFilters: document.getElementById('reset-filters'),
  resultsSummary: document.getElementById('results-summary'),
  activeFilters: document.getElementById('active-filters'),
  statusToast: document.getElementById('status-toast'),
  dealsGrid: document.getElementById('deals-grid'),
};

let toastTimer = null;

function showToast(message) {
  if (!els.statusToast) return;
  els.statusToast.textContent = message;
  els.statusToast.hidden = false;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.statusToast.hidden = true;
  }, 2600);
}

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function persistSavedIds() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.savedIds]));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function formatMoney(value) {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function readQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');
  if (cat && CATEGORIES.some((c) => c.id.toLowerCase() === cat.toLowerCase())) {
    const match = CATEGORIES.find((c) => c.id.toLowerCase() === cat.toLowerCase());
    if (match) state.category = match.id;
  }

  const verdict = params.get('verdict');
  if (verdict && ['all', 'low', 'strong', 'routine', 'inflated'].includes(verdict)) {
    state.verdict = verdict;
  }

  const store = params.get('store');
  if (store && STORES.includes(store)) {
    state.store = store;
  }

  const min = Number.parseInt(params.get('min') ?? '', 10);
  if (Number.isFinite(min) && min >= 0 && min <= 55) {
    state.minDiscount = min;
  }

  const sort = params.get('sort');
  if (sort && ['score', 'savings', 'pct', 'price'].includes(sort)) {
    state.sort = sort;
  }

  const q = params.get('q');
  if (q !== null) {
    state.search = q;
  }

  if (params.get('saved') === '1') {
    state.savedOnly = true;
  }

  const compare = params.get('compare');
  if (compare === 'none') {
    state.compareOpen = false;
  } else if (compare && Object.hasOwn(COMPARE_GROUPS, compare)) {
    state.compare = compare;
    state.compareOpen = true;
  }
}

function syncQueryParams() {
  const params = new URLSearchParams();
  if (state.category !== 'all') params.set('cat', state.category);
  if (state.verdict !== 'all') params.set('verdict', state.verdict);
  if (state.store !== 'All Stores') params.set('store', state.store);
  if (state.minDiscount > 0) params.set('min', String(state.minDiscount));
  if (state.sort !== 'score') params.set('sort', state.sort);
  if (state.search.trim() !== '') params.set('q', state.search.trim());
  if (state.savedOnly) params.set('saved', '1');
  if (!state.compareOpen) {
    params.set('compare', 'none');
  } else if (state.compare !== 'xm5') {
    params.set('compare', state.compare);
  }
  const qs = params.toString();
  const next = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(null, '', next);
}

function getFilteredDeals() {
  const q = state.search.trim().toLowerCase();
  const filtered = DEALS.filter((deal) => {
    if (state.category !== 'all' && deal.category !== state.category) return false;
    if (state.store !== 'All Stores' && deal.store !== state.store) return false;
    if (state.verdict !== 'all') {
      const verdictId = VERDICT_META[deal.verdict]?.id;
      if (verdictId !== state.verdict) return false;
    }
    if (deal.discountPct < state.minDiscount) return false;
    if (state.savedOnly && !state.savedIds.has(deal.id)) return false;
    if (q !== '') {
      const haystack = `${deal.product} ${deal.shortSpec} ${deal.store} ${deal.source} ${deal.verdict} ${deal.category}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (state.sort === 'savings') return b.savings - a.savings || b.discountPct - a.discountPct;
    if (state.sort === 'pct') return b.discountPct - a.discountPct || b.savings - a.savings;
    if (state.sort === 'price') return a.salePrice - b.salePrice || b.discountPct - a.discountPct;
    return b.dealScore - a.dealScore || b.discountPct - a.discountPct;
  });
  return sorted;
}

function initControls() {
  els.storeSelect.innerHTML = STORES.map(
    (s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`
  ).join('');

  els.compareSelect.innerHTML = Object.values(COMPARE_GROUPS)
    .map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.title)}</option>`)
    .join('');

  els.categoryPills.innerHTML = CATEGORIES.map(
    (c) =>
      `<button type="button" class="cat-pill" data-category="${escapeHtml(c.id)}">${escapeHtml(c.label)}</button>`
  ).join('');
}

function renderKpis() {
  const lowCount = DEALS.filter((d) => d.verdict === 'All-Time Low').length;
  const maxPctDeal = [...DEALS].sort((a, b) => b.discountPct - a.discountPct)[0];
  const maxSaveDeal = [...DEALS].sort((a, b) => b.savings - a.savings)[0];
  els.kpiTotal.textContent = String(DEALS.length);
  els.kpiLows.textContent = String(lowCount);
  els.kpiMaxPct.textContent = `${maxPctDeal.discountPct}%`;
  els.kpiMaxSave.textContent = `$${Math.round(maxSaveDeal.savings).toLocaleString('en-US')}`;
}

function renderComparePanel() {
  if (els.compareOpenBtn) {
    els.compareOpenBtn.hidden = state.compareOpen;
  }
  if (!state.compareOpen) {
    els.compareSection.classList.add('is-hidden');
    return;
  }
  els.compareSection.classList.remove('is-hidden');
  const group = COMPARE_GROUPS[state.compare] ?? COMPARE_GROUPS.xm5;
  els.compareSelect.value = group.id;
  els.compareTitle.textContent = group.title;
  els.compareNote.textContent = group.note;

  const items = DEALS.filter((d) => d.compareGroup === group.id).sort(
    (a, b) => a.salePrice - b.salePrice
  );
  const minPrice = items[0]?.salePrice ?? 0;

  els.compareGrid.innerHTML = items
    .map((item) => {
      const diff = Number((item.salePrice - minPrice).toFixed(2));
      const isWinner = diff === 0;
      const meta = VERDICT_META[item.verdict];
      return `
        <article class="compare-cell ${isWinner ? 'is-winner' : ''}">
          <div class="compare-cell-top">
            <span class="store-chip">${escapeHtml(item.store)}</span>
            ${
              isWinner
                ? '<span class="winner-tag">Lowest Price</span>'
                : `<span class="verdict-badge ${meta.tone}">${escapeHtml(item.verdict)}</span>`
            }
          </div>
          <div class="compare-price-row">
            <span class="compare-price">${formatMoney(item.salePrice)}</span>
            <span class="compare-usual">${formatMoney(item.usualPrice)}</span>
            <span class="discount-pill">-${item.discountPct}%</span>
          </div>
          <div class="compare-delta">
            ${
              isWinner
                ? `Best verified deal · Save ${formatMoney(item.savings)}`
                : `+${formatMoney(diff)} vs. lowest store`
            }
          </div>
          <div class="deal-meta-row">
            <span>${escapeHtml(item.product)}</span>
            <span>${escapeHtml(item.source)}</span>
          </div>
          <a class="btn btn-primary btn-sm" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
            Shop ${escapeHtml(item.store)} &#8599;
          </a>
        </article>
      `;
    })
    .join('');
}

function renderControlsState() {
  els.searchInput.value = state.search;
  els.storeSelect.value = state.store;
  els.verdictSelect.value = state.verdict;
  els.sortSelect.value = state.sort;
  els.minDiscount.value = String(state.minDiscount);
  els.minDiscountVal.textContent = `${state.minDiscount}%`;
  els.watchlistCount.textContent = String(state.savedIds.size);
  els.watchlistToggle.setAttribute('aria-pressed', state.savedOnly ? 'true' : 'false');

  for (const btn of els.categoryPills.querySelectorAll('.cat-pill')) {
    btn.classList.toggle('is-active', btn.dataset.category === state.category);
  }
}

function renderDeals() {
  const deals = getFilteredDeals();
  els.resultsSummary.textContent = `Showing ${deals.length} of ${DEALS.length} verified Black Friday 2026 listings`;

  const chips = [];
  if (state.category !== 'all') chips.push(`Category: ${state.category}`);
  if (state.store !== 'All Stores') chips.push(`Store: ${state.store}`);
  if (state.verdict !== 'all') {
    const label = Object.values(VERDICT_META).find((v) => v.id === state.verdict)?.label ?? state.verdict;
    chips.push(`Verdict: ${label}`);
  }
  if (state.minDiscount > 0) chips.push(`Min: ${state.minDiscount}% off`);
  if (state.savedOnly) chips.push('Watchlist Only');
  if (state.search.trim() !== '') chips.push(`Query: "${state.search.trim()}"`);

  els.activeFilters.innerHTML = chips
    .map((c) => `<span class="filter-chip">${escapeHtml(c)}</span>`)
    .join('');

  if (deals.length === 0) {
    els.dealsGrid.innerHTML = `
      <div class="empty-state">
        <h3>No matching Black Friday deals</h3>
        <p>Try lowering the minimum discount slider or clearing one of your active store/verdict filters.</p>
        <button id="empty-reset" class="btn btn-primary" type="button">Reset All Filters</button>
      </div>
    `;
    document.getElementById('empty-reset')?.addEventListener('click', resetAllFilters);
    return;
  }

  const groupCounts = new Map();
  for (const d of DEALS) {
    groupCounts.set(d.compareGroup, (groupCounts.get(d.compareGroup) ?? 0) + 1);
  }

  els.dealsGrid.innerHTML = deals
    .map((deal) => {
      const meta = VERDICT_META[deal.verdict];
      const verdictText = deal.verdictNote
        ? `${deal.verdict} — ${deal.verdictNote}`
        : deal.verdict;
      const isSaved = state.savedIds.has(deal.id);
      const siblings = groupCounts.get(deal.compareGroup) ?? 1;

      return `
        <article class="deal-card ${isSaved ? 'is-saved' : ''}">
          <div class="deal-card-head">
            <span class="store-chip">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</span>
            <span class="verdict-badge ${meta.tone}">${escapeHtml(verdictText)}</span>
          </div>

          <div>
            <h3 class="deal-title">${escapeHtml(deal.product)}</h3>
            <p class="deal-spec">${escapeHtml(deal.shortSpec)}</p>
          </div>

          <div class="price-block">
            <div class="price-main-row">
              <span class="sale-price">${formatMoney(deal.salePrice)}</span>
              <span class="usual-price">${formatMoney(deal.usualPrice)}</span>
              <span class="discount-pill">${deal.discountPct}% OFF</span>
            </div>
            <div class="price-sub-row">
              <span>Save <strong>${formatMoney(deal.savings)}</strong></span>
              <span>${escapeHtml(deal.usualBasis)}</span>
            </div>
          </div>

          <div class="verdict-note-box">${escapeHtml(deal.verdictDetail)}</div>

          <div class="deal-meta-row">
            <span>Source: ${escapeHtml(deal.source)}</span>
            <span>Score ${deal.dealScore}/100 · ${escapeHtml(deal.checkedAt)}</span>
          </div>

          <div class="deal-actions">
            <a
              class="btn btn-primary btn-store"
              href="${escapeHtml(deal.url)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              Go to ${escapeHtml(deal.store)} &#8599;
            </a>
            ${
              siblings > 1
                ? `<button type="button" class="btn btn-ghost btn-sm compare-trigger" data-compare="${escapeHtml(deal.compareGroup)}">Compare (${siblings})</button>`
                : ''
            }
            <button
              type="button"
              class="btn btn-secondary btn-sm save-btn"
              data-save-id="${escapeHtml(deal.id)}"
              aria-pressed="${isSaved ? 'true' : 'false'}"
              title="Toggle Watchlist"
            >
              ${isSaved ? '&#9733; Saved' : '&#9734; Save'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

function exportDealsCsv() {
  const activeRows = getFilteredDeals();
  if (activeRows.length === 0) {
    showToast('No matching deals to export.');
    return;
  }
  const headers = [
    'id',
    'product',
    'category',
    'store',
    'salePrice',
    'usualPrice',
    'discountPct',
    'savings',
    'verdict',
    'source',
    'checkedAt',
    'url',
  ];
  const csvEscape = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const lines = [
    headers.join(','),
    ...activeRows.map((d) => headers.map((h) => csvEscape(d[h])).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'priceproof-black-friday-2026.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast(`Exported ${activeRows.length} deal${activeRows.length === 1 ? '' : 's'} to CSV.`);
}

function resetAllFilters() {
  state.search = '';
  state.category = 'all';
  state.store = 'All Stores';
  state.verdict = 'all';
  state.minDiscount = 0;
  state.sort = 'score';
  state.savedOnly = false;
  renderAll();
}

function renderAll() {
  syncQueryParams();
  renderControlsState();
  renderComparePanel();
  renderDeals();
}

function bindEvents() {
  els.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderAll();
  });

  els.storeSelect.addEventListener('change', (e) => {
    state.store = e.target.value;
    renderAll();
  });

  els.verdictSelect.addEventListener('change', (e) => {
    state.verdict = e.target.value;
    renderAll();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderAll();
  });

  els.minDiscount.addEventListener('input', (e) => {
    state.minDiscount = Number.parseInt(e.target.value, 10) || 0;
    renderAll();
  });

  els.categoryPills.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;
    renderAll();
  });

  els.watchlistToggle.addEventListener('click', () => {
    state.savedOnly = !state.savedOnly;
    renderAll();
  });

  els.resetFilters.addEventListener('click', resetAllFilters);

  els.compareSelect.addEventListener('change', (e) => {
    state.compare = e.target.value;
    state.compareOpen = true;
    renderAll();
  });

  els.compareClose.addEventListener('click', () => {
    state.compareOpen = false;
    renderAll();
  });

  els.compareOpenBtn?.addEventListener('click', () => {
    state.compareOpen = true;
    renderAll();
  });

  for (const presetBtn of document.querySelectorAll('[data-preset]')) {
    presetBtn.addEventListener('click', () => {
      const preset = presetBtn.dataset.preset;
      resetAllFilters();
      if (preset === 'lows') {
        state.verdict = 'low';
      } else if (preset === 'deep') {
        state.minDiscount = 40;
        state.sort = 'pct';
      } else if (preset === 'xm5') {
        state.compare = 'xm5';
        state.compareOpen = true;
        state.search = 'WH-1000XM5';
      }
      renderAll();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== els.searchInput) {
      e.preventDefault();
      els.searchInput.focus();
    }
  });

  els.exportCsv.addEventListener('click', exportDealsCsv);

  els.dealsGrid.addEventListener('click', (e) => {
    const saveBtn = e.target.closest('[data-save-id]');
    if (saveBtn) {
      const id = saveBtn.dataset.saveId;
      if (state.savedIds.has(id)) {
        state.savedIds.delete(id);
        showToast('Removed from local Watchlist.');
      } else {
        state.savedIds.add(id);
        showToast('Saved to local Watchlist.');
      }
      persistSavedIds();
      renderAll();
      return;
    }

    const compareBtn = e.target.closest('[data-compare]');
    if (compareBtn) {
      state.compare = compareBtn.dataset.compare;
      state.compareOpen = true;
      renderAll();
      els.compareSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
}

initControls();
readQueryParams();
renderKpis();
bindEvents();
renderAll();
