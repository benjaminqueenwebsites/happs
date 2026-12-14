(function () {
  'use strict';

  function renderVisitPage(bundle) {
    const { escapeHtml, setAllText, renderHoursList } = window.HappsPublic;
    const site = bundle.site;
    const biz = site.business;
    const visitPage = site.pages?.visit || {};
    const sections = visitPage.sections || {};

    setAllText('.js-visit-eyebrow', visitPage.hero_eyebrow);
    setAllText('.js-visit-heading', visitPage.hero_heading);
    setAllText('.js-visit-description', visitPage.hero_description);
    setAllText('.js-directions-note', visitPage.directions_note);

    const heroWrap = document.getElementById('visit-hero-photo-wrap');
    const heroImg = document.getElementById('visit-hero-photo-img');
    if (heroWrap && heroImg && visitPage.hero_image_url) {
      heroImg.src = visitPage.hero_image_url;
      heroWrap.classList.remove('hidden');
    }

    const hoursSec = document.getElementById('sec-visit-hours');
    if (hoursSec) hoursSec.classList.toggle('hidden', sections.hours_card === false);

    const mapSec = document.getElementById('sec-visit-map');
    if (mapSec) mapSec.classList.toggle('hidden', sections.map === false);

    const ctaSec = document.getElementById('sec-visit-cta');
    if (ctaSec) ctaSec.classList.toggle('hidden', sections.order_cta === false);

    const emailWrap = document.getElementById('visit-email-wrap');
    const emailLink = document.getElementById('visit-email-link');
    if (emailWrap && emailLink && biz.email) {
      emailLink.textContent = biz.email;
      emailLink.href = `mailto:${biz.email}`;
      emailWrap.classList.remove('hidden');
    }

    renderHoursList(document.getElementById('visit-hours-list'), biz.hours);

    const holidayBox = document.getElementById('visit-holiday-box');
    if (holidayBox && biz.holiday_hours_enabled && biz.holiday_hours_note) {
      document.getElementById('visit-holiday-title').textContent = biz.holiday_hours_title || 'Holiday Schedule';
      document.getElementById('visit-holiday-note').textContent = biz.holiday_hours_note;
      holidayBox.classList.remove('hidden');
    } else if (holidayBox) {
      holidayBox.classList.add('hidden');
    }

    const mapIframe = document.getElementById('google-map-iframe');
    if (mapIframe && biz.maps_embed_url) {
      mapIframe.src = biz.maps_embed_url;
    }

    const practicalSec = document.getElementById('sec-visit-practical');
    const practicalGrid = document.getElementById('visit-practical-grid');
    const cards = Array.isArray(visitPage.practical_info) ? visitPage.practical_info.filter((c) => c.title || c.body) : [];
    if (practicalSec && practicalGrid) {
      if (sections.practical_info === false || cards.length === 0) {
        practicalSec.classList.add('hidden');
      } else {
        practicalSec.classList.remove('hidden');
        practicalGrid.innerHTML = cards
          .map(
            (card) => `
            <article class="practical-card">
              <h3>${escapeHtml(card.title)}</h3>
              <p>${escapeHtml(card.body)}</p>
            </article>
          `
          )
          .join('');
      }
    }
  }

  if (window.HappsSiteBundle) {
    renderVisitPage(window.HappsSiteBundle);
  }
  window.addEventListener('happs:siteLoaded', (e) => renderVisitPage(e.detail));
})();
