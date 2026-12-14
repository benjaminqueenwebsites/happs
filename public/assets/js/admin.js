(function () {
  'use strict';

  const state = {
    user: null,
    dashboard: null,
    content: null,
    categories: [],
    items: [],
    promotions: [],
    media: [],
    pickerCallback: null,
    replaceTargetId: null
  };

  const SECTION_TITLES = {
    dashboard: 'Dashboard',
    business: 'Business Information',
    homepage: 'Homepage',
    menu: 'Menu Management',
    promotions: 'Promotions & Specials',
    media: 'Photos & Media',
    about: 'About & Family Story',
    contact: 'Contact & Location',
    pages: 'Website Pages',
    settings: 'Website Settings',
    publishing: 'Publishing & History'
  };

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function val(id, next) {
    const el = document.getElementById(id);
    if (!el) return '';
    if (next !== undefined) el.value = next ?? '';
    return el.value;
  }

  function chk(id, next) {
    const el = document.getElementById(id);
    if (!el) return false;
    if (next !== undefined) el.checked = Boolean(next);
    return el.checked;
  }

  function toast(msg, isError = false) {
    const box = document.getElementById('toast-container');
    if (!box) return;
    const node = document.createElement('div');
    node.className = `toast ${isError ? 'is-error' : ''}`;
    node.textContent = msg;
    box.appendChild(node);
    setTimeout(() => node.remove(), 3800);
  }

  async function api(url, options = {}) {
    const res = await fetch(url, { cache: 'no-store', ...options });
    if (res.status === 401) {
      window.location.replace('/admin/login.html');
      throw new Error('Unauthorized');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  function switchSection(key) {
    document.querySelectorAll('.admin-nav-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.section === key));
    document.querySelectorAll('.admin-panel').forEach((p) => p.classList.toggle('is-active', p.id === `sec-${key}`));
    document.getElementById('top-section-title').textContent = SECTION_TITLES[key] || 'CMS';
    document.getElementById('admin-sidebar').classList.remove('is-open');
  }

  function renderStatusPills() {
    const biz = state.dashboard?.business;
    if (!biz) return;
    document.getElementById('sidebar-biz-name').textContent = biz.name;
    const pill = document.getElementById('status-pill');
    if (biz.site_status === 'unpublished') {
      pill.textContent = 'Website Offline (Unpublished)';
      pill.className = 'status-pill is-off';
    } else if (biz.has_draft_changes) {
      pill.textContent = 'Live (Draft Changes Waiting)';
      pill.className = 'status-pill is-draft';
    } else {
      pill.textContent = 'Live & Up to Date';
      pill.className = 'status-pill is-live';
    }
  }

  function renderDashboard() {
    const d = state.dashboard;
    if (!d) return;
    renderStatusPills();

    document.getElementById('dash-status-text').textContent = d.business.site_status === 'unpublished' ? 'Unpublished (Offline)' : 'Published (Live)';
    document.getElementById('dash-last-published').textContent = d.business.last_published_at || 'Not yet published';
    document.getElementById('dash-draft-indicator').textContent = d.business.has_draft_changes ? 'Unpublished draft changes waiting' : 'Matches live site';
    document.getElementById('dash-counts').textContent = `${d.counts.categories} categories • ${d.counts.menu_items} items • ${d.counts.active_promotions} promos • ${d.counts.media_assets} photos`;

    const logsEl = document.getElementById('dash-recent-logs');
    logsEl.innerHTML = (d.recent_changes || []).length
      ? d.recent_changes.map((l) => `<li><strong>${esc(l.section)}:</strong> esc(l.summary)<spanclass="list-row-meta">({esc(l.user_name)} • ${esc(l.created_at)})</span></li>`).join('')
      : '<li class="list-row-meta">No recent activity yet.</li>';

    // Publishing section status & revisions
    const pubStatus = document.getElementById('pub-site-status-badge');
    const pubDraft = document.getElementById('pub-draft-badge');
    const isOff = d.business.site_status === 'unpublished';
    pubStatus.textContent = isOff ? 'Unpublished' : 'Published';
    pubStatus.className = `status-pill ${isOff ? 'is-off' : 'is-live'}`;
    pubDraft.textContent = d.business.has_draft_changes ? 'Unpublished Changes Waiting' : 'No Pending Draft Changes';
    pubDraft.className = `status-pill ${d.business.has_draft_changes ? 'is-draft' : 'is-live'}`;
    document.getElementById('pub-last-at').textContent = d.business.last_published_at || '—';
    document.getElementById('pub-last-by').textContent = d.business.last_published_by || '—';

    document.getElementById('btn-pub-unpublish').classList.toggle('hidden', isOff);
    document.getElementById('btn-pub-republish').classList.toggle('hidden', !isOff);

    const revList = document.getElementById('revisions-list');
    revList.innerHTML = (d.revisions || []).length
      ? d.revisions.map((r) => `
          <div class="list-row">
            <div class="list-row-main">
              <strong>Revision #${r.revision_number}</strong> — ${esc(r.note || 'Published update')}
              <div class="list-row-meta">Published by ${esc(r.published_by_name)} at ${esc(r.created_at)}</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm js-restore-rev" data-id="esc(r.id)"data-num="{r.revision_number}">Restore to Draft</button>
          </div>`).join('')
      : '<p class="help-text">No revision history yet. Publish changes to create the first snapshot.</p>';
  }

  function populateFormsFromContent() {
    const c = state.content;
    if (!c) return;
    const b = c.business;
    const hp = c.homepage;
    const ab = c.about;
    const pg = c.pages;
    const st = c.settings;

    // Business Info
    val('biz-name', b.name);
    val('biz-tagline', b.tagline);
    val('biz-phone', b.phone);
    val('biz-email', b.email);
    val('biz-address1', b.address_line1);
    val('biz-city-state-zip', b.address_city_state_zip);
    val('biz-logo-url', b.logo_url);
    document.getElementById('biz-logo-preview').src = b.logo_url || '/assets/images/happs-logo.svg';
    val('biz-logo-alt', b.logo_alt);
    chk('biz-holiday-enabled', b.holiday_hours_enabled);
    val('biz-holiday-title', b.holiday_hours_title);
    val('biz-holiday-note', b.holiday_hours_note);
    val('biz-directions-url', b.directions_url);
    val('biz-maps-embed-url', b.maps_embed_url);
    val('biz-social-ig', b.social?.instagram);
    val('biz-social-fb', b.social?.facebook);
    val('biz-social-tt', b.social?.tiktok);
    val('biz-social-yelp', b.social?.yelp);

    const hoursBody = document.getElementById('biz-hours-body');
    hoursBody.innerHTML = (b.hours || []).map((h, i) => `
      <div class="hours-edit-row" data-idx="${i}">
        <strong>${esc(h.day)}</strong>
        <input type="text" class="js-hr-open" value="${esc(h.open)}" placeholder="8:00 AM" ${h.closed ? 'disabled' : ''}>
        <input type="text" class="js-hr-close" value="${esc(h.close)}" placeholder="3:00 PM" ${h.closed ? 'disabled' : ''}>
        <label class="check-row" style="margin:0;"><input type="checkbox" class="js-hr-closed" ${h.closed ? 'checked' : ''}> Closed</label>
      </div>`).join('');
    hoursBody.querySelectorAll('.js-hr-closed').forEach((box) => {
      box.addEventListener('change', (e) => {
        const row = e.target.closest('.hours-edit-row');
        row.querySelector('.js-hr-open').disabled = e.target.checked;
        row.querySelector('.js-hr-close').disabled = e.target.checked;
      });
    });

    // Homepage
    val('hp-eyebrow', hp.eyebrow);
    val('hp-headline', hp.headline);
    val('hp-description', hp.description);
    val('hp-cta-order', hp.cta_order_text);
    val('hp-cta-menu', hp.cta_menu_text);
    val('hp-cta-directions', hp.cta_directions_text);
    val('hp-cta-call', hp.cta_call_text);
    val('hp-hero-image-url', hp.hero_image_url);
    document.getElementById('hp-hero-image-preview').src = hp.hero_image_url || '/assets/images/happs-logo.svg';
    val('hp-hero-image-caption', hp.hero_image_caption);
    val('hp-bg-image-url', hp.background_image_url);
    val('hp-promo-heading', hp.promo_strip_heading);
    val('hp-featured-heading', hp.featured_menu_heading);
    val('hp-featured-subheading', hp.featured_menu_subheading);
    val('hp-gallery-heading', hp.gallery_heading);
    val('hp-gallery-subheading', hp.gallery_subheading);
    renderFeaturedPhotosEditor();

    // About
    val('about-eyebrow', ab.section_eyebrow);
    val('about-heading', ab.section_heading);
    val('about-lead', ab.lead_text);
    val('about-story', ab.story_text);
    val('about-desc', ab.about_us_description);
    val('about-image-url', ab.featured_image_url);
    document.getElementById('about-image-preview').src = ab.featured_image_url || '/assets/images/happs-logo.svg';
    val('about-image-caption', ab.featured_image_caption);
    renderStaffBiosEditor();

    // Contact & Location
    val('contact-phone', b.phone);
    val('contact-email', b.email);
    val('contact-address1', b.address_line1);
    val('contact-city-state-zip', b.address_city_state_zip);
    val('contact-grubhub-url', b.grubhub_url);
    val('contact-directions-note', pg.visit?.directions_note);
    val('contact-directions-url', b.directions_url);
    val('contact-maps-embed', b.maps_embed_url);
    val('contact-ig', b.social?.instagram);
    val('contact-fb', b.social?.facebook);
    val('contact-tt', b.social?.tiktok);
    val('contact-yelp', b.social?.yelp);

    // Website Pages
    const hs = pg.home?.sections || {};
    chk('pg-home-sec-banner', hs.announcement_banner !== false);
    chk('pg-home-sec-hero', hs.hero !== false);
    chk('pg-home-sec-promos', hs.promotions !== false);
    chk('pg-home-sec-featured', hs.featured_menu !== false);
    chk('pg-home-sec-history', hs.family_history !== false);
    chk('pg-home-sec-bios', hs.staff_bios !== false);
    chk('pg-home-sec-gallery', hs.gallery !== false);
    chk('pg-home-sec-hours', hs.hours_visit !== false);

    val('pg-menu-eyebrow', pg.menu?.hero_eyebrow);
    val('pg-menu-heading', pg.menu?.hero_heading);
    val('pg-menu-desc', pg.menu?.hero_description);
    val('pg-menu-hero-img', pg.menu?.hero_image_url);
    val('pg-menu-footer-note', pg.menu?.menu_footer_note);
    const ms = pg.menu?.sections || {};
    chk('pg-menu-sec-banner', ms.announcement_banner !== false);
    chk('pg-menu-sec-promos', ms.promotions !== false);
    chk('pg-menu-sec-items', ms.menu_items !== false);
    chk('pg-menu-sec-cta', ms.order_cta !== false);

    val('pg-visit-eyebrow', pg.visit?.hero_eyebrow);
    val('pg-visit-heading', pg.visit?.hero_heading);
    val('pg-visit-desc', pg.visit?.hero_description);
    val('pg-visit-hero-img', pg.visit?.hero_image_url);
    const vs = pg.visit?.sections || {};
    chk('pg-visit-sec-banner', vs.announcement_banner !== false);
    chk('pg-visit-sec-hours', vs.hours_card !== false);
    chk('pg-visit-sec-map', vs.map !== false);
    chk('pg-visit-sec-practical', vs.practical_info !== false);
    chk('pg-visit-sec-cta', vs.order_cta !== false);
    renderPracticalInfoEditor();

    // Settings
    val('set-home-seo-title', pg.home?.page_title);
    val('set-home-seo-desc', pg.home?.meta_description);
    val('set-menu-seo-title', pg.menu?.page_title);
    val('set-menu-seo-desc', pg.menu?.meta_description);
    val('set-visit-seo-title', pg.visit?.page_title);
    val('set-visit-seo-desc', pg.visit?.meta_description);
    chk('set-ann-enabled', st.announcement_enabled);
    val('set-ann-text', st.announcement_text);
    val('set-ann-link-text', st.announcement_link_text);
    val('set-ann-link-url', st.announcement_link_url);
    val('set-grubhub-url', b.grubhub_url);
    val('set-footer-tagline', st.footer_tagline);
    val('set-favicon-url', st.favicon_url);
    document.getElementById('set-favicon-preview').src = st.favicon_url || '/assets/images/happs-logo.svg';
  }

  function renderFeaturedPhotosEditor() {
    const list = state.content.homepage.featured_photos || [];
    const el = document.getElementById('hp-featured-photos-list');
    el.innerHTML = list.length
      ? list.map((p, idx) => `
        <div class="list-row" data-idx="${idx}">
          <img class="list-row-thumb" src="${esc(p.url || '/assets/images/happs-logo.svg')}" alt="">
          <div class="list-row-main form-grid-2">
            <div class="input-with-btn">
              <input type="text" class="js-fp-url" value="${esc(p.url)}" placeholder="Image URL">
              <button type="button" class="btn btn-secondary btn-sm js-fp-pick">Pick</button>
            </div>
            <input type="text" class="js-fp-caption" value="${esc(p.caption)}" placeholder="Photo caption">
          </div>
          <button type="button" class="btn btn-danger btn-sm js-fp-del">Remove</button>
        </div>`).join('')
      : '<p class="help-text">No custom featured photos selected yet.</p>';
  }

  function renderStaffBiosEditor() {
    const list = state.content.about.staff_bios || [];
    const el = document.getElementById('about-bios-list');
    el.innerHTML = list.length
      ? list.map((b, idx) => `
        <div class="list-row" data-idx="${idx}">
          <div class="list-row-main form-grid-2">
            <input type="text" class="js-bio-name" value="${esc(b.name)}" placeholder="Name">
            <input type="text" class="js-bio-role" value="${esc(b.role)}" placeholder="Role / Title">
            <textarea class="js-bio-text" rows="2" placeholder="Short biography">${esc(b.bio)}</textarea>
            <div class="input-with-btn">
              <input type="text" class="js-bio-img" value="${esc(b.image_url)}" placeholder="Portrait URL (optional)">
              <button type="button" class="btn btn-secondary btn-sm js-bio-pick">Pick</button>
            </div>
          </div>
          <button type="button" class="btn btn-danger btn-sm js-bio-del">Delete</button>
        </div>`).join('')
      : '<p class="help-text">No staff or owner bios added yet.</p>';
  }

  function renderPracticalInfoEditor() {
    const list = state.content.pages.visit.practical_info || [];
    const el = document.getElementById('pg-visit-practical-list');
    el.innerHTML = list.map((p, idx) => `
      <div class="list-row" data-idx="${idx}">
        <div class="list-row-main form-grid-2">
          <input type="text" class="js-pr-title" value="${esc(p.title)}" placeholder="Card Title">
          <input type="text" class="js-pr-body" value="${esc(p.body)}" placeholder="Card Details">
        </div>
        <button type="button" class="btn btn-danger btn-sm js-pr-del">Remove</button>
      </div>`).join('');
  }

  async function saveDraftContent(sectionName) {
    const data = await api('/api/admin/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: state.content, section: sectionName })
    });
    state.content = data.content;
    populateFormsFromContent();
    await refreshDashboardOnly();
    toast(`${sectionName} draft saved.`);
  }

  function collectBusinessSection() {
    const b = state.content.business;
    b.name = val('biz-name').trim() || "Happ's Luncheonette";
    b.tagline = val('biz-tagline').trim();
    b.phone = val('biz-phone').trim();
    b.phone_href = b.phone ? `tel:${b.phone.replace(/[^0-9+]/g, '')}` : '';
    b.email = val('biz-email').trim();
    b.address_line1 = val('biz-address1').trim();
    b.address_city_state_zip = val('biz-city-state-zip').trim();
    b.full_address = [b.address_line1, b.address_city_state_zip].filter(Boolean).join(', ');
    b.logo_url = val('biz-logo-url').trim() || '/assets/images/happs-logo.svg';
    b.logo_alt = val('biz-logo-alt').trim();
    b.holiday_hours_enabled = chk('biz-holiday-enabled');
    b.holiday_hours_title = val('biz-holiday-title').trim();
    b.holiday_hours_note = val('biz-holiday-note').trim();
    b.directions_url = val('biz-directions-url').trim();
    b.maps_embed_url = val('biz-maps-embed-url').trim();
    b.social = {
      instagram: val('biz-social-ig').trim(),
      facebook: val('biz-social-fb').trim(),
      tiktok: val('biz-social-tt').trim(),
      yelp: val('biz-social-yelp').trim()
    };

    const rows = document.querySelectorAll('#biz-hours-body .hours-edit-row');
    b.hours = Array.from(rows).map((r, i) => ({
      day: b.hours[i].day,
      open: r.querySelector('.js-hr-open').value.trim(),
      close: r.querySelector('.js-hr-close').value.trim(),
      closed: r.querySelector('.js-hr-closed').checked
    }));
  }

  function collectHomepageSection() {
    const hp = state.content.homepage;
    hp.eyebrow = val('hp-eyebrow').trim();
    hp.headline = val('hp-headline').trim();
    hp.description = val('hp-description').trim();
    hp.cta_order_text = val('hp-cta-order').trim();
    hp.cta_menu_text = val('hp-cta-menu').trim();
    hp.cta_directions_text = val('hp-cta-directions').trim();
    hp.cta_call_text = val('hp-cta-call').trim();
    hp.hero_image_url = val('hp-hero-image-url').trim();
    hp.hero_image_caption = val('hp-hero-image-caption').trim();
    hp.background_image_url = val('hp-bg-image-url').trim();
    hp.promo_strip_heading = val('hp-promo-heading').trim();
    hp.featured_menu_heading = val('hp-featured-heading').trim();
    hp.featured_menu_subheading = val('hp-featured-subheading').trim();
    hp.gallery_heading = val('hp-gallery-heading').trim();
    hp.gallery_subheading = val('hp-gallery-subheading').trim();

    hp.featured_photos = Array.from(document.querySelectorAll('#hp-featured-photos-list .list-row')).map((r) => ({
      url: r.querySelector('.js-fp-url').value.trim(),
      caption: r.querySelector('.js-fp-caption').value.trim()
    })).filter((p) => p.url);
  }

  function collectAboutSection() {
    const ab = state.content.about;
    ab.section_eyebrow = val('about-eyebrow').trim();
    ab.section_heading = val('about-heading').trim();
    ab.lead_text = val('about-lead').trim();
    ab.story_text = val('about-story').trim();
    ab.about_us_description = val('about-desc').trim();
    ab.featured_image_url = val('about-image-url').trim();
    ab.featured_image_caption = val('about-image-caption').trim();
    ab.staff_bios = Array.from(document.querySelectorAll('#about-bios-list .list-row')).map((r, i) => ({
      id: ab.staff_bios[i]?.id || `bio_${i}`,
      name: r.querySelector('.js-bio-name').value.trim(),
      role: r.querySelector('.js-bio-role').value.trim(),
      bio: r.querySelector('.js-bio-text').value.trim(),
      image_url: r.querySelector('.js-bio-img').value.trim()
    })).filter((b) => b.name);
  }

  function collectContactSection() {
    const b = state.content.business;
    b.phone = val('contact-phone').trim();
    b.phone_href = b.phone ? `tel:${b.phone.replace(/[^0-9+]/g, '')}` : '';
    b.email = val('contact-email').trim();
    b.address_line1 = val('contact-address1').trim();
    b.address_city_state_zip = val('contact-city-state-zip').trim();
    b.full_address = [b.address_line1, b.address_city_state_zip].filter(Boolean).join(', ');
    b.grubhub_url = val('contact-grubhub-url').trim();
    b.directions_url = val('contact-directions-url').trim();
    b.maps_embed_url = val('contact-maps-embed').trim();
    b.social = {
      instagram: val('contact-ig').trim(),
      facebook: val('contact-fb').trim(),
      tiktok: val('contact-tt').trim(),
      yelp: val('contact-yelp').trim()
    };
    state.content.pages.visit.directions_note = val('contact-directions-note').trim();
  }

  function collectPagesSection() {
    const pg = state.content.pages;
    pg.home.sections = {
      announcement_banner: chk('pg-home-sec-banner'),
      hero: chk('pg-home-sec-hero'),
      promotions: chk('pg-home-sec-promos'),
      featured_menu: chk('pg-home-sec-featured'),
      family_history: chk('pg-home-sec-history'),
      staff_bios: chk('pg-home-sec-bios'),
      gallery: chk('pg-home-sec-gallery'),
      hours_visit: chk('pg-home-sec-hours')
    };
    pg.menu.hero_eyebrow = val('pg-menu-eyebrow').trim();
    pg.menu.hero_heading = val('pg-menu-heading').trim();
    pg.menu.hero_description = val('pg-menu-desc').trim();
    pg.menu.hero_image_url = val('pg-menu-hero-img').trim();
    pg.menu.menu_footer_note = val('pg-menu-footer-note').trim();
    pg.menu.sections = {
      announcement_banner: chk('pg-menu-sec-banner'),
      promotions: chk('pg-menu-sec-promos'),
      menu_items: chk('pg-menu-sec-items'),
      order_cta: chk('pg-menu-sec-cta')
    };
    pg.visit.hero_eyebrow = val('pg-visit-eyebrow').trim();
    pg.visit.hero_heading = val('pg-visit-heading').trim();
    pg.visit.hero_description = val('pg-visit-desc').trim();
    pg.visit.hero_image_url = val('pg-visit-hero-img').trim();
    pg.visit.sections = {
      announcement_banner: chk('pg-visit-sec-banner'),
      hours_card: chk('pg-visit-sec-hours'),
      map: chk('pg-visit-sec-map'),
      practical_info: chk('pg-visit-sec-practical'),
      order_cta: chk('pg-visit-sec-cta')
    };
    pg.visit.practical_info = Array.from(document.querySelectorAll('#pg-visit-practical-list .list-row')).map((r) => ({
      title: r.querySelector('.js-pr-title').value.trim(),
      body: r.querySelector('.js-pr-body').value.trim()
    })).filter((p) => p.title || p.body);
  }

  function collectSettingsSection() {
    const pg = state.content.pages;
    const st = state.content.settings;
    pg.home.page_title = val('set-home-seo-title').trim();
    pg.home.meta_description = val('set-home-seo-desc').trim();
    pg.menu.page_title = val('set-menu-seo-title').trim();
    pg.menu.meta_description = val('set-menu-seo-desc').trim();
    pg.visit.page_title = val('set-visit-seo-title').trim();
    pg.visit.meta_description = val('set-visit-seo-desc').trim();
    st.announcement_enabled = chk('set-ann-enabled');
    st.announcement_text = val('set-ann-text').trim();
    st.announcement_link_text = val('set-ann-link-text').trim();
    st.announcement_link_url = val('set-ann-link-url').trim();
    state.content.business.grubhub_url = val('set-grubhub-url').trim();
    st.footer_tagline = val('set-footer-tagline').trim();
    st.favicon_url = val('set-favicon-url').trim();
  }

  // Menu Rendering
  function renderMenuSection() {
    const catListEl = document.getElementById('menu-categories-list');
    catListEl.innerHTML = state.categories.map((c, idx) => `
      <div class="list-row">
        <div class="list-row-main">
          <strong>${esc(c.name)}</strong> ${c.is_visible ? '' : '<span class="status-pill is-off">Hidden</span>'}
          <div class="list-row-meta">${esc(c.description)}</div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-outline btn-sm js-cat-move" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="btn btn-outline btn-sm js-cat-move" data-idx="${idx}" data-dir="1" ${idx === state.categories.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="btn btn-secondary btn-sm js-cat-edit" data-id="${esc(c.id)}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm js-cat-del" data-id="${esc(c.id)}">Delete</button>
        </div>
      </div>`).join('');

    const itemCatSelect = document.getElementById('item-category');
    const filterCatSelect = document.getElementById('menu-filter-category');
    const prevFilter = filterCatSelect.value;
    itemCatSelect.innerHTML = state.categories.map((c) => `<option value="esc(c.id)">{esc(c.name)}</option>`).join('');
    filterCatSelect.innerHTML = `<option value="">All Categories</option>${state.categories.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}`;
    filterCatSelect.value = prevFilter;

    // Quick featured toggles on Homepage tab
    const hpFeaturedEl = document.getElementById('hp-featured-items-list');
    hpFeaturedEl.innerHTML = state.items.map((item) => `
      <label class="check-row">
        <input type="checkbox" class="js-hp-feat-toggle" data-id="${esc(item.id)}" ${item.is_featured ? 'checked' : ''}>
        esc(item.name)({esc(item.price_label)})
      </label>`).join('');

    renderFilteredItemsList();
  }

  function renderFilteredItemsList() {
    const catFilter = document.getElementById('menu-filter-category').value;
    const query = document.getElementById('menu-search').value.trim().toLowerCase();
    const catMap = new Map(state.categories.map((c) => [c.id, c.name]));

    const filtered = state.items.filter((i) => {
      if (catFilter && i.category_id !== catFilter) return false;
      if (query && !i.name.toLowerCase().includes(query) && !(i.description || '').toLowerCase().includes(query)) return false;
      return true;
    });

    const listEl = document.getElementById('menu-items-list');
    listEl.innerHTML = filtered.length
      ? filtered.map((item) => `
        <div class="list-row">
          ${item.image_url ? `<img class="list-row-thumb" src="${esc(item.image_url)}" alt="">` : ''}
          <div class="list-row-main">
            <strong>${esc(item.name)}</strong> — ${esc(item.price_label)}
            ${item.is_available ? '' : '<span class="status-pill is-off">Unavailable</span>'}
            ${item.is_featured ? '<span class="status-pill is-live">Featured</span>' : ''}
            ${item.is_special ? `<span class="status-pill is-draft">${esc(item.special_badge || 'Special')}</span>` : ''}
            <div class="list-row-meta">${esc(catMap.get(item.category_id) || '')} • ${esc(item.description)}</div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-outline btn-sm js-item-move" data-id="${esc(item.id)}" data-dir="-1">↑</button>
            <button type="button" class="btn btn-outline btn-sm js-item-move" data-id="${esc(item.id)}" data-dir="1">↓</button>
            <button type="button" class="btn btn-outline btn-sm js-item-avail" data-id="esc(item.id)">{item.is_available ? 'Mark Sold Out' : 'Mark Available'}</button>
            <button type="button" class="btn btn-secondary btn-sm js-item-edit" data-id="${esc(item.id)}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm js-item-del" data-id="${esc(item.id)}">Delete</button>
          </div>
        </div>`).join('')
      : '<p class="help-text">No matching menu items.</p>';
  }

  function resetItemForm() {
    val('item-edit-id', '');
    val('item-name', '');
    val('item-price', '');
    val('item-desc', '');
    val('item-image-url', '');
    document.getElementById('item-image-preview').src = '/assets/images/happs-logo.svg';
    chk('item-available', true);
    chk('item-featured', false);
    chk('item-special', false);
    val('item-special-badge', '');
    document.querySelectorAll('#item-dietary-checks input[type="checkbox"]').forEach((c) => { c.checked = false; });
    val('item-dietary-custom', '');
  }

  function renderPromotionsList() {
    const el = document.getElementById('promotions-list');
    el.innerHTML = state.promotions.length
      ? state.promotions.map((p) => `
        <div class="list-row">
          <div class="list-row-main">
            <strong>esc(p.title)</strong>({esc(p.promo_type.replace('_', ' '))})
            ${p.is_active ? '<span class="status-pill is-live">Active</span>' : '<span class="status-pill is-off">Inactive</span>'}
            <div class="list-row-meta">${esc(p.description)} ${p.starts_at || p.expires_at ? `• ${esc(p.starts_at || 'Now')} → ${esc(p.expires_at || 'Ongoing')}` : ''}</div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-secondary btn-sm js-promo-edit" data-id="${esc(p.id)}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm js-promo-del" data-id="${esc(p.id)}">Delete</button>
          </div>
        </div>`).join('')
      : '<p class="help-text">No promotions created yet.</p>';
  }

  function resetPromoForm() {
    val('promo-edit-id', '');
    val('promo-title', '');
    val('promo-type', 'daily_special');
    val('promo-badge', '');
    val('promo-price-note', '');
    val('promo-starts', '');
    val('promo-expires', '');
    val('promo-desc', '');
    val('promo-image-url', '');
    document.getElementById('promo-image-preview').src = '/assets/images/happs-logo.svg';
    chk('promo-active', true);
    chk('promo-home', true);
    chk('promo-menu', true);
  }

  function renderMediaGrid() {
    const filter = document.getElementById('media-filter-role').value;
    const list = state.media.filter((m) => !filter || m.role === filter);
    const grid = document.getElementById('media-grid');
    grid.innerHTML = list.length
      ? list.map((m) => `
        <div class="media-card" data-id="${esc(m.id)}">
          <img src="esc(m.url)"alt="{esc(m.alt_text || m.title)}">
          <input type="text" class="js-m-title" value="${esc(m.title)}" placeholder="Title">
          <input type="text" class="js-m-caption" value="${esc(m.caption)}" placeholder="Caption">
          <input type="text" class="js-m-alt" value="${esc(m.alt_text)}" placeholder="Alt text">
          <select class="js-m-role">
            ${['gallery', 'food', 'hero_banner', 'about', 'logo', 'favicon'].map((r) => `<option value="${r}" m.role===r?'selected':''>{r}</option>`).join('')}
          </select>
          <div class="btn-row">
            <button type="button" class="btn btn-primary btn-sm js-m-save">Save Info</button>
            <button type="button" class="btn btn-secondary btn-sm js-m-replace">Replace</button>
            <button type="button" class="btn btn-danger btn-sm js-m-del">Delete</button>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-outline btn-sm js-m-use-logo">Use as Logo</button>
            <button type="button" class="btn btn-outline btn-sm js-m-use-hero">Use as Hero</button>
          </div>
        </div>`).join('')
      : '<p class="help-text">No uploaded images yet.</p>';
  }

  function openMediaPicker(onSelect) {
    state.pickerCallback = onSelect;
    const grid = document.getElementById('media-picker-grid');
    grid.innerHTML = state.media.length
      ? state.media.map((m) => `
        <button type="button" class="media-card js-picker-choice" data-url="esc(m.url)"data-caption="{esc(m.caption)}" style="text-align:left;cursor:pointer;">
          <img src="esc(m.url)"alt="{esc(m.title)}">
          <strong>${esc(m.title)}</strong>
          <span class="list-row-meta">${esc(m.role)}</span>
        </button>`).join('')
      : '<p class="help-text">No images in library yet. Click Upload New Image above.</p>';
    document.getElementById('media-picker-modal').classList.remove('hidden');
  }

  async function refreshDashboardOnly() {
    state.dashboard = await api('/api/admin/dashboard');
    renderDashboard();
  }

  async function reloadMenu() {
    const [cats, items] = await Promise.all([
      api('/api/admin/menu/categories'),
      api('/api/admin/menu/items')
    ]);
    state.categories = cats.categories || [];
    state.items = items.items || [];
    renderMenuSection();
  }

  async function reloadPromotions() {
    const data = await api('/api/admin/promotions');
    state.promotions = data.promotions || [];
    renderPromotionsList();
  }

  async function reloadMedia() {
    const data = await api('/api/admin/media');
    state.media = data.media || [];
    renderMediaGrid();
  }

  async function uploadMediaFile(file, meta = {}) {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', meta.title || file.name);
    fd.append('caption', meta.caption || '');
    fd.append('alt_text', meta.alt_text || file.name);
    fd.append('role', meta.role || 'gallery');
    const data = await api('/api/admin/media', { method: 'POST', body: fd });
    await reloadMedia();
    await refreshDashboardOnly();
    return data.asset;
  }

  function bindEvents() {
    document.getElementById('admin-menu-toggle').addEventListener('click', () => {
      document.getElementById('admin-sidebar').classList.toggle('is-open');
    });

    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.dataset.section));
    });

    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchSection(btn.dataset.goto));
    });

    document.getElementById('btn-logout').addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.replace('/admin/login.html');
    });

    // Top bar actions
    document.getElementById('btn-top-preview').addEventListener('click', () => window.open('/?preview=1', '_blank'));
    document.getElementById('btn-pub-preview').addEventListener('click', () => window.open('/?preview=1', '_blank'));

    const saveActiveContent = async () => {
      collectBusinessSection();
      collectHomepageSection();
      collectAboutSection();
      collectPagesSection();
      collectSettingsSection();
      await saveDraftContent('Website Draft');
    };

    document.getElementById('btn-top-save').addEventListener('click', () => saveActiveContent().catch((e) => toast(e.message, true)));
    document.getElementById('btn-pub-save-draft').addEventListener('click', () => saveActiveContent().catch((e) => toast(e.message, true)));

    const publishNow = async () => {
      await saveActiveContent();
      const note = val('pub-note').trim() || 'Published updates from Owner CMS';
      const res = await api('/api/admin/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'publish', note })
      });
      val('pub-note', '');
      await refreshDashboardOnly();
      toast(`Published Revision #${res.revision_number} live!`);
    };

    document.getElementById('btn-top-publish').addEventListener('click', () => publishNow().catch((e) => toast(e.message, true)));
    document.getElementById('btn-pub-publish').addEventListener('click', () => publishNow().catch((e) => toast(e.message, true)));

    document.getElementById('btn-pub-unpublish').addEventListener('click', async () => {
      if (!confirm('Take the public website offline? Visitors will see a temporary maintenance message.')) return;
      await api('/api/admin/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unpublish' })
      });
      await refreshDashboardOnly();
      toast('Website unpublished.');
    });

    document.getElementById('btn-pub-republish').addEventListener('click', async () => {
      await api('/api/admin/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'republish' })
      });
      await refreshDashboardOnly();
      toast('Website is back online!');
    });

    document.getElementById('revisions-list').addEventListener('click', async (e) => {
      const btn = e.target.closest('.js-restore-rev');
      if (!btn) return;
      if (!confirm(`Restore Revision #${btn.dataset.num} into your Draft? (You can preview before publishing live.)`)) return;
      await api('/api/admin/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore', revision_id: btn.dataset.id })
      });
      await loadAllData();
      toast(`Revision #${btn.dataset.num} restored into draft.`);
    });

    // Section Save Buttons
    document.getElementById('btn-save-business').addEventListener('click', () => {
      collectBusinessSection();
      saveDraftContent('Business Information').catch((e) => toast(e.message, true));
    });
    document.getElementById('btn-save-homepage').addEventListener('click', () => {
      collectHomepageSection();
      saveDraftContent('Homepage').catch((e) => toast(e.message, true));
    });
    document.getElementById('btn-save-about').addEventListener('click', () => {
      collectAboutSection();
      saveDraftContent('About & Family Story').catch((e) => toast(e.message, true));
    });
    document.getElementById('btn-save-contact').addEventListener('click', () => {
      collectContactSection();
      saveDraftContent('Contact & Location').catch((e) => toast(e.message, true));
    });
    document.getElementById('btn-save-pages').addEventListener('click', () => {
      collectPagesSection();
      saveDraftContent('Website Pages').catch((e) => toast(e.message, true));
    });
    document.getElementById('btn-save-settings').addEventListener('click', () => {
      collectSettingsSection();
      saveDraftContent('Website Settings').catch((e) => toast(e.message, true));
    });

    // Homepage featured photos & staff bios & practical cards
    document.getElementById('btn-hp-add-photo').addEventListener('click', () => {
      collectHomepageSection();
      state.content.homepage.featured_photos.push({ url: '', caption: '' });
      renderFeaturedPhotosEditor();
    });
    document.getElementById('hp-featured-photos-list').addEventListener('click', (e) => {
      const row = e.target.closest('.list-row');
      if (!row) return;
      const idx = Number(row.dataset.idx);
      if (e.target.closest('.js-fp-del')) {
        collectHomepageSection();
        state.content.homepage.featured_photos.splice(idx, 1);
        renderFeaturedPhotosEditor();
      } else if (e.target.closest('.js-fp-pick')) {
        openMediaPicker((url, caption) => {
          row.querySelector('.js-fp-url').value = url;
          if (!row.querySelector('.js-fp-caption').value && caption) {
            row.querySelector('.js-fp-caption').value = caption;
          }
          row.querySelector('img').src = url;
        });
      }
    });

    document.getElementById('hp-featured-items-list').addEventListener('change', async (e) => {
      const box = e.target.closest('.js-hp-feat-toggle');
      if (!box) return;
      try {
        await api('/api/admin/menu/items', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: box.dataset.id, is_featured: box.checked })
        });
        await reloadMenu();
        await refreshDashboardOnly();
        toast('Updated featured item.');
      } catch (err) {
        toast(err.message, true);
      }
    });

    document.getElementById('btn-add-bio').addEventListener('click', () => {
      collectAboutSection();
      state.content.about.staff_bios.push({ id: `bio_${Date.now()}`, name: '', role: '', bio: '', image_url: '' });
      renderStaffBiosEditor();
    });
    document.getElementById('about-bios-list').addEventListener('click', (e) => {
      const row = e.target.closest('.list-row');
      if (!row) return;
      const idx = Number(row.dataset.idx);
      if (e.target.closest('.js-bio-del')) {
        collectAboutSection();
        state.content.about.staff_bios.splice(idx, 1);
        renderStaffBiosEditor();
      } else if (e.target.closest('.js-bio-pick')) {
        openMediaPicker((url) => { row.querySelector('.js-bio-img').value = url; });
      }
    });

    document.getElementById('btn-add-practical').addEventListener('click', () => {
      collectPagesSection();
      state.content.pages.visit.practical_info.push({ title: '', body: '' });
      renderPracticalInfoEditor();
    });
    document.getElementById('pg-visit-practical-list').addEventListener('click', (e) => {
      const row = e.target.closest('.list-row');
      if (!row || !e.target.closest('.js-pr-del')) return;
      collectPagesSection();
      state.content.pages.visit.practical_info.splice(Number(row.dataset.idx), 1);
      renderPracticalInfoEditor();
    });

    // Menu Categories
    document.getElementById('btn-save-cat').addEventListener('click', async () => {
      try {
        const id = val('cat-edit-id');
        const payload = { id, name: val('cat-name').trim(), description: val('cat-desc').trim(), is_visible: chk('cat-visible') };
        await api('/api/admin/menu/categories', {
          method: id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        val('cat-edit-id', ''); val('cat-name', ''); val('cat-desc', ''); chk('cat-visible', true);
        await reloadMenu();
        await refreshDashboardOnly();
        toast('Menu category saved.');
      } catch (err) { toast(err.message, true); }
    });

    document.getElementById('btn-reset-cat').addEventListener('click', () => {
      val('cat-edit-id', ''); val('cat-name', ''); val('cat-desc', ''); chk('cat-visible', true);
    });

    document.getElementById('menu-categories-list').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('.js-cat-edit');
      const delBtn = e.target.closest('.js-cat-del');
      const moveBtn = e.target.closest('.js-cat-move');
      if (editBtn) {
        const cat = state.categories.find((c) => c.id === editBtn.dataset.id);
        if (!cat) return;
        val('cat-edit-id', cat.id); val('cat-name', cat.name); val('cat-desc', cat.description); chk('cat-visible', cat.is_visible !== 0);
      } else if (delBtn) {
        if (!confirm('Delete this category AND all menu items inside it?')) return;
        await api(`/api/admin/menu/categories?id=${encodeURIComponent(delBtn.dataset.id)}`, { method: 'DELETE' });
        await reloadMenu(); await refreshDashboardOnly(); toast('Category deleted.');
      } else if (moveBtn) {
        const idx = Number(moveBtn.dataset.idx);
        const target = idx + Number(moveBtn.dataset.dir);
        if (target < 0 || target >= state.categories.length) return;
        const copy = [...state.categories];
        const [moved] = copy.splice(idx, 1);
        copy.splice(target, 0, moved);
        await api('/api/admin/menu/categories-reorder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ordered_ids: copy.map((c) => c.id) })
        });
        await reloadMenu(); toast('Category order updated.');
      }
    });

    // Menu Items
    document.getElementById('btn-save-item').addEventListener('click', async () => {
      try {
        const id = val('item-edit-id');
        const checkedLabels = Array.from(document.querySelectorAll('#item-dietary-checks input:checked')).map((c) => c.value);
        const customLabels = val('item-dietary-custom').split(',').map((s) => s.trim()).filter(Boolean);
        const payload = {
          id,
          category_id: val('item-category'),
          name: val('item-name').trim(),
          price: val('item-price').trim(),
          description: val('item-desc').trim(),
          image_url: val('item-image-url').trim(),
          is_available: chk('item-available'),
          is_featured: chk('item-featured'),
          is_special: chk('item-special'),
          special_badge: val('item-special-badge').trim(),
          dietary_labels: [...new Set([...checkedLabels, ...customLabels])]
        };
        await api('/api/admin/menu/items', {
          method: id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        resetItemForm();
        await reloadMenu();
        await refreshDashboardOnly();
        toast('Menu item saved.');
      } catch (err) { toast(err.message, true); }
    });

    document.getElementById('btn-reset-item').addEventListener('click', resetItemForm);
    document.getElementById('menu-filter-category').addEventListener('change', renderFilteredItemsList);
    document.getElementById('menu-search').addEventListener('input', renderFilteredItemsList);

    document.getElementById('menu-items-list').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('.js-item-edit');
      const delBtn = e.target.closest('.js-item-del');
      const availBtn = e.target.closest('.js-item-avail');
      const moveBtn = e.target.closest('.js-item-move');

      if (editBtn) {
        const item = state.items.find((i) => i.id === editBtn.dataset.id);
        if (!item) return;
        val('item-edit-id', item.id);
        val('item-category', item.category_id);
        val('item-name', item.name);
        val('item-price', (item.price_cents / 100).toFixed(2));
        val('item-desc', item.description);
        val('item-image-url', item.image_url);
        document.getElementById('item-image-preview').src = item.image_url || '/assets/images/happs-logo.svg';
        chk('item-available', item.is_available !== 0);
        chk('item-featured', Boolean(item.is_featured));
        chk('item-special', Boolean(item.is_special));
        val('item-special-badge', item.special_badge);

        const known = new Set();
        document.querySelectorAll('#item-dietary-checks input[type="checkbox"]').forEach((box) => {
          known.add(box.value);
          box.checked = (item.dietary_labels || []).includes(box.value);
        });
        val('item-dietary-custom', (item.dietary_labels || []).filter((l) => !known.has(l)).join(', '));
        document.getElementById('item-form-heading').scrollIntoView({ behavior: 'smooth' });
      } else if (availBtn) {
        const item = state.items.find((i) => i.id === availBtn.dataset.id);
        if (!item) return;
        await api('/api/admin/menu/items', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: item.id, is_available: item.is_available === 0 })
        });
        await reloadMenu(); await refreshDashboardOnly(); toast('Item availability updated.');
      } else if (delBtn) {
        if (!confirm('Delete this menu item?')) return;
        await api(`/api/admin/menu/items?id=${encodeURIComponent(delBtn.dataset.id)}`, { method: 'DELETE' });
        await reloadMenu(); await refreshDashboardOnly(); toast('Menu item deleted.');
      } else if (moveBtn) {
        const item = state.items.find((i) => i.id === moveBtn.dataset.id);
        if (!item) return;
        const catItems = state.items.filter((i) => i.category_id === item.category_id);
        const idx = catItems.findIndex((i) => i.id === item.id);
        const target = idx + Number(moveBtn.dataset.dir);
        if (target < 0 || target >= catItems.length) return;
        const [moved] = catItems.splice(idx, 1);
        catItems.splice(target, 0, moved);
        await api('/api/admin/menu/items-reorder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ordered_ids: catItems.map((i) => i.id) })
        });
        await reloadMenu(); toast('Menu item reordered.');
      }
    });

    // Promotions
    document.getElementById('btn-save-promo').addEventListener('click', async () => {
      try {
        const id = val('promo-edit-id');
        const payload = {
          id,
          title: val('promo-title').trim(),
          promo_type: val('promo-type'),
          badge_text: val('promo-badge').trim(),
          price_note: val('promo-price-note').trim(),
          starts_at: val('promo-starts') || null,
          expires_at: val('promo-expires') || null,
          description: val('promo-desc').trim(),
          image_url: val('promo-image-url').trim(),
          is_active: chk('promo-active'),
          show_on_home: chk('promo-home'),
          show_on_menu: chk('promo-menu')
        };
        await api('/api/admin/promotions', {
          method: id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        resetPromoForm();
        await reloadPromotions();
        await refreshDashboardOnly();
        toast('Promotion saved.');
      } catch (err) { toast(err.message, true); }
    });
    document.getElementById('btn-reset-promo').addEventListener('click', resetPromoForm);

    document.getElementById('promotions-list').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('.js-promo-edit');
      const delBtn = e.target.closest('.js-promo-del');
      if (editBtn) {
        const p = state.promotions.find((x) => x.id === editBtn.dataset.id);
        if (!p) return;
        val('promo-edit-id', p.id); val('promo-title', p.title); val('promo-type', p.promo_type);
        val('promo-badge', p.badge_text); val('promo-price-note', p.price_note);
        val('promo-starts', p.starts_at || ''); val('promo-expires', p.expires_at || '');
        val('promo-desc', p.description); val('promo-image-url', p.image_url);
        document.getElementById('promo-image-preview').src = p.image_url || '/assets/images/happs-logo.svg';
        chk('promo-active', p.is_active !== 0); chk('promo-home', p.show_on_home !== 0); chk('promo-menu', p.show_on_menu !== 0);
      } else if (delBtn) {
        if (!confirm('Delete this promotion?')) return;
        await api(`/api/admin/promotions?id=${encodeURIComponent(delBtn.dataset.id)}`, { method: 'DELETE' });
        await reloadPromotions(); await refreshDashboardOnly(); toast('Promotion deleted.');
      }
    });

    // Photos & Media
    document.getElementById('media-upload-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fileInput = document.getElementById('media-file-input');
      const file = fileInput.files?.[0];
      if (!file) return;
      const btn = document.getElementById('btn-upload-media');
      btn.disabled = true;
      btn.textContent = 'Uploading...';
      try {
        await uploadMediaFile(file, {
          title: val('media-upload-title').trim() || file.name,
          caption: val('media-upload-caption').trim(),
          alt_text: val('media-upload-alt').trim(),
          role: val('media-upload-role')
        });
        e.target.reset();
        toast('Image uploaded to Cloudflare R2!');
      } catch (err) {
        toast(err.message, true);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Upload to Media Library';
      }
    });

    document.getElementById('media-filter-role').addEventListener('change', renderMediaGrid);

    document.getElementById('media-grid').addEventListener('click', async (e) => {
      const card = e.target.closest('.media-card');
      if (!card) return;
      const id = card.dataset.id;
      const asset = state.media.find((m) => m.id === id);

      if (e.target.closest('.js-m-save')) {
        await api('/api/admin/media', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id,
            title: card.querySelector('.js-m-title').value.trim(),
            caption: card.querySelector('.js-m-caption').value.trim(),
            alt_text: card.querySelector('.js-m-alt').value.trim(),
            role: card.querySelector('.js-m-role').value
          })
        });
        await reloadMedia(); await refreshDashboardOnly(); toast('Image details saved.');
      } else if (e.target.closest('.js-m-replace')) {
        state.replaceTargetId = id;
        document.getElementById('media-replace-file-input').click();
      } else if (e.target.closest('.js-m-del')) {
        if (!confirm('Permanently delete this image from storage?')) return;
        await api(`/api/admin/media?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
        await reloadMedia(); await refreshDashboardOnly(); toast('Image deleted.');
      } else if (e.target.closest('.js-m-use-logo') && asset) {
        state.content.business.logo_url = asset.url;
        await saveDraftContent('Business Logo');
      } else if (e.target.closest('.js-m-use-hero') && asset) {
        state.content.homepage.hero_image_url = asset.url;
        if (asset.caption) state.content.homepage.hero_image_caption = asset.caption;
        await saveDraftContent('Homepage Hero Photo');
      }
    });

    document.getElementById('media-replace-file-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file || !state.replaceTargetId) return;
      try {
        const fd = new FormData();
        fd.append('id', state.replaceTargetId);
        fd.append('file', file);
        await api('/api/admin/media-replace', { method: 'POST', body: fd });
        await loadAllData();
        toast('Image replaced everywhere!');
      } catch (err) {
        toast(err.message, true);
      } finally {
        e.target.value = '';
        state.replaceTargetId = null;
      }
    });

    // Shared Media Picker Modal
    document.querySelectorAll('.js-pick-media').forEach((btn) => {
      btn.addEventListener('click', () => {
        openMediaPicker((url) => {
          val(btn.dataset.target, url);
          if (btn.dataset.preview) {
            const img = document.getElementById(btn.dataset.preview);
            if (img) img.src = url;
          }
        });
      });
    });

    document.getElementById('media-picker-close').addEventListener('click', () => {
      document.getElementById('media-picker-modal').classList.add('hidden');
    });

    document.getElementById('media-picker-grid').addEventListener('click', (e) => {
      const choice = e.target.closest('.js-picker-choice');
      if (!choice) return;
      if (state.pickerCallback) state.pickerCallback(choice.dataset.url, choice.dataset.caption);
      document.getElementById('media-picker-modal').classList.add('hidden');
    });

    document.getElementById('media-picker-upload').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const asset = await uploadMediaFile(file, { title: file.name, role: 'gallery' });
        if (state.pickerCallback) state.pickerCallback(asset.url, asset.caption);
        document.getElementById('media-picker-modal').classList.add('hidden');
        toast('Image uploaded and selected!');
      } catch (err) {
        toast(err.message, true);
      } finally {
        e.target.value = '';
      }
    });
  }

  async function loadAllData() {
    const [me, dash, contentRes, catsRes, itemsRes, promosRes, mediaRes] = await Promise.all([
      api('/api/auth/me'),
      api('/api/admin/dashboard'),
      api('/api/admin/content'),
      api('/api/admin/menu/categories'),
      api('/api/admin/menu/items'),
      api('/api/admin/promotions'),
      api('/api/admin/media')
    ]);

    state.user = me.user;
    state.dashboard = dash;
    state.content = contentRes.content;
    state.categories = catsRes.categories || [];
    state.items = itemsRes.items || [];
    state.promotions = promosRes.promotions || [];
    state.media = mediaRes.media || [];

    document.getElementById('top-user-name').textContent = state.user.name || state.user.email;
    renderDashboard();
    populateFormsFromContent();
    renderMenuSection();
    renderPromotionsList();
    renderMediaGrid();
  }

  bindEvents();
  loadAllData().catch((err) => {
    console.error(err);
    toast(err.message || 'Failed to load CMS data.', true);
  });
})();
