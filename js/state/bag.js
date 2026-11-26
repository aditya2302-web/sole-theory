/**
 * Persistent shopping bag store backed by localStorage.
 * Supports adding items by productId + UK size, updating quantities,
 * removing items, clearing, and generating an on-screen demo order summary.
 */

import { getProductById, UK_SIZES } from '../data/products.js';

const STORAGE_KEY = 'sole_theory_bag_v1';
const listeners = new Set();

function readFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry) =>
          entry &&
          typeof entry.productId === 'string' &&
          getProductById(entry.productId) &&
          UK_SIZES.includes(Number(entry.size)) &&
          Number.isInteger(Number(entry.quantity)) &&
          Number(entry.quantity) > 0
      )
      .map((entry) => ({
        productId: entry.productId,
        size: Number(entry.size),
        quantity: Math.min(20, Number(entry.quantity)),
      }));
  } catch {
    return [];
  }
}

function writeToStorage(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in restricted browser contexts.
  }
}

let bagItems = readFromStorage();

function notify() {
  writeToStorage(bagItems);
  const snapshot = getBagSummary();
  listeners.forEach((listener) => listener(snapshot));
}

export function subscribeBag(listener) {
  listeners.add(listener);
  listener(getBagSummary());
  return () => listeners.delete(listener);
}

export function getBagSummary() {
  const detailedItems = bagItems
    .map((entry) => {
      const product = getProductById(entry.productId);
      if (!product) return null;
      const lineTotal = product.price * entry.quantity;
      return {
        ...entry,
        product,
        lineTotal,
      };
    })
    .filter(Boolean);

  const totalCount = detailedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);

  return {
    items: detailedItems,
    totalCount,
    subtotal,
  };
}

export function addToBag(productId, size, quantity = 1) {
  const product = getProductById(productId);
  const numericSize = Number(size);
  const numericQty = Math.max(1, Math.min(20, Number(quantity) || 1));

  if (!product) {
    throw new Error('Selected sneaker was not found.');
  }
  if (!UK_SIZES.includes(numericSize)) {
    throw new Error('Please choose a UK size between 6 and 10.');
  }

  const existingIndex = bagItems.findIndex(
    (item) => item.productId === productId && item.size === numericSize
  );

  if (existingIndex >= 0) {
    bagItems = bagItems.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: Math.min(20, item.quantity + numericQty) }
        : item
    );
  } else {
    bagItems = [...bagItems, { productId, size: numericSize, quantity: numericQty }];
  }

  notify();
  return getBagSummary();
}

export function updateBagQuantity(productId, size, nextQuantity) {
  const numericSize = Number(size);
  const qty = Number(nextQuantity);

  if (!Number.isFinite(qty) || qty <= 0) {
    return removeFromBag(productId, numericSize);
  }

  bagItems = bagItems.map((item) =>
    item.productId === productId && item.size === numericSize
      ? { ...item, quantity: Math.min(20, Math.round(qty)) }
      : item
  );
  notify();
  return getBagSummary();
}

export function removeFromBag(productId, size) {
  const numericSize = Number(size);
  bagItems = bagItems.filter(
    (item) => !(item.productId === productId && item.size === numericSize)
  );
  notify();
  return getBagSummary();
}

export function clearBag() {
  bagItems = [];
  notify();
}

/**
 * Create a classroom-demo order snapshot from the current bag without
 * collecting any payment details or delivery address.
 */
export function placeDemoOrder() {
  const summary = getBagSummary();
  if (summary.items.length === 0) {
    return null;
  }

  const now = new Date();
  const orderId = `ST-DEMO-${String(now.getTime()).slice(-6)}`;
  const receipt = {
    orderId,
    createdAt: now.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
    items: summary.items.map((item) => ({
      name: item.product.name,
      colour: item.product.colour,
      size: item.size,
      unitPrice: item.product.price,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })),
    totalCount: summary.totalCount,
    subtotal: summary.subtotal,
  };

  clearBag();
  return receipt;
}
