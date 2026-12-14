(function () {
  'use strict';

  function renderMenuPage(bundle) {
    const { escapeHtml, setAllText, renderPromotionsGrid } = window.HappsPublic;
    const site = bundle.site;
    const menuPage = site.pages?.menu || {};
    const sections = menuPage.sections || {};

    setAllText('.js-menu-eyebrow', menuPage.hero_eyebrow);
    setAllText('.js-menu-heading', menuPage.hero_heading);
    setAllText('.js-menu-description', menuPage.hero_description);
    setAllText('.js-menu-footer-note', menuPage.menu_footer_note);

    const heroWrap = document.getElementById('menu-hero-photo-wrap');
    const heroImg = document.getElementById('menu-hero-photo-img');
    if (heroWrap && heroImg && menuPage.hero_image_url) {
      heroImg.src = menuPage.hero_image_url;
      heroWrap.classList.remove('hidden');
    }

    const promoSec = document.getElementById('sec-menu-promotions');
    const promoGrid = document.getElementById('menu-promotions-grid');
    const activePromos = renderPromotionsGrid(promoGrid, bundle.promotions, 'menu');
    if (promoSec) {
      promoSec.classList.toggle('hidden', sections.promotions === false || activePromos.length === 0);
    }

    const ctaSec = document.getElementById('sec-menu-cta');
    if (ctaSec) ctaSec.classList.toggle('hidden', sections.order_cta === false);

    const itemsSec = document.getElementById('sec-menu-items');
    if (itemsSec) itemsSec.classList.toggle('hidden', sections.menu_items === false);

    const tabsEl = document.getElementById('menu-category-tabs');
    const rootEl = document.getElementById('menu-board-root');
    if (!tabsEl || !rootEl) return;

    const categories = (bundle.categories || []).filter((c) => c.is_visible !== 0);
    const itemsByCategory = new Map();
    for (const item of bundle.items || []) {
      if (!itemsByCategory.has(item.category_id)) {
        itemsByCategory.set(item.category_id, []);
      }
      itemsByCategory.get(item.category_id).push(item);
    }

    const populatedCategories = categories.filter((c) => (itemsByCategory.get(c.id) || []).length > 0);
    const displayCategories = populatedCategories.length > 0 ? populatedCategories : categories;

    if (displayCategories.length === 0) {
      tabsEl.innerHTML = '';
      rootEl.innerHTML = '<p class="muted">Menu categories are currently being updated. Please check back soon or call us!</p>';
      return;
    }

    tabsEl.innerHTML = displayCategories
      .map(
        (cat, idx) =>
          `<a class="category-tab idx===0?'is-active':''"href="#cat-{escapeHtml(cat.slug || cat.id)}">${escapeHtml(cat.name)}</a>`
      )
      .join('');

    tabsEl.querySelectorAll('.category-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        tabsEl.querySelectorAll('.category-tab').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
      });
    });

    rootEl.innerHTML = displayCategories
      .map((cat) => {
        const catItems = itemsByCategory.get(cat.id) || [];
        const itemsHtml =
          catItems.length === 0
            ? '<p class="muted">No items listed in this category yet.</p>'
            : `<div class="menu-items-grid">${catItems
                .map((item) => {
                  const unavailable = item.is_available === 0;
                  const imgHtml = item.image_url
                    ? `<img class="menu-item-thumb" src="escapeHtml(item.imageurl)"alt="{escapeHtml(item.name)}" loading="lazy">`
                    : '';
                  const badges = [];
                  if (unavailable) {
                    badges.push('<span class="badge badge-unavailable">Currently Unavailable</span>');
                  }
                  if (item.is_special) {
                    badges.push(`<span class="badge badge-special">${escapeHtml(item.special_badge || 'Special')}</span>`);
                  }
                  for (const lbl of item.dietary_labels || []) {
                    badges.push(`<span class="badge">${escapeHtml(lbl)}</span>`);
                  }

                  return `
                    <article class="menu-item-card ${unavailable ? 'is-unavailable' : ''}">
                      ${imgHtml}
                      <div class="menu-item-body">
                        <div class="menu-item-top">
                          <h3 class="menu-item-name">${escapeHtml(item.name)}</h3>
                          <span class="menu-item-dots" aria-hidden="true"></span>
                          <span class="menu-item-price">${escapeHtml(item.price_label)}</span>
                        </div>
                        ${item.description ? `<p class="item-desc">${escapeHtml(item.description)}</p>` : ''}
                        ${badges.length ? `<div class="badge-row">${badges.join('')}</div>` : ''}
                      </div>
                    </article>
                  `;
                })
                .join('')}</div>`;

        return `
          <section id="cat-${escapeHtml(cat.slug || cat.id)}" class="menu-category-section">
            <div class="menu-category-header">
              <h2>${escapeHtml(cat.name)}</h2>
              ${cat.description ? `<p>${escapeHtml(cat.description)}</p>` : ''}
            </div>
            ${itemsHtml}
          </section>
        `;
      })
      .join('');
  }

  if (window.HappsSiteBundle) {
    renderMenuPage(window.HappsSiteBundle);
  }
  window.addEventListener('happs:siteLoaded', (e) => renderMenuPage(e.detail));
})();
