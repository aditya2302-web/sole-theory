/**
 * About Us page: target student customer, budget comparison problem,
 * direct sneaker sales revenue model, and student business prototype disclosure.
 */

export function renderAboutPage(container) {
  container.innerHTML = `
    <section class="container">
      <p class="eyebrow">About Us</p>
      <h1 class="page-title">Designed around an Indian college student’s daily routine and budget.</h1>
      <p class="lead-copy">
        SOLE THEORY is a student business prototype created for the first-semester
        “Build Your Business with AI” project. Instead of chasing hype drops, it tests a
        focused storefront for everyday campus footwear.
      </p>

      <div class="about-grid">
        <article class="info-card">
          <h2>Who we serve</h2>
          <p>
            Our proposed customer is an Indian college student shopping for a reliable everyday
            sneaker—something comfortable across lectures, library runs, public transit, and
            casual evenings without stretching a monthly allowance.
          </p>
        </article>

        <article class="info-card">
          <h2>The problem we solve</h2>
          <p>
            Comparing everyday shoes within a strict student budget is frustrating. Large
            marketplaces bury real prices behind inflated MRPs, rotating coupons, and dozens of
            near-identical listings that make side-by-side comparison slow—especially on a phone.
          </p>
        </article>

        <article class="info-card">
          <h2>Our budget-first catalogue</h2>
          <p>
            SOLE THEORY keeps the lineup small—Campus Low (₹1,499), Metro Canvas (₹1,799), and
            Court Classic (₹2,299)—so students can filter directly by budget, see intended daily
            use, and pick UK sizes 6–10 in seconds.
          </p>
        </article>

        <article class="info-card">
          <h2>How the business earns revenue</h2>
          <p>
            SOLE THEORY earns revenue through direct sneaker sales. Selling a focused three-shoe
            range directly to students avoids retail markups and keeps every pair priced clearly
            in Indian rupees.
          </p>
        </article>
      </div>

      <aside class="prototype-banner" aria-label="Student business prototype notice">
        <div>
          <p class="eyebrow" style="color:#FFB08F; margin-bottom:6px;">Classroom Prototype</p>
          <h2 class="section-heading" style="color:#FFFFFF;">First-Semester “Build Your Business with AI” Prototype</h2>
          <p>
            This storefront is an interactive student business prototype built for classroom
            demonstration. Shopping bag persistence, budget filtering, enquiry downloads, and demo
            orders run locally in your browser without collecting payment details or delivery
            addresses.
          </p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <a class="btn btn-primary" href="/catalogue" data-nav-link>Compare prices by budget</a>
          <a class="btn btn-secondary" href="/products" data-nav-link>Explore all 3 pairs</a>
        </div>
      </aside>
    </section>
  `;
}
