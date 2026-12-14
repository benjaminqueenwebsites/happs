export function getDefaultSiteContent(businessName = "Happ's Luncheonette") {
  return {
    business: {
      name: businessName,
      tagline: 'Since 1962',
      phone: '(215) 739-6542',
      phone_href: 'tel:+12157396542',
      email: '',
      address_line1: '1862 Frankford Ave',
      address_city_state_zip: 'Philadelphia, PA 19125',
      full_address: '1862 Frankford Ave, Philadelphia, PA 19125',
      logo_url: '/assets/images/happs-logo.svg',
      logo_alt: "Happ's Luncheonette, Since 1962",
      grubhub_url: 'https://www.grubhub.com/',
      directions_url: 'https://www.google.com/maps/dir/?api=1&destination=1862+Frankford+Ave+Philadelphia+PA+19125',
      maps_embed_url: 'https://maps.google.com/maps?q=1862+Frankford+Ave,+Philadelphia,+PA+19125&t=&z=16&ie=UTF8&iwloc=&output=embed',
      hours: [
        { day: 'Tuesday', open: '8:00 AM', close: '3:00 PM', closed: false },
        { day: 'Wednesday', open: '8:00 AM', close: '3:00 PM', closed: false },
        { day: 'Thursday', open: '8:00 AM', close: '3:00 PM', closed: false },
        { day: 'Friday', open: '8:00 AM', close: '3:00 PM', closed: false },
        { day: 'Saturday', open: '8:00 AM', close: '3:00 PM', closed: false },
        { day: 'Sunday', open: '8:00 AM', close: '3:00 PM', closed: false },
        { day: 'Monday', open: '', close: '', closed: true }
      ],
      holiday_hours_enabled: false,
      holiday_hours_title: 'Holiday Schedule',
      holiday_hours_note: '',
      social: { instagram: '', facebook: '', tiktok: '', yelp: '' }
    },
    homepage: {
      eyebrow: '1862 Frankford Ave • Walk-Up Luncheonette • Est. 1962',
      headline: 'Hot Off the Griddle on Frankford Ave Since 1962.',
      description:
        "Happ's Luncheonette is a family-run walk-up luncheonette and takeout lunch counter in Philadelphia serving classic breakfast sandwiches, hand-pressed burgers, cheesesteaks, and hoagies made fresh to order.",
      hero_image_url: '',
      hero_image_caption: 'Serving Fishtown from our Frankford Avenue walk-up window since 1962.',
      background_image_url: '',
      cta_order_text: 'Order Online',
      cta_menu_text: 'See Full Menu',
      cta_directions_text: 'Get Directions',
      cta_call_text: 'Call Now',
      promo_strip_heading: 'Counter Specials & Announcements',
      featured_menu_heading: 'Counter Favorites',
      featured_menu_subheading: 'Made fresh to order at the flat-top every morning and afternoon.',
      gallery_heading: 'At the Lunch Counter',
      gallery_subheading: 'Snapshots from 1862 Frankford Ave, our griddle, and neighborhood regulars.',
      featured_photos: []
    },
    about: {
      section_eyebrow: 'Family History • Est. 1962',
      section_heading: 'Four Generations at the Griddle',
      lead_text:
        'Since 1962, the Happ family has been firing up the flat-top at 1862 Frankford Avenue—serving honest Philadelphia breakfast and lunch to neighbors, tradespeople, and families.',
      story_text:
        "For more than sixty years and four generations, Happ's Luncheonette has remained a neighborhood anchor on Frankford Avenue. While the block around us has evolved, our walk-up window and takeout counter stay true to what made Happ's a staple: fresh eggs cracked to order, seasoned steaks chopped on hot steel, crisp hoagie rolls, and friendly counter service from our family to yours.",
      about_us_description:
        'Family-run walk-up luncheonette and takeout lunch counter open Tuesday through Sunday, 8 AM to 3 PM.',
      featured_image_url: '',
      featured_image_caption: 'Four generations keeping the neighborhood griddle warm since 1962.',
      staff_bios: []
    },
    pages: {
      home: {
        page_title: "Happ's Luncheonette | Walk-Up Breakfast & Lunch Counter Since 1962",
        meta_description:
          "Family-run walk-up luncheonette at 1862 Frankford Ave, Philadelphia, PA 19125. Breakfast sandwiches, burgers, cheesesteaks, and hoagies since 1962.",
        sections: {
          announcement_banner: true,
          hero: true,
          promotions: true,
          featured_menu: true,
          family_history: true,
          staff_bios: true,
          gallery: true,
          hours_visit: true
        }
      },
      menu: {
        page_title: "Menu | Happ's Luncheonette — Philadelphia, PA",
        meta_description:
          "Explore breakfast sandwiches, lunch sandwiches, burgers, cheesesteaks, and hoagies at Happ's Luncheonette on Frankford Ave.",
        hero_eyebrow: 'Made Fresh to Order • Tue–Sun 8 AM–3 PM',
        hero_heading: 'The Luncheonette Menu',
        hero_description:
          'Classic Philadelphia breakfast and lunch prepared fresh at our walk-up griddle. Call (215) 739-6542 or order ahead on Grubhub.',
        hero_image_url: '',
        menu_footer_note:
          'Prices and availability are subject to change. Please let our counter staff know about any food allergies before ordering.',
        sections: {
          announcement_banner: true,
          promotions: true,
          menu_items: true,
          order_cta: true
        }
      },
      visit: {
        page_title: "Visit Us & Hours | Happ's Luncheonette — 1862 Frankford Ave",
        meta_description:
          "Visit Happ's Luncheonette at 1862 Frankford Ave, Philadelphia, PA 19125. Open Tuesday–Sunday 8 AM–3 PM, Closed Monday. Call (215) 739-6542.",
        hero_eyebrow: '1862 Frankford Ave • Philadelphia, PA 19125',
        hero_heading: 'Visit the Walk-Up Counter',
        hero_description:
          'Stop by our Frankford Avenue window for takeout breakfast and lunch, call ahead, or order online through Grubhub.',
        hero_image_url: '',
        directions_note:
          "Conveniently located on Frankford Avenue in Philadelphia's Fishtown neighborhood.",
        practical_info: [],
        sections: {
          announcement_banner: true,
          hours_card: true,
          map: true,
          practical_info: true,
          order_cta: true
        }
      }
    },
    settings: {
      announcement_enabled: false,
      announcement_text: '',
      announcement_link_text: 'Order Online',
      announcement_link_url: '',
      favicon_url: '/assets/images/happs-logo.svg',
      footer_tagline: 'Four generations at the griddle. Proudly serving Philadelphia since 1962.'
    }
  };
}

export function mergeWithDefaults(partial, businessName) {
  const base = getDefaultSiteContent(businessName);
  const src = partial && typeof partial === 'object' ? partial : {};
  return {
    business: {
      ...base.business,
      ...(src.business || {}),
      social: { ...base.business.social, ...(src.business?.social || {}) },
      hours: Array.isArray(src.business?.hours) && src.business.hours.length === 7
        ? src.business.hours
        : base.business.hours
    },
    homepage: {
      ...base.homepage,
      ...(src.homepage || {}),
      featured_photos: Array.isArray(src.homepage?.featured_photos)
        ? src.homepage.featured_photos
        : base.homepage.featured_photos
    },
    about: {
      ...base.about,
      ...(src.about || {}),
      staff_bios: Array.isArray(src.about?.staff_bios)
        ? src.about.staff_bios
        : base.about.staff_bios
    },
    pages: {
      home: {
        ...base.pages.home,
        ...(src.pages?.home || {}),
        sections: { ...base.pages.home.sections, ...(src.pages?.home?.sections || {}) }
      },
      menu: {
        ...base.pages.menu,
        ...(src.pages?.menu || {}),
        sections: { ...base.pages.menu.sections, ...(src.pages?.menu?.sections || {}) }
      },
      visit: {
        ...base.pages.visit,
        ...(src.pages?.visit || {}),
        practical_info: Array.isArray(src.pages?.visit?.practical_info)
          ? src.pages.visit.practical_info
          : base.pages.visit.practical_info,
        sections: { ...base.pages.visit.sections, ...(src.pages?.visit?.sections || {}) }
      }
    },
    settings: {
      ...base.settings,
      ...(src.settings || {})
    }
  };
}
