(function () {
  "use strict";
  const SITE_CONTENT = window.SITE_CONTENT;
  if (!SITE_CONTENT) return;

  function syncStickyHeaderHeight() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    document.documentElement.style.setProperty("--header-height", `${header.offsetHeight}px`);
  }

  function getPhillyStatus() {
    try {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
      });
      const parts = Object.fromEntries(formatter.formatToParts(now).map((p) => [p.type, p.value]));
      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const dayIndex = dayMap[parts.weekday];
      const totalMinutes = (Number(parts.hour) % 24) * 60 + Number(parts.minute);

      if (dayIndex === 1) return { isOpen: false, text: "Closed Mondays · Opens Tue 8:00 AM", dayIndex };
      if (totalMinutes >= 480 && totalMinutes < 900) return { isOpen: true, text: "Open Now · Today until 3:00 PM", dayIndex };
      if (totalMinutes < 480) return { isOpen: false, text: "Closed Now · Opens Today at 8:00 AM", dayIndex };
      return {
        isOpen: false,
        text: dayIndex === 0 ? "Closed Now · Opens Tue 8:00 AM" : "Closed Now · Opens Tomorrow 8:00 AM",
        dayIndex
      };
    } catch {
      return { isOpen: false, text: SITE_CONTENT.business.hoursSummary, dayIndex: -1 };
    }
  }

  function hydrateGlobalElements() {
    const { business, socials } = SITE_CONTENT;
    document.querySelectorAll("[data-grubhub-link]").forEach((el) => {
      el.setAttribute("href", business.grubhubUrl);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });
    document.querySelectorAll("[data-phone-link]").forEach((el) => el.setAttribute("href", business.phoneHref));
    document.querySelectorAll("[data-directions-link]").forEach((el) => {
      el.setAttribute("href", business.directionsUrl);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });

    const status = getPhillyStatus();
    const statusTextEl = document.querySelector("[data-live-status]");
    const statusDotEl = document.querySelector("[data-status-dot]");
    if (statusTextEl) statusTextEl.textContent = status.text;
    if (statusDotEl) statusDotEl.classList.add(status.isOpen ? "is-open" : "is-closed");

    const socialList = document.querySelector("[data-social-links]");
    if (socialList) {
      const activeSocials = socials.filter((s) => s.enabled);
      if (activeSocials.length > 0) {
        socialList.innerHTML = activeSocials
          .map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.platform} ↗</a></li>`)
          .join("");
      } else {
        socialList.remove();
      }
    }

    const yearEl = document.querySelector("[data-year]");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  function setupMobileNav() {
    const toggleBtn = document.querySelector("[data-menu-toggle]");
    const navDrawer = document.querySelector("[data-nav-drawer]");
    if (!toggleBtn || !navDrawer) return;
    const setOpen = (open) => {
      navDrawer.classList.toggle("is-open", open);
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.textContent = open ? "Close ✕" : "Menu ☰";
    };
    toggleBtn.addEventListener("click", () => setOpen(!navDrawer.classList.contains("is-open")));
    navDrawer.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navDrawer.classList.contains("is-open")) {
        setOpen(false);
        toggleBtn.focus();
      }
    });
  }

  function hydrateHomePage() {
    const favContainer = document.querySelector("[data-favorites-grid]");
    if (favContainer) {
      favContainer.innerHTML = SITE_CONTENT.home.favorites
        .map(
          (item) => `
        <article class="plate-card">
          <div class="plate-media">
            <img src="${item.image}" alt="${item.imageAlt}" width="800" height="600" loading="lazy" />
            <span class="plate-stamp">${item.badge}</span>
          </div>
          <div class="plate-body">
            <div class="plate-meta">
              <h3 class="plate-title">${item.name}</h3>
              <span class="plate-price">${item.price}</span>
            </div>
            <p class="plate-desc">${item.description}</p>
          </div>
        </article>`
        )
        .join("");
    }

    const storyContainer = document.querySelector("[data-story-section]");
    if (storyContainer) {
      const { eyebrow, headline, pullQuote, paragraphs } = SITE_CONTENT.home.story;
      const eyebrowEl = storyContainer.querySelector("[data-story-eyebrow]");
      const headlineEl = storyContainer.querySelector("[data-story-headline]");
      const quoteEl = storyContainer.querySelector("[data-story-quote]");
      const bodyEl = storyContainer.querySelector("[data-story-body]");
      if (eyebrowEl) eyebrowEl.textContent = eyebrow;
      if (headlineEl) headlineEl.textContent = headline;
      if (quoteEl) quoteEl.textContent = pullQuote;
      if (bodyEl) bodyEl.innerHTML = paragraphs.map((p) => `<p>${p}</p>`).join("");
    }
  }

  function hydrateMenuPage() {
    const menuContainer = document.querySelector("[data-menu-sections]");
    if (!menuContainer) return;
    const filterButtons = document.querySelectorAll("[data-filter-cat]");
    const searchInput = document.querySelector("[data-menu-search]");
    let activeCategory = "all";
    let searchTerm = "";

    const renderMenu = () => {
      const query = searchTerm.trim().toLowerCase();
      const visibleCategories = SITE_CONTENT.menu.categories
        .filter((cat) => activeCategory === "all" || cat.id === activeCategory)
        .map((cat) => ({
          ...cat,
          items: cat.items.filter(
            (item) => !query || item.name.toLowerCase().includes(query) || item.description.toLowerCase().includes(query)
          )
        }))
        .filter((cat) => cat.items.length > 0 || (!query && Boolean(cat.emptyNotice)));

      if (visibleCategories.length === 0) {
        menuContainer.innerHTML = `
          <div class="menu-empty">
            <p>No menu items matched "${searchTerm.replace(/"/g, "&quot;")}".</p>
            <button type="button" class="btn btn-outline btn-sm" data-reset-filter>Show Full Menu</button>
          </div>`;
        menuContainer.querySelector("[data-reset-filter]")?.addEventListener("click", () => {
          activeCategory = "all";
          searchTerm = "";
          if (searchInput) searchInput.value = "";
          filterButtons.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.filterCat === "all")));
          renderMenu();
        });
        return;
      }

      menuContainer.innerHTML = visibleCategories
        .map((cat) => {
          const itemsMarkup =
            cat.items.length > 0
              ? `<div class="menu-items-grid">${cat.items
                  .map(
                    (item) => `
                  <article class="menu-item">
                    <div class="menu-item-row">
                      <span class="menu-item-name">${item.name}${item.popular ? `<span class="popular-tag">Popular</span>` : ""}</span>
                      <span class="menu-item-dots" aria-hidden="true"></span>
                      <span class="menu-item-price">${item.price}</span>
                    </div>
                    <p class="menu-item-desc">${item.description}</p>
                  </article>`
                  )
                  .join("")}</div>`
              : `<div class="board-notice">
                  <p>${cat.emptyNotice}</p>
                  <div class="cta-row">
                    <a class="btn btn-red btn-sm" href="${SITE_CONTENT.business.grubhubUrl}" target="_blank" rel="noopener noreferrer">Check Grubhub ↗</a>
                    <a class="btn btn-outline btn-sm" href="${SITE_CONTENT.business.phoneHref}">Call ${SITE_CONTENT.business.phoneDisplay}</a>
                  </div>
                </div>`;
          return `
            <section class="menu-board" id="${cat.id}" aria-labelledby="heading-${cat.id}">
              <div class="menu-board-header">
                <h2 class="menu-board-title" id="heading-${cat.id}">${cat.title}</h2>
                <span class="menu-board-sub">${cat.subtitle}</span>
              </div>
              ${itemsMarkup}
            </section>`;
        })
        .join("");
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.filterCat || "all";
        filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        renderMenu();
      });
    });
    searchInput?.addEventListener("input", (e) => {
      searchTerm = e.target.value;
      renderMenu();
    });
    renderMenu();
  }

  function hydrateVisitPage() {
    const hoursBody = document.querySelector("[data-hours-table]");
    const status = getPhillyStatus();
    if (hoursBody) {
      hoursBody.innerHTML = SITE_CONTENT.business.schedule
        .map((row) => {
          const isToday = row.dayIndex === status.dayIndex;
          return `<tr class="${isToday ? "is-today" : ""} ${row.isClosed ? "is-closed" : ""}"><td>${row.day}${isToday ? " (Today)" : ""}</td><td>${row.hours}</td></tr>`;
        })
        .join("");
    }
    const mapIframe = document.querySelector("[data-map-embed]");
    if (mapIframe) mapIframe.setAttribute("src", SITE_CONTENT.business.mapEmbedUrl);

    const notesGrid = document.querySelector("[data-notes-grid]");
    if (notesGrid) {
      notesGrid.innerHTML = SITE_CONTENT.visit.practicalNotes
        .map((note) => `<article class="note-card"><h3>${note.title}</h3><p>${note.body}</p></article>`)
        .join("");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncStickyHeaderHeight();
    window.addEventListener("resize", syncStickyHeaderHeight);
    hydrateGlobalElements();
    setupMobileNav();
    hydrateHomePage();
    hydrateMenuPage();
    hydrateVisitPage();
  });
})();
