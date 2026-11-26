/**
 * Shared site chrome: original SOLE THEORY wordmark, 5-page navigation,
 * accessible mobile menu, footer, and persistent shopping bag drawer.
 */

import { BRAND, formatINR } from '../data/products.js';
import {
  subscribeBag,
  updateBagQuantity,
  removeFromBag,
  placeDemoOrder,
} from '../state/bag.js';

export const NAV_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About Us' },
  { path: '/products', label: 'Products' },
  { path: '/catalogue', label: 'Pricing / Catalogue' },
  { path: '/contact', label: 'Contact Us' },
];

export function renderWordmarkSVG() {
  return `
    <svg class="brand-wordmark-svg" viewBox="0 0 218 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="1" y="5" width="30" height="26" rx="7" fill="#1E1E24"/>
      <path d="M7 22.5C11.5 22.5 14 19 17.5 15.5C20 13 22.5 12 25 12" stroke="#FAF7F2" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="7" y="25" width="18" height="2.6" rx="1.3" fill="#E85D2A"/>
      <text x="41" y="24" fill="#1E1E24" font-family="Space Grotesk, Segoe UI, sans-serif" font-size="18.5" font-weight="700" letter-spacing="0.06em">SOLE THEORY</text>
    </svg>
  `;
}

export function createShell(rootElement, onNavigate) {
  let currentPath = '/';
  let currentSummary = { items: [], totalCount: 0, subtotal: 0 };
  let activeReceipt = null;
  let lastFocusedBeforeDrawer = null;

  rootElement.innerHTML = `
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand-link" href="/" data-nav-link aria-label="SOLE THEORY home">
          ${renderWordmarkSVG()}
        </a>

        <nav class="desktop-nav" aria-label="Primary navigation">
          ${NAV_LINKS.map(
            (link) =>
              `<a class="nav-link" href="${link.path}" data-nav-link>${link.label}</a>`
          ).join('')}
        </nav>

        <div class="header-actions">
          <button
            type="button"
            class="bag-trigger"
            id="bag-open-btn"
            aria-haspopup="dialog"
            aria-controls="bag-drawer"
            aria-expanded="false"
          >
            <span>Bag</span>
            <span class="bag-count" id="header-bag-count">0</span>
          </button>

          <button
            type="button"
            class="menu-toggle"
            id="mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-controls="mobile-nav"
            aria-expanded="false"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 5.5H17M3 10H17M3 14.5H17" stroke="#1E1E24" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" hidden>
        <ul class="mobile-nav-list">
          ${NAV_LINKS.map(
            (link) =>
              `<li><a class="nav-link" href="${link.path}" data-nav-link>${link.label}</a></li>`
          ).join('')}
        </ul>
      </nav>
    </header>

    <main id="main-content" class="site-main" tabindex="-1"></main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <div>
          <strong>${BRAND.name}</strong> · ${BRAND.tagline}
          <div style="font-size:0.84rem; margin-top:4px;">${BRAND.demoModeLabel}</div>
        </div>
        <div class="footer-links">
          ${NAV_LINKS.map(
            (link) => `<a href="${link.path}" data-nav-link>${link.label}</a>`
          ).join('')}
        </div>
      </div>
    </footer>

    <div class="drawer-backdrop" id="bag-backdrop" hidden></div>
    <aside
      class="bag-drawer"
      id="bag-drawer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      hidden
    >
      <div class="bag-header">
        <h2 id="bag-drawer-title">Your Bag</h2>
        <button type="button" class="icon-close-btn" id="bag-close-btn" aria-label="Close bag">
          ✕
        </button>
      </div>
      <div class="bag-body" id="bag-body"></div>
      <div class="bag-footer" id="bag-footer"></div>
    </aside>
  `;

  const mainEl = rootElement.querySelector('#main-content');
  const mobileToggleBtn = rootElement.querySelector('#mobile-menu-toggle');
  const mobileNav = rootElement.querySelector('#mobile-nav');
  const bagOpenBtn = rootElement.querySelector('#bag-open-btn');
  const bagCloseBtn = rootElement.querySelector('#bag-close-btn');
  const bagBackdrop = rootElement.querySelector('#bag-backdrop');
  const bagDrawer = rootElement.querySelector('#bag-drawer');
  const bagBody = rootElement.querySelector('#bag-body');
  const bagFooter = rootElement.querySelector('#bag-footer');
  const headerBagCount = rootElement.querySelector('#header-bag-count');

  function setMobileMenu(open) {
    mobileNav.hidden = !open;
    mobileToggleBtn.setAttribute('aria-expanded', String(open));
  }

  function openBagDrawer() {
    lastFocusedBeforeDrawer = document.activeElement;
    bagBackdrop.hidden = false;
    bagDrawer.hidden = false;
    bagOpenBtn.setAttribute('aria-expanded', 'true');
    setMobileMenu(false);
    renderBagContents();
    bagCloseBtn.focus();
  }

  function closeBagDrawer() {
    if (bagDrawer.hidden) return;
    bagBackdrop.hidden = true;
    bagDrawer.hidden = true;
    bagOpenBtn.setAttribute('aria-expanded', 'false');
    if (lastFocusedBeforeDrawer && typeof lastFocusedBeforeDrawer.focus === 'function') {
      lastFocusedBeforeDrawer.focus();
    }
  }

  function renderBagContents() {
    headerBagCount.textContent = String(currentSummary.totalCount);
    bagOpenBtn.setAttribute(
      'aria-label',
      `Open shopping bag, ${currentSummary.totalCount} ${
        currentSummary.totalCount === 1 ? 'item' : 'items'
      }`
    );

    if (activeReceipt && currentSummary.items.length === 0) {
      bagBody.innerHTML = `
        <div class="order-summary-card" role="status" aria-live="polite">
          <div>
            <p class="eyebrow" style="margin-bottom:4px;">Demo Order Summary</p>
            <h3 style="margin:0; font-family:var(--font-display);">Order ${activeReceipt.orderId}</h3>
            <p style="margin:4px 0 0; font-size:0.86rem; color:var(--ink-muted);">
              Placed on ${activeReceipt.createdAt} · Classroom demo only (no payment or delivery address collected).
            </p>
          </div>
          <ul class="order-summary-list">
            ${activeReceipt.items
              .map(
                (item) => `
                <li class="order-summary-line">
                  <span>
                    <strong>${item.name}</strong> (${item.colour}, UK ${item.size}) × ${item.quantity}
                  </span>
                  <strong>${formatINR(item.lineTotal)}</strong>
                </li>`
              )
              .join('')}
          </ul>
          <div class="subtotal-row">
            <span>Demo Total (${activeReceipt.totalCount} ${activeReceipt.totalCount === 1 ? 'pair' : 'pairs'})</span>
            <span>${formatINR(activeReceipt.subtotal)}</span>
          </div>
          <button type="button" class="btn btn-charcoal" id="demo-order-done-btn">
            Done &amp; continue browsing
          </button>
        </div>
      `;
      bagFooter.innerHTML = '';

      const doneBtn = bagBody.querySelector('#demo-order-done-btn');
      doneBtn?.addEventListener('click', () => {
        activeReceipt = null;
        closeBagDrawer();
      });
      return;
    }

    if (currentSummary.items.length === 0) {
      bagBody.innerHTML = `
        <div class="empty-state" style="margin-top:8px;">
          <h3 style="margin:0 0 8px; font-family:var(--font-display);">Your bag is empty</h3>
          <p>Explore our three campus silhouettes and pick your UK size (6–10) to begin.</p>
          <button type="button" class="btn btn-primary" id="bag-browse-catalogue">
            Browse catalogue
          </button>
        </div>
      `;
      bagFooter.innerHTML = '';
      bagBody.querySelector('#bag-browse-catalogue')?.addEventListener('click', () => {
        closeBagDrawer();
        onNavigate('/catalogue');
      });
      return;
    }

    bagBody.innerHTML = currentSummary.items
      .map(
        (item) => `
        <article class="bag-item">
          <img class="bag-item-img" src="${item.product.image}" alt="${item.product.imageAlt}" />
          <div>
            <div class="bag-item-top">
              <div>
                <strong style="font-family:var(--font-display);">${item.product.name}</strong>
                <div style="font-size:0.86rem; color:var(--ink-muted);">
                  ${item.product.colour} · UK ${item.size} · ${formatINR(item.product.price)} each
                </div>
              </div>
              <strong>${formatINR(item.lineTotal)}</strong>
            </div>
            <div class="bag-item-actions">
              <div class="qty-control" aria-label="Quantity for ${item.product.name} UK ${item.size}">
                <button
                  type="button"
                  class="qty-btn"
                  data-bag-dec="${item.productId}"
                  data-size="${item.size}"
                  aria-label="Decrease quantity of ${item.product.name} UK ${item.size}"
                >−</button>
                <span class="qty-value">${item.quantity}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-bag-inc="${item.productId}"
                  data-size="${item.size}"
                  aria-label="Increase quantity of ${item.product.name} UK ${item.size}"
                >+</button>
              </div>
              <button
                type="button"
                class="link-remove"
                data-bag-remove="${item.productId}"
                data-size="${item.size}"
                aria-label="Remove ${item.product.name} UK ${item.size} from bag"
              >Remove</button>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    bagFooter.innerHTML = `
      <div class="subtotal-row">
        <span>Subtotal (${currentSummary.totalCount} ${currentSummary.totalCount === 1 ? 'pair' : 'pairs'})</span>
        <span id="bag-subtotal-value">${formatINR(currentSummary.subtotal)}</span>
      </div>
      <p style="margin:0; font-size:0.84rem; color:var(--ink-muted);">
        Demo checkout collects no payment details or delivery address.
      </p>
      <button type="button" class="btn btn-primary" id="place-demo-order-btn">
        Place demo order
      </button>
    `;

    bagBody.querySelectorAll('[data-bag-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-bag-dec');
        const size = Number(btn.getAttribute('data-size'));
        const target = currentSummary.items.find((i) => i.productId === id && i.size === size);
        if (target) {
          updateBagQuantity(id, size, target.quantity - 1);
        }
      });
    });

    bagBody.querySelectorAll('[data-bag-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-bag-inc');
        const size = Number(btn.getAttribute('data-size'));
        const target = currentSummary.items.find((i) => i.productId === id && i.size === size);
        if (target) {
          updateBagQuantity(id, size, target.quantity + 1);
        }
      });
    });

    bagBody.querySelectorAll('[data-bag-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-bag-remove');
        const size = Number(btn.getAttribute('data-size'));
        removeFromBag(id, size);
      });
    });

    bagFooter.querySelector('#place-demo-order-btn')?.addEventListener('click', () => {
      const receipt = placeDemoOrder();
      if (receipt) {
        activeReceipt = receipt;
        renderBagContents();
      }
    });
  }

  subscribeBag((summary) => {
    currentSummary = summary;
    if (summary.items.length > 0) {
      activeReceipt = null;
    }
    renderBagContents();
  });

  mobileToggleBtn.addEventListener('click', () => {
    const isExpanded = mobileToggleBtn.getAttribute('aria-expanded') === 'true';
    setMobileMenu(!isExpanded);
  });

  bagOpenBtn.addEventListener('click', openBagDrawer);
  bagCloseBtn.addEventListener('click', closeBagDrawer);
  bagBackdrop.addEventListener('click', closeBagDrawer);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!bagDrawer.hidden) {
        closeBagDrawer();
      } else if (!mobileNav.hidden) {
        setMobileMenu(false);
        mobileToggleBtn.focus();
      }
    }
  });

  rootElement.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[data-nav-link]');
    if (!anchor) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setMobileMenu(false);
    const href = anchor.getAttribute('href') || '/';
    onNavigate(href);
  });

  return {
    mainEl,
    openBagDrawer,
    setActiveRoute(normalizedPath) {
      currentPath = normalizedPath;
      rootElement.querySelectorAll('a[data-nav-link]').forEach((link) => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    },
  };
}
