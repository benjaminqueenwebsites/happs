(function () {
  'use strict';

  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('is-open', !expanded);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      }
    });
  }

  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setAllText(selector, value) {
    if (value === undefined || value === null) return;
    document.querySelectorAll(selector).forEach((el) => { el.textContent = value; });
  }

  function setAllHref(selector, href) {
    if (!href) return;
    document.querySelectorAll(selector).forEach((el) => { el.setAttribute('href', href); });
  }

  function renderHoursList(listEl, hours) {
    if (!listEl || !Array.isArray(hours)) return;
    listEl.innerHTML = hours
      .map((row) => {
        const right = row.closed
          ? '<span class="hours-closed">Closed</span>'
          : `<span>${escapeHtml(row.open)} – ${escapeHtml(row.close)}</span>`;
        return `<li class="hours-row"><span class="hours-day">escapeHtml(row.day)</span>{right}</li>`;
      })
      .join('');
  }

  function renderPromotionsGrid(container, promotions, contextPage) {
    if (!container) return [];
    const list = (promotions || []).filter((p) =>
      contextPage === 'menu' ? p.show_on_menu !== 0 : p.show_on_home !== 0
    );
    if (list.length === 0) {
      container.innerHTML = '';
      return [];
    }

    const typeLabels = {
      daily_special: 'Daily Special',
      weekly_special: 'Weekly Special',
      seasonal: 'Seasonal',
      limited_time: 'Limited Time',
      holiday: 'Holiday Notice',
      event: 'Upcoming Event'
    };

    container.innerHTML = list
      .map((promo) => {
        const badge = promo.badge_text || typeLabels[promo.promo_type] || 'Special';
        const imgHtml = promo.image_url
          ? `<img src="escapeHtml(promo.imageurl)"alt="{escapeHtml(promo.title)}" loading="lazy">`
          : '';
        const noteHtml = promo.price_note ? `<p class="promo-note">${escapeHtml(promo.price_note)}</p>` : '';
        return `
          <article class="promo-card">
            ${imgHtml}
            <span class="promo-badge">${escapeHtml(badge)}</span>
            <h3 class="promo-title">${escapeHtml(promo.title)}</h3>
            <p class="promo-desc">${escapeHtml(promo.description)}</p>
            ${noteHtml}
          </article>
        `;
      })
      .join('');
    return list;
  }

  window.HappsPublic = {
    escapeHtml,
    setAllText,
    setAllHref,
    renderHoursList,
    renderPromotionsGrid
  };

  function preserveQueryOnInternalLinks(params) {
    const forwarded = new URLSearchParams();
    if (params.get('preview') === '1') forwarded.set('preview', '1');
    if (params.get('site')) forwarded.set('site', params.get('site'));
    const qs = forwarded.toString();
    if (!qs) return;

    document.querySelectorAll('a.js-internal-link').forEach((link) => {
      const base = link.getAttribute('href') || '/';
      if (!base.startsWith('/')) return;
      link.setAttribute('href', `base.split('?')[0]?{qs}`);
    });
  }

  function applyCommonSiteData(bundle) {
    const site = bundle.site;
    const biz = site.business;
    const settings = site.settings;
    const pageKey = document.body.dataset.page || 'home';
    const pageMeta = site.pages?.[pageKey] || {};

    if (bundle.is_preview) {
      const bar = document.getElementById('preview-bar');
      if (bar) bar.classList.remove('hidden');
    }

    if (pageMeta.page_title) document.title = pageMeta.page_title;
    if (pageMeta.meta_description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', pageMeta.meta_description);
    }
    if (settings.favicon_url) {
      const fav = document.getElementById('site-favicon');
      if (fav) fav.setAttribute('href', settings.favicon_url);
    }

    setAllText('.js-business-name', biz.name);
    setAllText('.js-business-tagline', `${biz.tagline || 'Since 1962'} • ${biz.address_line1 || ''}`);
    setAllText('.js-full-address', biz.full_address);
    setAllText('.js-phone-text', biz.phone);
    setAllText('.js-footer-tagline', settings.footer_tagline);

    const cleanDigits = String(biz.phone || '').replace(/[^0-9+]/g, '');
    const phoneHref = biz.phone_href || (cleanDigits ? `tel:${cleanDigits}` : 'tel:+12157396542');
    setAllHref('.js-phone-link', phoneHref);
    setAllHref('.js-order-online', biz.grubhub_url || 'https://www.grubhub.com/');
    setAllHref('.js-directions-link', biz.directions_url);

    document.querySelectorAll('.js-brand-logo').forEach((img) => {
      img.setAttribute('src', biz.logo_url || '/assets/images/happs-logo.svg');
      img.setAttribute('alt', biz.logo_alt || biz.name);
    });

    const footerEmailWrap = document.getElementById('footer-email-wrap');
    const footerEmailLink = document.getElementById('footer-email-link');
    if (footerEmailWrap && footerEmailLink && biz.email) {
      footerEmailLink.textContent = biz.email;
      footerEmailLink.href = `mailto:${biz.email}`;
      footerEmailWrap.classList.remove('hidden');
    }

    const socialWrap = document.getElementById('footer-social-links');
    if (socialWrap && biz.social) {
      const links = [
        ['Instagram', biz.social.instagram],
        ['Facebook', biz.social.facebook],
        ['TikTok', biz.social.tiktok],
        ['Yelp', biz.social.yelp]
      ].filter(([, url]) => Boolean(url && String(url).trim()));

      if (links.length > 0) {
        socialWrap.innerHTML = links
          .map(([label, url]) => `<a href="escapeHtml(url)"target="blank"rel="noopenernoreferrer">{escapeHtml(label)}</a>`)
          .join('');
        socialWrap.classList.remove('hidden');
      } else {
        socialWrap.classList.add('hidden');
      }
    }

    const banner = document.getElementById('announcement-banner');
    const showBanner = settings.announcement_enabled && pageMeta.sections?.announcement_banner !== false;
    if (banner && showBanner && settings.announcement_text) {
      document.getElementById('announcement-text').textContent = settings.announcement_text;
      const linkEl = document.getElementById('announcement-link');
      if (linkEl) {
        const targetUrl = settings.announcement_link_url || biz.grubhub_url;
        if (targetUrl && settings.announcement_link_text) {
          linkEl.textContent = settings.announcement_link_text;
          linkEl.href = targetUrl;
          linkEl.classList.remove('hidden');
        } else {
          linkEl.classList.add('hidden');
        }
      }
      banner.classList.remove('hidden');
    } else if (banner) {
      banner.classList.add('hidden');
    }
  }

  function renderHomePage(bundle) {
    const site = bundle.site;
    const hp = site.homepage;
    const about = site.about;
    const biz = site.business;
    const sections = site.pages?.home?.sections || {};

    const toggleSec = (id, show) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', show === false);
    };

    toggleSec('sec-hero', sections.hero !== false);
    toggleSec('sec-featured-menu', sections.featured_menu !== false);
    toggleSec('sec-family-history', sections.family_history !== false);
    toggleSec('sec-hours-visit', sections.hours_visit !== false);

    setAllText('.js-hero-eyebrow', hp.eyebrow);
    setAllText('.js-hero-headline', hp.headline);
    setAllText('.js-hero-description', hp.description);
    setAllText('.js-cta-order-label', hp.cta_order_text || 'Order Online');
    setAllText('.js-cta-menu-label', hp.cta_menu_text || 'See Full Menu');
    setAllText('.js-cta-directions-label', hp.cta_directions_text || 'Get Directions');
    setAllText('.js-cta-call-label', hp.cta_call_text || 'Call Now');

    const heroSec = document.getElementById('sec-hero');
    if (heroSec && hp.background_image_url) {
      heroSec.style.backgroundImage = `linear-gradient(rgba(250, 246, 238, 0.9), rgba(241, 232, 214, 0.92)), url("${hp.background_image_url}")`;
    }

    const heroPhotoWrap = document.getElementById('hero-photo-wrap');
    const heroPhotoImg = document.getElementById('hero-photo-img');
    const heroEmblemCard = document.getElementById('hero-emblem-card');
    if (heroPhotoWrap && heroPhotoImg && hp.hero_image_url) {
      heroPhotoImg.src = hp.hero_image_url;
      document.getElementById('hero-photo-caption').textContent = hp.hero_image_caption || '';
      heroPhotoWrap.classList.remove('hidden');
      if (heroEmblemCard) heroEmblemCard.classList.add('hidden');
    }

    setAllText('.js-promo-heading', hp.promo_strip_heading);
    const promoGrid = document.getElementById('home-promotions-grid');
    const activeHomePromos = renderPromotionsGrid(promoGrid, bundle.promotions, 'home');
    toggleSec('sec-promotions', sections.promotions !== false && activeHomePromos.length > 0);

    setAllText('.js-featured-heading', hp.featured_menu_heading);
    setAllText('.js-featured-subheading', hp.featured_menu_subheading);
    const featuredGrid = document.getElementById('home-featured-grid');
    if (featuredGrid) {
      const featured = (bundle.items || []).filter((i) => i.is_featured && i.is_available !== 0).slice(0, 6);
      const list = featured.length > 0 ? featured : (bundle.items || []).filter((i) => i.is_available !== 0).slice(0, 4);
      if (list.length === 0) {
        featuredGrid.innerHTML = '<p class="muted">Menu items coming soon.</p>';
      } else {
        featuredGrid.innerHTML = list
          .map((item) => {
            const imgHtml = item.image_url
              ? `<img class="featured-item-photo" src="escapeHtml(item.imageurl)"alt="{escapeHtml(item.name)}" loading="lazy">`
              : '';
            const badges = [];
            if (item.is_special) {
              badges.push(`<span class="badge badge-special">${escapeHtml(item.special_badge || 'Special')}</span>`);
            }
            for (const lbl of item.dietary_labels || []) {
              badges.push(`<span class="badge">${escapeHtml(lbl)}</span>`);
            }
            return `
              <article class="featured-item-card">
                ${imgHtml}
                <div class="featured-item-head">
                  <h3>${escapeHtml(item.name)}</h3>
                  <span class="price-tag">${escapeHtml(item.price_label)}</span>
                </div>
                <p class="item-desc">${escapeHtml(item.description)}</p>
                ${badges.length ? `<div class="badge-row">${badges.join('')}</div>` : ''}
              </article>
            `;
          })
          .join('');
      }
    }

    setAllText('.js-about-eyebrow', about.section_eyebrow);
    setAllText('.js-about-heading', about.section_heading);
    setAllText('.js-about-lead', about.lead_text);
    setAllText('.js-about-story', about.story_text);
    setAllText('.js-about-desc', about.about_us_description);

    const aboutCard = document.getElementById('about-photo-card');
    const aboutImg = document.getElementById('about-photo-img');
    const aboutPlaque = document.getElementById('about-plaque-card');
    if (aboutCard && aboutImg && about.featured_image_url) {
      aboutImg.src = about.featured_image_url;
      document.getElementById('about-photo-caption').textContent = about.featured_image_caption || '';
      aboutCard.classList.remove('hidden');
      if (aboutPlaque) aboutPlaque.classList.add('hidden');
    }

    const staffWrap = document.getElementById('sec-staff-bios');
    const staffGrid = document.getElementById('home-staff-grid');
    const bios = Array.isArray(about.staff_bios) ? about.staff_bios.filter((b) => b.name) : [];
    if (staffWrap && staffGrid && sections.staff_bios !== false && bios.length > 0) {
      staffGrid.innerHTML = bios
        .map((b) => {
          const avatar = b.image_url
            ? `<img src="escapeHtml(b.imageurl)"alt="{escapeHtml(b.name)}" loading="lazy">`
            : '';
          return `
            <article class="staff-card">
              ${avatar}
              <div>
                <h4>${escapeHtml(b.name)}</h4>
                ${b.role ? `<p class="staff-role">${escapeHtml(b.role)}</p>` : ''}
                <p class="staff-bio">${escapeHtml(b.bio || '')}</p>
              </div>
            </article>
          `;
        })
        .join('');
      staffWrap.classList.remove('hidden');
    } else if (staffWrap) {
      staffWrap.classList.add('hidden');
    }

    setAllText('.js-gallery-heading', hp.gallery_heading);
    setAllText('.js-gallery-subheading', hp.gallery_subheading);
    const galleryGrid = document.getElementById('home-gallery-grid');
    const photos = [...(hp.featured_photos || []), ...(bundle.gallery || [])];
    const uniquePhotos = [];
    const seenUrls = new Set();
    for (const p of photos) {
      if (p?.url && !seenUrls.has(p.url)) {
        seenUrls.add(p.url);
        uniquePhotos.push(p);
      }
    }
    if (galleryGrid && sections.gallery !== false && uniquePhotos.length > 0) {
      galleryGrid.innerHTML = uniquePhotos
        .map(
          (p) => `
          <figure class="gallery-card">
            <img src="escapeHtml(p.url)"alt="{escapeHtml(p.alt_text || p.title || "Happ's Luncheonette")}" loading="lazy">
            ${p.caption || p.title ? `<figcaption class="gallery-caption">${escapeHtml(p.caption || p.title)}</figcaption>` : ''}
          </figure>
        `
        )
        .join('');
      toggleSec('sec-gallery', true);
    } else {
      toggleSec('sec-gallery', false);
    }

    renderHoursList(document.getElementById('home-hours-list'), biz.hours);
    const holidayBox = document.getElementById('home-holiday-box');
    if (holidayBox && biz.holiday_hours_enabled && biz.holiday_hours_note) {
      document.getElementById('home-holiday-title').textContent = biz.holiday_hours_title || 'Holiday Schedule';
      document.getElementById('home-holiday-note').textContent = biz.holiday_hours_note;
      holidayBox.classList.remove('hidden');
    }
  }

  function renderUnpublishedScreen(data) {
    const main = document.getElementById('main-content');
    if (!main) return;
    main.innerHTML = `
      <div class="container">
        <div class="unpublished-screen">
          <p class="eyebrow">${escapeHtml(data.business_name || "Happ's Luncheonette")}</p>
          <h1>We'll Be Right Back</h1>
          <p>Our website is temporarily offline for updates. Please visit us at <strong>escapeHtml(data.address||'1862FrankfordAve,Philadelphia,PA19125')</strong>orcallusat<ahref="tel:+12157396542">{escapeHtml(data.phone || '(215) 739-6542')}</a>.</p>
        </div>
      </div>
    `;
  }

  async function initSite() {
    const params = new URLSearchParams(window.location.search);
    preserveQueryOnInternalLinks(params);

    const apiParams = new URLSearchParams();
    if (params.get('preview') === '1') apiParams.set('preview', '1');
    if (params.get('site')) apiParams.set('site', params.get('site'));
    const qs = apiParams.toString();

    try {
      const res = await fetch(`/api/public/site${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
      if (!res.ok) return;
      const bundle = await res.json();

      if (bundle.status === 'unpublished') {
        renderUnpublishedScreen(bundle);
        return;
      }

      window.HappsSiteBundle = bundle;
      applyCommonSiteData(bundle);

      if ((document.body.dataset.page || 'home') === 'home') {
        renderHomePage(bundle);
      }

      window.dispatchEvent(new CustomEvent('happs:siteLoaded', { detail: bundle }));
    } catch (err) {
      console.warn('Could not load dynamic CMS data; displaying default template.', err);
    }
  }

  initSite();
})();
