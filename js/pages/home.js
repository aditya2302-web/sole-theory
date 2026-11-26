/**
 * Home page: brand wordmark context, tagline, single featured sneaker with price,
 * and "Shop the collection" CTA opening the Pricing / Catalogue page.
 */

import { BRAND, formatINR, getFeaturedProduct } from '../data/products.js';

export function renderHomePage(container, { navigate }) {
  const featured = getFeaturedProduct();

  container.innerHTML = `
    <section class="container">
      <div class="hero-grid">
        <div>
          <p class="eyebrow">${BRAND.name}</p>
          <h1 class="page-title">${BRAND.tagline}</h1>
          <p class="lead-copy">
            Direct-to-student everyday sneakers designed around Indian college budgets—clear
            rupee pricing, UK 6–10 sizing, and zero guesswork between lectures, metro commutes,
            and weekend plans.
          </p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/catalogue" data-nav-link id="home-shop-collection">
              Shop the collection
            </a>
            <a class="btn btn-secondary" href="/about" data-nav-link>
              Read our story
            </a>
          </div>
        </div>

        <article class="hero-card" aria-label="Featured sneaker">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span class="featured-badge">Featured Pair</span>
            <span style="font-size:0.86rem; font-weight:600; color:var(--ink-muted);">
              ${featured.colour} · UK 6–10
            </span>
          </div>
          <div class="featured-image-wrap">
            <img src="${featured.image}" alt="${featured.imageAlt}" />
          </div>
          <div class="featured-meta">
            <div>
              <h2 class="featured-name">${featured.name}</h2>
              <p style="margin:4px 0 0; font-size:0.94rem; color:var(--ink-muted);">
                ${featured.intendedUse}
              </p>
            </div>
            <span class="price-tag price-tag-accent">${formatINR(featured.price)}</span>
          </div>
          <div style="margin-top:16px; display:flex; flex-wrap:wrap; gap:10px;">
            <button
              type="button"
              class="btn btn-charcoal"
              id="home-featured-inspect"
              style="flex:1 1 auto;"
            >
              Select size on Products
            </button>
          </div>
        </article>
      </div>

      <div class="value-strip" aria-label="How SOLE THEORY works">
        <article class="info-card">
          <h2>Honest rupee pricing</h2>
          <p>Three focused pairs priced from ₹1,499 to ₹2,299 with no inflated markups or flash-sale clutter.</p>
        </article>
        <article class="info-card">
          <h2>Compare by budget</h2>
          <p>Filter the catalogue by what you plan to spend and jump straight to the pair that fits.</p>
        </article>
        <article class="info-card">
          <h2>Built for UK 6–10</h2>
          <p>Every sneaker shows its exact colourway, intended campus use, and available UK sizes upfront.</p>
        </article>
      </div>
    </section>
  `;

  container.querySelector('#home-featured-inspect')?.addEventListener('click', () => {
    navigate(`/products?shoe=${featured.id}`);
  });
}
