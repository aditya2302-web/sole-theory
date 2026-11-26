# SOLE THEORY — Build Log

Student business prototype for **Build Your Business with AI** (Semester 1).  
Tagline: **Everyday pairs for campus life**

## 1. Pages Created

All five linked pages share one responsive header, original SVG wordmark, footer, and slide-over shopping bag drawer, with direct-URL HTML entry points and client-side History API routing:

| Page | Route | File Entry & Module | Purpose |
| --- | --- | --- | --- |
| **Home** | `/` | `index.html`, `js/pages/home.js` | Shows the SOLE THEORY brand, tagline, one featured pair (**Campus Low**, White, ₹1,499), and a **Shop the collection** button opening `/catalogue`. |
| **About Us** | `/about` | `about/index.html`, `js/pages/about.js` | Explains the Indian college student target customer, the challenge of comparing everyday sneakers on a budget, revenue from direct sneaker sales, and the student business prototype context. |
| **Products** | `/products` | `products/index.html`, `js/pages/products.js` | Displays all 3 sneakers with studio product images, colour swatches, intended use, UK sizes `6–10` (required before adding to bag), quantity stepper, and **Add to bag** action. Supports `?shoe=<id>` deep links. |
| **Pricing / Catalogue** | `/catalogue` | `catalogue/index.html`, `js/pages/catalogue.js` | Compact rupee price comparison with preset budget chips (`All pairs`, `₹1,500 or less`, `₹2,000 or less`, `₹2,500 or less`), custom max-budget input, empty state with **Reset filter**, and per-shoe links to `/products?shoe=<id>`. |
| **Contact Us** | `/contact` | `contact/index.html`, `js/pages/contact.js` | Supports **Sizing**, **Product**, and **General** enquiries with inline field validation. In demo mode, explains that no backend email is sent and lets the visitor download the validated enquiry as a `.json` file. |

## 2. How Catalogue and Bag Data Work

- **Single shared data source (`js/data/products.js`)**:
  - Exports `BRAND`, `UK_SIZES` (`[6, 7, 8, 9, 10]`), `PRODUCTS`, `formatINR()`, `getProductById()`, and `getFeaturedProduct()`.
  - Illustrative catalogue:
    1. **Campus Low** (`campus-low`) — White, `₹1,499`, *An everyday low-top*
    2. **Metro Canvas** (`metro-canvas`) — Navy, `₹1,799`, *A casual canvas pair*
    3. **Court Classic** (`court-classic`) — Cream and Green, `₹2,299`, *A court-inspired style*
  - Home featured card, Products cards, Catalogue filter rows, Bag line items, and Contact sneaker dropdown all read from this single module.
- **Persistent shopping bag (`js/state/bag.js`)**:
  - Stores line items (`{ productId, size, quantity }`) in `localStorage` under `sole_theory_bag_v1`, surviving route changes and browser reloads.
  - Validates `productId` against `PRODUCTS` and `size` against UK `6–10`.
  - Supports quantity increments/decrements, single-item removal, subtotal formatting in Indian rupees (`en-IN`), and **Place demo order**, which generates an on-screen itemized **Demo Order Summary** (`ST-DEMO-...`) without collecting any payment details or delivery address.
- **Media & assets**:
  - Studio sneaker images (`assets/images/campus-low.jpg`, `metro-canvas.jpg`, `court-classic.jpg`) show each shoe's shape and colour on a warm off-white backdrop.
  - Missing team assets (Canva poster, social ad, product ad, Lumen5 video) are omitted from the public UI.

## 3. Tests Actually Run

Preview served locally at `http://localhost:4173/` via `tools/server.ps1` and verified end-to-end in a live Chromium browser:

1. **Home & navigation**: Verified `SOLE THEORY`, `"Everyday pairs for campus life"`, featured **Campus Low (`₹1,499`)**, `"Shop the collection"` button, all 5 nav links, and direct URL loads (`/`, `/about`, `/products`, `/catalogue`, `/contact`) returning HTTP `200` with `0` console errors and `0` failed requests (`50/50` HTTP `200`).
2. **Product size requirement**: Clicked **Add to bag** on Campus Low without choosing a UK size; confirmed inline error appeared and bag count remained `0`.
3. **Budget filter & empty state**: On `/catalogue`, entered custom max budget `1000` -> verified empty state (`No sneakers found at ₹1,000 or less`) and clicked **Reset filter** to restore all 3 pairs. Selected `₹2,000 or less` -> confirmed only **Campus Low (`₹1,499`)** and **Metro Canvas (`₹1,799`)** rendered.
4. **Classroom demo flow (`₹3,598` -> `₹1,799` -> empty -> demo order)**:
   - Opened **Metro Canvas** (`/products?shoe=metro-canvas`), chose **UK 8**, set quantity `2`, clicked **Add to bag** -> bag badge showed `2` and Bag drawer showed `Subtotal (2 pairs) ₹3,598`.
   - Performed a full browser reload -> confirmed `Bag 2` and `₹3,598` persisted.
   - Decremented quantity to `1` -> confirmed `Subtotal (1 pair) ₹1,799`.
   - Clicked **Remove** -> confirmed empty bag state (`Your bag is empty`, `Bag 0`).
   - Re-added Metro Canvas UK 8 × 2 (`₹3,598`) and clicked **Place demo order** -> confirmed on-screen **Demo Order Summary** (`Order ST-DEMO-404756`, `₹3,598`) with explicit no-payment/no-address notice.
5. **Contact form validation & demo download**: Submitted empty form -> confirmed inline errors on name, email, enquiry type, and message. Submitted valid sizing enquiry -> confirmed demo-mode status message, JSON payload preview, and **Download enquiry** button.
6. **Keyboard & responsive layout**: Verified `Escape` closes the Bag drawer and `Tab` traverses controls sequentially. Initial check flagged horizontal header overflow at `375×812` and `862×692`; updated `styles/main.css` (responsive wordmark/padding below `420px` and desktop breakpoint raised to `980px`) and re-tested across `375×812`, `862×692`, `980×720`, and `1280×800` on `/`, `/products`, and `/catalogue` with zero horizontal overflow and all core bag/demo-order checks re-verified.

## 4. Remaining Setup (For Lovable & Classroom Demo)

1. **Continue in Lovable**: Create a new project in [Lovable](https://lovable.dev) (or connect a GitHub repository containing this storefront) and use the prompt in the handoff notes to reproduce/extend the 5 pages, shared product array, and localStorage bag inside Lovable's React + Vite + Tailwind workspace, then click **Publish** in Lovable to obtain a public preview URL.
2. **Add team assets when ready**: Place your team's Canva poster, social ad, product ad, and Lumen5 video into `assets/media/` (or upload into Lovable's `public/` folder) and link them on Home / About Us once verified.
3. **Run locally anytime**:
   - PowerShell (built-in on Windows): `powershell -NoProfile -ExecutionPolicy Bypass -File ".\tools\server.ps1" -Port 4173`
   - Node.js (if installed): `node server.mjs`
