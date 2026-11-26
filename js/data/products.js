/**
 * Shared single source of truth for SOLE THEORY sneaker data and pricing helpers.
 * All storefront pages, filters, product cards, and bag calculations read from here.
 */

export const BRAND = {
  name: 'SOLE THEORY',
  tagline: 'Everyday pairs for campus life',
  currencySymbol: '₹',
  demoModeLabel: 'Student Business Prototype · Demo Mode',
};

export const UK_SIZES = [6, 7, 8, 9, 10];

export const PRODUCTS = [
  {
    id: 'campus-low',
    name: 'Campus Low',
    colour: 'White',
    colourSwatches: ['#F8F7F4'],
    price: 1499,
    intendedUse: 'An everyday low-top',
    summary:
      'Clean low-profile daily pair built for back-to-back lectures, hostel walks, and easy styling with any outfit.',
    details: [
      'Smooth matte white upper with tonal stitching',
      'Cushioned everyday footbed for long campus walks',
      'Grippy cupsole suited for concrete walkways and transit',
    ],
    image: '/assets/images/campus-low.jpg',
    imageAlt: 'Campus Low sneaker in crisp white showing low-top silhouette and cupsole',
    featured: true,
  },
  {
    id: 'metro-canvas',
    name: 'Metro Canvas',
    colour: 'Navy',
    colourSwatches: ['#1F2D4A', '#F5F2EB'],
    price: 1799,
    intendedUse: 'A casual canvas pair',
    summary:
      'Breathable navy canvas upper with contrast off-white laces and vulcanized sole for daily metro commutes and hangouts.',
    details: [
      'Breathable woven navy cotton canvas upper',
      'Contrast off-white stitching and vulcanized rubber sole',
      'Lightweight build designed for humid commutes',
    ],
    image: '/assets/images/metro-canvas.jpg',
    imageAlt: 'Metro Canvas sneaker in deep navy with off-white laces and vulcanized sole',
    featured: false,
  },
  {
    id: 'court-classic',
    name: 'Court Classic',
    colour: 'Cream and Green',
    colourSwatches: ['#EFE9DA', '#25523B'],
    price: 2299,
    intendedUse: 'A court-inspired style',
    summary:
      'Retro-leaning cream upper paired with forest green accents for club events, studio days, and weekend plans.',
    details: [
      'Warm cream upper with forest green heel tab and side stripe',
      'Supportive court-style rubber outsole',
      'Structured collar for a clean tailored finish',
    ],
    image: '/assets/images/court-classic.jpg',
    imageAlt: 'Court Classic sneaker in cream and forest green showing court-inspired profile',
    featured: false,
  },
];

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

/**
 * Format a numeric rupee amount using Indian numbering separators (e.g. ₹1,499, ₹3,598).
 */
export function formatINR(amount) {
  const safeValue = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${BRAND.currencySymbol}${inrFormatter.format(safeValue)}`;
}

export function getProductById(id) {
  return PRODUCTS.find((product) => product.id === id) || null;
}

export function getFeaturedProduct() {
  return PRODUCTS.find((product) => product.featured) || PRODUCTS[0];
}
