/**
 * Products page: displays all sneakers from the shared data source with image,
 * colour, intended use, UK 6-10 size selector (required before adding), quantity
 * selector, and "Add to bag" action.
 */

import { PRODUCTS, UK_SIZES, formatINR } from '../data/products.js';
import { addToBag } from '../state/bag.js';

export function renderProductsPage(container, { searchParams, openBagDrawer }) {
  const highlightedShoeId = searchParams.get('shoe') || '';
  const cardState = new Map(
    PRODUCTS.map((p) => [p.id, { selectedSize: null, quantity: 1 }])
  );

  container.innerHTML = `
    <section class="container">
      <p class="eyebrow">Products</p>
      <h1 class="page-title">Three everyday pairs. Pick your UK size.</h1>
      <p class="lead-copy">
        Every pair is stocked in UK sizes 6 to 10. Choose a UK size on any sneaker card
        before adding it to your bag.
      </p>

      <div class="products-grid" id="products-grid">
        ${PRODUCTS.map((product) => {
          const isHighlighted = product.id === highlightedShoeId;
          return `
            <article
              class="product-card ${isHighlighted ? 'is-highlighted' : ''}"
              id="product-${product.id}"
              data-product-id="${product.id}"
            >
              <div class="product-media">
                <img src="${product.image}" alt="${product.imageAlt}" />
              </div>

              <div class="product-header">
                <div>
                  <h2 class="product-title">${product.name}</h2>
                  <p class="product-use">${product.intendedUse}</p>
                </div>
                <span class="price-tag price-tag-accent">${formatINR(product.price)}</span>
              </div>

              <div class="colour-row">
                <span class="swatch-group" aria-hidden="true">
                  ${product.colourSwatches
                    .map(
                      (hex) =>
                        `<span class="swatch-dot" style="background-color:${hex};"></span>`
                    )
                    .join('')}
                </span>
                <span>Colour: <strong>${product.colour}</strong></span>
              </div>

              <p class="product-summary">${product.summary}</p>

              <ul style="margin:0 0 14px; padding-left:18px; color:var(--ink-muted); font-size:0.88rem;">
                ${product.details.map((line) => `<li>${line}</li>`).join('')}
              </ul>

              <div class="size-section">
                <div class="size-label-row">
                  <span id="size-label-${product.id}">Select UK Size</span>
                  <span data-selected-size-label="${product.id}" style="color:var(--ink-muted); font-weight:600;">
                    Required
                  </span>
                </div>

                <div class="size-grid" role="group" aria-labelledby="size-label-${product.id}">
                  ${UK_SIZES.map(
                    (size) => `
                      <button
                        type="button"
                        class="size-btn"
                        data-size-btn="${product.id}"
                        data-size="${size}"
                        aria-pressed="false"
                      >
                        UK ${size}
                      </button>
                    `
                  ).join('')}
                </div>

                <div class="purchase-row">
                  <div class="qty-control" aria-label="Quantity for ${product.name}">
                    <button
                      type="button"
                      class="qty-btn"
                      data-qty-dec="${product.id}"
                      aria-label="Decrease ${product.name} quantity"
                    >−</button>
                    <span class="qty-value" data-qty-value="${product.id}">1</span>
                    <button
                      type="button"
                      class="qty-btn"
                      data-qty-inc="${product.id}"
                      aria-label="Increase ${product.name} quantity"
                    >+</button>
                  </div>

                  <button
                    type="button"
                    class="btn btn-primary"
                    data-add-to-bag="${product.id}"
                  >
                    Add to bag
                  </button>
                </div>

                <div
                  class="inline-feedback"
                  data-feedback="${product.id}"
                  role="status"
                  aria-live="polite"
                ></div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </section>
  `;

  PRODUCTS.forEach((product) => {
    const card = container.querySelector(`#product-${product.id}`);
    const state = cardState.get(product.id);
    const sizeLabel = card.querySelector(`[data-selected-size-label="${product.id}"]`);
    const qtyDisplay = card.querySelector(`[data-qty-value="${product.id}"]`);
    const feedbackEl = card.querySelector(`[data-feedback="${product.id}"]`);
    const sizeButtons = card.querySelectorAll(`[data-size-btn="${product.id}"]`);

    sizeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosenSize = Number(btn.getAttribute('data-size'));
        state.selectedSize = chosenSize;

        sizeButtons.forEach((other) => {
          const isMatch = Number(other.getAttribute('data-size')) === chosenSize;
          other.setAttribute('aria-pressed', String(isMatch));
        });

        sizeLabel.textContent = `Selected: UK ${chosenSize}`;
        sizeLabel.style.color = 'var(--ink-charcoal)';
        feedbackEl.className = 'inline-feedback';
        feedbackEl.textContent = '';
      });
    });

    card.querySelector(`[data-qty-dec="${product.id}"]`)?.addEventListener('click', () => {
      state.quantity = Math.max(1, state.quantity - 1);
      qtyDisplay.textContent = String(state.quantity);
    });

    card.querySelector(`[data-qty-inc="${product.id}"]`)?.addEventListener('click', () => {
      state.quantity = Math.min(10, state.quantity + 1);
      qtyDisplay.textContent = String(state.quantity);
    });

    card.querySelector(`[data-add-to-bag="${product.id}"]`)?.addEventListener('click', () => {
      if (!state.selectedSize) {
        feedbackEl.className = 'inline-feedback is-error';
        feedbackEl.textContent = `Please select a UK size (6–10) for ${product.name} first.`;
        sizeButtons[0]?.focus();
        return;
      }

      const summary = addToBag(product.id, state.selectedSize, state.quantity);
      feedbackEl.className = 'inline-feedback is-success';
      feedbackEl.innerHTML = `
        Added ${state.quantity} × ${product.name} (UK ${state.selectedSize}).
        Bag total: ${formatINR(summary.subtotal)}
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          data-open-bag-inline
          style="margin-left:8px;"
        >Open bag</button>
      `;

      feedbackEl.querySelector('[data-open-bag-inline]')?.addEventListener('click', () => {
        openBagDrawer();
      });
    });
  });

  if (highlightedShoeId) {
    const targetCard = container.querySelector(`#product-${highlightedShoeId}`);
    if (targetCard) {
      window.requestAnimationFrame(() => {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }
}
