/**
 * Client-side router & app entry point for SOLE THEORY.
 * Works identically on direct page loads and in-app navigation across the 5 linked pages.
 */

import { BRAND } from './data/products.js';
import { createShell } from './components/layout.js';
import { renderHomePage } from './pages/home.js';
import { renderAboutPage } from './pages/about.js';
import { renderProductsPage } from './pages/products.js';
import { renderCataloguePage } from './pages/catalogue.js';
import { renderContactPage } from './pages/contact.js';

const ROUTES = {
  '/': {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    render: renderHomePage,
  },
  '/about': {
    title: `About Us — ${BRAND.name}`,
    render: renderAboutPage,
  },
  '/products': {
    title: `Products — ${BRAND.name}`,
    render: renderProductsPage,
  },
  '/catalogue': {
    title: `Pricing / Catalogue — ${BRAND.name}`,
    render: renderCataloguePage,
  },
  '/contact': {
    title: `Contact Us — ${BRAND.name}`,
    render: renderContactPage,
  },
};

function normalizePath(pathname) {
  const withoutIndex = pathname.replace(/\/index\.html$/i, '');
  const trimmed = withoutIndex.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

const appRoot = document.getElementById('app');

if (appRoot) {
  const shell = createShell(appRoot, (targetHref) => navigate(targetHref));

  function renderCurrentLocation(scrollTop = true) {
    const url = new URL(window.location.href);
    const normalizedPath = normalizePath(url.pathname);
    const route = ROUTES[normalizedPath] || ROUTES['/'];

    document.title = route.title;
    shell.setActiveRoute(ROUTES[normalizedPath] ? normalizedPath : '/');

    route.render(shell.mainEl, {
      navigate,
      searchParams: url.searchParams,
      openBagDrawer: shell.openBagDrawer,
    });

    if (scrollTop && !url.searchParams.get('shoe')) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function navigate(targetHref) {
    const nextUrl = new URL(targetHref, window.location.origin);
    window.history.pushState({}, '', `${nextUrl.pathname}${nextUrl.search}`);
    renderCurrentLocation(true);
    shell.mainEl.focus({ preventScroll: true });
  }

  window.addEventListener('popstate', () => renderCurrentLocation(false));
  renderCurrentLocation(false);
}
