/**
 * Contact Us page: supports Sizing, Product, or General enquiries with accessible
 * field validation and a transparent demo-mode download flow.
 */

import { PRODUCTS, formatINR } from '../data/products.js';

const ENQUIRY_TYPES = [
  { value: 'sizing', label: 'Sizing enquiry' },
  { value: 'product', label: 'Product enquiry' },
  { value: 'general', label: 'General enquiry' },
];

export function renderContactPage(container) {
  let lastSavedEnquiry = null;

  container.innerHTML = `
    <section class="container">
      <p class="eyebrow">Contact Us</p>
      <h1 class="page-title">Questions about sizing, pairs, or the prototype?</h1>
      <p class="lead-copy">
        Choose an enquiry type below. Because this storefront runs in classroom demo mode,
        submitted enquiries stay in your browser and can be downloaded directly—no external
        server or API key is required.
      </p>

      <div class="contact-layout">
        <div class="form-card">
          <form id="contact-form" class="form-grid" novalidate>
            <div class="field-group">
              <label class="field-label" for="contact-name">Your name</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                class="text-input"
                placeholder="e.g. Aarav Sharma"
                autocomplete="name"
                aria-describedby="error-contact-name"
              />
              <p class="field-error" id="error-contact-name" hidden></p>
            </div>

            <div class="field-group">
              <label class="field-label" for="contact-email">Email address</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                class="text-input"
                placeholder="e.g. aarav@college.edu.in"
                autocomplete="email"
                aria-describedby="error-contact-email"
              />
              <p class="field-error" id="error-contact-email" hidden></p>
            </div>

            <div class="field-group">
              <label class="field-label" for="contact-type">Enquiry type</label>
              <select
                id="contact-type"
                name="enquiryType"
                class="select-input"
                aria-describedby="error-contact-type"
              >
                <option value="">Select enquiry type</option>
                ${ENQUIRY_TYPES.map(
                  (t) => `<option value="${t.value}">${t.label}</option>`
                ).join('')}
              </select>
              <p class="field-error" id="error-contact-type" hidden></p>
            </div>

            <div class="field-group">
              <label class="field-label" for="contact-shoe">Sneaker (optional)</label>
              <select id="contact-shoe" name="sneaker" class="select-input">
                <option value="Not specified">Not specific to one pair</option>
                ${PRODUCTS.map(
                  (p) =>
                    `<option value="${p.name} (${formatINR(p.price)})">${p.name} — ${p.colour} (${formatINR(p.price)})</option>`
                ).join('')}
              </select>
            </div>

            <div class="field-group">
              <label class="field-label" for="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                class="textarea-input"
                placeholder="Ask about UK 6–10 fit, materials, or campus delivery questions..."
                aria-describedby="error-contact-message"
              ></textarea>
              <p class="field-error" id="error-contact-message" hidden></p>
            </div>

            <div>
              <button type="submit" class="btn btn-primary" id="contact-submit-btn">
                Prepare demo enquiry
              </button>
            </div>
          </form>

          <div id="contact-demo-result" aria-live="polite"></div>
        </div>

        <aside class="info-card">
          <h2>How demo enquiries work</h2>
          <p style="margin-bottom:12px;">
            In a live store, this form would send a support ticket. In this student prototype:
          </p>
          <ul style="margin:0; padding-left:18px; color:var(--ink-muted); font-size:0.94rem; display:grid; gap:8px;">
            <li>Every field is validated locally before submission.</li>
            <li>No message is transmitted over the network or stored on a remote server.</li>
            <li>You receive an instant summary and a download button to save your enquiry file.</li>
          </ul>
        </aside>
      </div>
    </section>
  `;

  const form = container.querySelector('#contact-form');
  const nameInput = container.querySelector('#contact-name');
  const emailInput = container.querySelector('#contact-email');
  const typeSelect = container.querySelector('#contact-type');
  const shoeSelect = container.querySelector('#contact-shoe');
  const messageInput = container.querySelector('#contact-message');
  const resultBox = container.querySelector('#contact-demo-result');

  function setFieldError(inputEl, errorId, message) {
    const errorEl = container.querySelector(`#${errorId}`);
    if (message) {
      inputEl.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      inputEl.removeAttribute('aria-invalid');
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function validateForm() {
    let firstInvalid = null;
    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const typeVal = typeSelect.value;
    const msgVal = messageInput.value.trim();

    if (nameVal.length < 2) {
      setFieldError(nameInput, 'error-contact-name', 'Please enter your name (at least 2 characters).');
      firstInvalid = firstInvalid || nameInput;
    } else {
      setFieldError(nameInput, 'error-contact-name', '');
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailVal)) {
      setFieldError(emailInput, 'error-contact-email', 'Please enter a valid email address.');
      firstInvalid = firstInvalid || emailInput;
    } else {
      setFieldError(emailInput, 'error-contact-email', '');
    }

    if (!typeVal) {
      setFieldError(typeSelect, 'error-contact-type', 'Please choose sizing, product, or general enquiry.');
      firstInvalid = firstInvalid || typeSelect;
    } else {
      setFieldError(typeSelect, 'error-contact-type', '');
    }

    if (msgVal.length < 10) {
      setFieldError(
        messageInput,
        'error-contact-message',
        'Please enter a message of at least 10 characters.'
      );
      firstInvalid = firstInvalid || messageInput;
    } else {
      setFieldError(messageInput, 'error-contact-message', '');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function downloadEnquiry(enquiry) {
    const jsonText = JSON.stringify(enquiry, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${enquiry.enquiryId.toLowerCase()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderResult(enquiry) {
    const typeLabel =
      ENQUIRY_TYPES.find((t) => t.value === enquiry.enquiryType)?.label ||
      enquiry.enquiryType;

    resultBox.innerHTML = `
      <div class="demo-notice-box" role="status">
        <h3>Demo mode: enquiry validated &amp; ready to download</h3>
        <p style="margin:0; font-size:0.93rem;">
          <strong>What happened:</strong> No email was sent and nothing was uploaded to a server.
          Your <strong>${typeLabel}</strong> was validated locally in the browser and packaged
          as a downloadable record (<code>${enquiry.enquiryId}.json</code>).
        </p>
        <pre class="demo-payload">${JSON.stringify(enquiry, null, 2)}</pre>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <button type="button" class="btn btn-charcoal" id="download-enquiry-btn">
            Download enquiry
          </button>
          <button type="button" class="btn btn-secondary" id="clear-enquiry-btn">
            Reset form
          </button>
        </div>
      </div>
    `;

    resultBox.querySelector('#download-enquiry-btn')?.addEventListener('click', () => {
      if (lastSavedEnquiry) {
        downloadEnquiry(lastSavedEnquiry);
      }
    });

    resultBox.querySelector('#clear-enquiry-btn')?.addEventListener('click', () => {
      form.reset();
      lastSavedEnquiry = null;
      resultBox.innerHTML = '';
      nameInput.focus();
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateForm()) {
      resultBox.innerHTML = '';
      return;
    }

    const now = new Date();
    lastSavedEnquiry = {
      enquiryId: `ST-ENQ-${String(now.getTime()).slice(-6)}`,
      submittedAt: now.toISOString(),
      mode: 'demo-local-only',
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      enquiryType: typeSelect.value,
      sneaker: shoeSelect.value,
      message: messageInput.value.trim(),
    };

    renderResult(lastSavedEnquiry);
  });
}
