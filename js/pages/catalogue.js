/**
 * Pricing / Catalogue page: compact price comparison with budget filter presets
 * and custom max-budget input. Each matching pair opens its product card on /products.
 */

import { PRODUCTS, formatINR } from '../data/products.js';

const BUDGET_PRESETS = [
  { label: 'All pairs', value: null },
  { label: '₹1,500 or less', value: 1500 },
  { label: '₹2,000 or less', value: 2000 },
  { label: '₹2,500 or less', value: 2500 },
];

export function renderCataloguePage(container, { navigate }) {
  let maxBudget = null;

  container.innerHTML = `
    <section class="container">
      <p class="eyebrow">Pricing / Catalogue</p>
      <h1 class="page-title">Compare every pair by student budget.</h1>
      <p class="lead-copy">
        Filter our three core silhouettes by maximum rupee budget, compare colour and daily use
        side by side, and jump straight to the matching sneaker to pick your UK size.
      </p>

      <div class="filter-panel" aria-label="Budget filter">
        <div>
          <span style="font-weight:700; font-size:0.9rem;">Quick budget filter</span>
          <div class="chip-row" role="group" aria-label="Preset budget filters">
            ${BUDGET_PRESETS.map(
              (preset) => `
                <button
                  type="button"
                  class="filter-chip"
                  data-budget-preset="${preset.value === null ? 'all' : preset.value}"
                  aria-pressed="${preset.value === null ? 'true' : 'false'}"
                >
                  ${preset.label}
                </button>
              `
            ).join('')}
          </div>
        </div>

        <div class="budget-input-group">
          <label class="field-label" for="custom-budget-input">Custom max budget (₹)</label>
          <div class="budget-input-wrap">
            <input
              id="custom-budget-input"
              class="text-input"
              type="number"
              min="0"
              step="100"
              placeholder="e.g. 2000"
              style="width:140px;"
            />
            <button type="button" class="btn btn-secondary btn-sm" id="catalogue-reset-top">
              Reset
            </button>
          </div>
        </div>
      </div>

      <div
        id="catalogue-status"
        style="margin-top:16px; font-size:0.94rem; font-weight:600; color:var(--ink-muted);"
        role="status"
        aria-live="polite"
      ></div>

      <div id="catalogue-results-region"></div>
    </section>
  `;

  const presetButtons = container.querySelectorAll('[data-budget-preset]');
  const customInput = container.querySelector('#custom-budget-input');
  const resetTopBtn = container.querySelector('#catalogue-reset-top');
  const statusEl = container.querySelector('#catalogue-status');
  const resultsRegion = container.querySelector('#catalogue-results-region');

  function syncControls() {
    presetButtons.forEach((btn) => {
      const raw = btn.getAttribute('data-budget-preset');
      const isMatch =
        (raw === 'all' && maxBudget === null) ||
        (raw !== 'all' && Number(raw) === maxBudget);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    if (maxBudget === null) {
      customInput.value = '';
    } else if (Number(customInput.value) !== maxBudget) {
      customInput.value = String(maxBudget);
    }
  }

  function resetFilter() {
    maxBudget = null;
    syncControls();
    renderResults();
  }

  function renderResults() {
    const sorted = [...PRODUCTS].sort((a, b) => a.price - b.price);
    const filtered =
      maxBudget === null ? sorted : sorted.filter((p) => p.price <= maxBudget);

    if (maxBudget === null) {
      statusEl.textContent = `Showing all ${filtered.length} pairs (₹1,499 – ₹2,299).`;
    } else {
      statusEl.textContent = `Showing ${filtered.length} ${
        filtered.length === 1 ? 'pair' : 'pairs'
      } at ${formatINR(maxBudget)} or less.`;
    }

    if (filtered.length === 0) {
      resultsRegion.innerHTML = `
        <div class="empty-state">
          <h2>No sneakers found at ${formatINR(maxBudget)} or less</h2>
          <p>
            Our current student range starts at ₹1,499 (Campus Low). Reset the budget filter to
            view all three pairs.
          </p>
          <button type="button" class="btn btn-primary" id="catalogue-empty-reset">
            Reset filter
          </button>
        </div>
      `;
      resultsRegion
        .querySelector('#catalogue-empty-reset')
        ?.addEventListener('click', resetFilter);
      return;
    }

    resultsRegion.innerHTML = `
      <div class="catalogue-results">
        ${filtered
          .map(
            (product) => `
            <article class="comparison-row" data-catalogue-item="${product.id}">
              <img
                class="comparison-thumb"
                src="${product.image}"
                alt="${product.imageAlt}"
              />
              <div>
                <h2 style="margin:0; font-family:var(--font-display); font-size:1.15rem;">
                  ${product.name}
                </h2>
                <p style="margin:4px 0 0; font-size:0.92rem; color:var(--ink-muted);">
                  ${product.intendedUse}
                </p>
              </div>
              <div>
                <div style="font-size:0.82rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--ink-muted); font-weight:700;">
                  Colour &amp; Sizing
                </div>
                <div style="font-weight:600; font-size:0.94rem;">
                  ${product.colour} · UK 6–10
                </div>
              </div>
              <div>
                <div style="font-size:0.82rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--ink-muted); font-weight:700;">
                  Direct Price
                </div>
                <div class="price-tag price-tag-accent">${formatINR(product.price)}</div>
              </div>
              <div>
                <button
                  type="button"
                  class="btn btn-charcoal"
                  data-open-product="${product.id}"
                >
                  Open ${product.name}
                </button>
              </div>
            </article>
          `
          )
          .join('')}
      </div>
    `;

    resultsRegion.querySelectorAll('[data-open-product]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-product');
        navigate(`/products?shoe=${id}`);
      });
    });
  }

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const raw = btn.getAttribute('data-budget-preset');
      maxBudget = raw === 'all' ? null : Number(raw);
      syncControls();
      renderResults();
    });
  });

  customInput.addEventListener('input', () => {
    const raw = customInput.value.trim();
    if (raw === '') {
      maxBudget = null;
    } else {
      const parsed = Number(raw);
      maxBudget = Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
    }
    presetButtons.forEach((btn) => {
      const presetRaw = btn.getAttribute('data-budget-preset');
      const isMatch =
        (presetRaw === 'all' && maxBudget === null) ||
        (presetRaw !== 'all' && Number(presetRaw) === maxBudget);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
    renderResults();
  });

  resetTopBtn.addEventListener('click', resetFilter);

  syncControls();
  renderResults();
}
