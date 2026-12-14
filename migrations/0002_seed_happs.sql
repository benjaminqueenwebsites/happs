-- Migration 0002: Seed Happ's Luncheonette initial business, menu, promotions, and published baseline

INSERT OR IGNORE INTO businesses (
  id, slug, name, site_status, has_draft_changes, last_published_at, last_published_by
) VALUES (
  'biz_happs',
  'happs',
  'Happ''s Luncheonette',
  'published',
  0,
  datetime('now'),
  'Initial Seed'
);

INSERT OR IGNORE INTO menu_categories (id, business_id, name, slug, description, sort_order, is_visible) VALUES
  ('cat_breakfast', 'biz_happs', 'Breakfast Sandwiches', 'breakfast-sandwiches', 'Cracked fresh on the flat-top every morning from 8 AM.', 1, 1),
  ('cat_lunch', 'biz_happs', 'Lunch Sandwiches', 'lunch-sandwiches', 'Classic deli and hot griddle sandwiches built the neighborhood way.', 2, 1),
  ('cat_burgers', 'biz_happs', 'Burgers', 'burgers', 'Hand-pressed beef patties seared on our seasoned 1962 griddle.', 3, 1),
  ('cat_steaks', 'biz_happs', 'Steaks & Hoagies', 'steaks-and-hoagies', 'Served on fresh Philadelphia bakery rolls with your choice of toppings.', 4, 1);

INSERT OR IGNORE INTO menu_items (
  id, business_id, category_id, name, description, price_cents, price_label, dietary_labels, is_available, is_featured, is_special, special_badge, sort_order
) VALUES
  ('item_bec', 'biz_happs', 'cat_breakfast', 'Bacon, Egg & Cheese', 'Crisp smoky bacon, two griddle-fried eggs, and melted American cheese on a toasted roll or Kaiser.', 650, '$6.50', '["House Favorite"]', 1, 1, 0, '', 1),
  ('item_porkroll', 'biz_happs', 'cat_breakfast', 'Pork Roll, Egg & Cheese', 'Thick-cut grilled Taylor pork roll with two farm eggs and American cheese on a fresh roll.', 675, '$6.75', '["House Favorite"]', 1, 1, 0, '', 2),
  ('item_sausage_ec', 'biz_happs', 'cat_breakfast', 'Sausage, Egg & Cheese', 'Savory breakfast sausage patty, fried eggs, and melted cheese on your choice of roll or toast.', 650, '$6.50', '[]', 1, 0, 0, '', 3),
  ('item_scrapple_ec', 'biz_happs', 'cat_breakfast', 'Scrapple, Egg & Cheese', 'Philadelphia classic crispy-edged scrapple with two eggs and cheese on a warm roll.', 675, '$6.75', '[]', 1, 0, 0, '', 4),
  ('item_egg_cheese', 'biz_happs', 'cat_breakfast', 'Egg & Cheese Classic', 'Two fresh eggs folded on the griddle with melted American cheese on a toasted roll.', 525, '$5.25', '["Vegetarian"]', 1, 0, 0, '', 5),
  ('item_blt', 'biz_happs', 'cat_lunch', 'Classic Triple-Decker BLT', 'Crisp bacon, ripe sliced tomato, shredded lettuce, and mayo on toasted white or rye.', 825, '$8.25', '[]', 1, 0, 0, '', 1),
  ('item_tuna_melt', 'biz_happs', 'cat_lunch', 'Griddled Tuna Melt', 'House-made tuna salad grilled golden on rye bread with melted Swiss or American cheese.', 895, '$8.95', '[]', 1, 0, 0, '', 2),
  ('item_turkey_club', 'biz_happs', 'cat_lunch', 'Frankford Turkey Club', 'Oven-roasted turkey breast, crisp bacon, lettuce, tomato, and mayo stacked on three slices of toast.', 1025, '$10.25', '["House Favorite"]', 1, 1, 0, '', 3),
  ('item_grilled_cheese', 'biz_happs', 'cat_lunch', 'Luncheonette Grilled Cheese', 'Double American and sharp cheddar melted between buttered thick-cut bread.', 575, '$5.75', '["Vegetarian"]', 1, 0, 0, '', 4),
  ('item_happs_burger', 'biz_happs', 'cat_burgers', 'Happ''s Double Griddle Burger', 'Two seared beef patties, melted American cheese, grilled onions, pickles, and house sauce on a toasted bun.', 1050, '$10.50', '["House Favorite"]', 1, 1, 0, '', 1),
  ('item_classic_cheeseburger', 'biz_happs', 'cat_burgers', 'Classic Cheeseburger', 'Quarter-pound flat-top burger with American cheese, lettuce, tomato, and raw or fried onions.', 825, '$8.25', '[]', 1, 0, 0, '', 2),
  ('item_bacon_burger', 'biz_happs', 'cat_burgers', 'Bacon Cheeseburger', 'Seasoned griddle beef patty topped with crispy bacon, melted cheddar, lettuce, tomato, and pickles.', 975, '$9.75', '[]', 1, 0, 0, '', 3),
  ('item_cheesesteak', 'biz_happs', 'cat_steaks', 'Philadelphia Cheesesteak', 'Thinly sliced ribeye chopped on the flat-top with melted American, provolone, or Whiz and fried onions.', 1195, '$11.95', '["House Favorite"]', 1, 1, 0, '', 1),
  ('item_chicken_steak', 'biz_happs', 'cat_steaks', 'Buffalo Chicken Cheesesteak', 'Chopped grilled chicken breast tossed in tangy Buffalo sauce with melted provolone on an Amaroso-style roll.', 1150, '$11.50', '["Spicy"]', 1, 0, 0, '', 2),
  ('item_italian_hoagie', 'biz_happs', 'cat_steaks', 'Old-School Italian Hoagie', 'Genoa salami, capicola, mortadella, and sharp provolone with shredded lettuce, tomato, onion, oregano, and oil.', 1075, '$10.75', '["House Favorite"]', 1, 1, 0, '', 3),
  ('item_tuna_hoagie', 'biz_happs', 'cat_steaks', 'Fresh Tuna Hoagie', 'House-prepared tuna salad piled onto a seeded or plain roll with crisp lettuce, tomato, and onions.', 975, '$9.75', '[]', 1, 0, 0, '', 4);

INSERT OR IGNORE INTO promotions (
  id, business_id, title, promo_type, description, badge_text, price_note, is_active, show_on_home, show_on_menu, sort_order
) VALUES (
  'promo_morning_combo',
  'biz_happs',
  'Early Bird Griddle Special',
  'daily_special',
  'Pair any classic Bacon, Egg & Cheese or Pork Roll, Egg & Cheese with a hot coffee from 8 AM to 10:30 AM.',
  'Daily Morning Special',
  'Served 8:00 AM – 10:30 AM',
  1,
  1,
  1,
  1
);

INSERT OR IGNORE INTO site_documents (id, business_id, doc_key, content_json, updated_by)
VALUES (
  'doc_happs_draft',
  'biz_happs',
  'draft',
  '{
    "business": {
      "name": "Happ''s Luncheonette",
      "tagline": "Since 1962",
      "phone": "(215) 739-6542",
      "phone_href": "tel:+12157396542",
      "email": "",
      "address_line1": "1862 Frankford Ave",
      "address_city_state_zip": "Philadelphia, PA 19125",
      "full_address": "1862 Frankford Ave, Philadelphia, PA 19125",
      "logo_url": "/assets/images/happs-logo.svg",
      "logo_alt": "Happ''s Luncheonette, Since 1962",
      "grubhub_url": "https://www.grubhub.com/",
      "directions_url": "https://www.google.com/maps/dir/?api=1&destination=1862+Frankford+Ave+Philadelphia+PA+19125",
      "maps_embed_url": "https://maps.google.com/maps?q=1862+Frankford+Ave,+Philadelphia,+PA+19125&t=&z=16&ie=UTF8&iwloc=&output=embed",
      "hours": [
        {"day":"Tuesday","open":"8:00 AM","close":"3:00 PM","closed":false},
        {"day":"Wednesday","open":"8:00 AM","close":"3:00 PM","closed":false},
        {"day":"Thursday","open":"8:00 AM","close":"3:00 PM","closed":false},
        {"day":"Friday","open":"8:00 AM","close":"3:00 PM","closed":false},
        {"day":"Saturday","open":"8:00 AM","close":"3:00 PM","closed":false},
        {"day":"Sunday","open":"8:00 AM","close":"3:00 PM","closed":false},
        {"day":"Monday","open":"","close":"","closed":true}
      ],
      "holiday_hours_enabled": false,
      "holiday_hours_title": "Holiday Schedule",
      "holiday_hours_note": "",
      "social": {"instagram":"","facebook":"","tiktok":"","yelp":""}
    },
    "homepage": {
      "eyebrow": "1862 Frankford Ave • Walk-Up Luncheonette • Est. 1962",
      "headline": "Hot Off the Griddle on Frankford Ave Since 1962.",
      "description": "Happ''s Luncheonette is a family-run walk-up luncheonette and takeout lunch counter in Philadelphia serving classic breakfast sandwiches, hand-pressed burgers, cheesesteaks, and hoagies made fresh to order.",
      "hero_image_url": "",
      "hero_image_caption": "Serving Fishtown from our Frankford Avenue walk-up window since 1962.",
      "background_image_url": "",
      "cta_order_text": "Order Online",
      "cta_menu_text": "See Full Menu",
      "cta_directions_text": "Get Directions",
      "cta_call_text": "Call Now",
      "promo_strip_heading": "Counter Specials & Announcements",
      "featured_menu_heading": "Counter Favorites",
      "featured_menu_subheading": "Made fresh to order at the flat-top every morning and afternoon.",
      "gallery_heading": "At the Lunch Counter",
      "gallery_subheading": "Snapshots from 1862 Frankford Ave, our griddle, and neighborhood regulars.",
      "featured_photos": []
    },
    "about": {
      "section_eyebrow": "Family History • Est. 1962",
      "section_heading": "Four Generations at the Griddle",
      "lead_text": "Since 1962, the Happ family has been firing up the flat-top at 1862 Frankford Avenue—serving honest Philadelphia breakfast and lunch to neighbors, tradespeople, and families.",
      "story_text": "For more than sixty years and four generations, Happ''s Luncheonette has remained a neighborhood anchor on Frankford Avenue. While the block around us has evolved, our walk-up window and takeout counter stay true to what made Happ''s a staple: fresh eggs cracked to order, seasoned steaks chopped on hot steel, crisp hoagie rolls, and friendly counter service from our family to yours.",
      "about_us_description": "Family-run walk-up luncheonette and takeout lunch counter open Tuesday through Sunday, 8 AM to 3 PM.",
      "featured_image_url": "",
      "featured_image_caption": "Four generations keeping the neighborhood griddle warm since 1962.",
      "staff_bios": [
        {
          "id": "bio_happ_family",
          "name": "The Happ Family",
          "role": "Four Generations of Owners & Griddle Cooks",
          "bio": "Proudly carrying on our family''s 1962 Philadelphia luncheonette tradition every Tuesday through Sunday.",
          "image_url": ""
        }
      ]
    },
    "pages": {
      "home": {
        "page_title": "Happ''s Luncheonette | Walk-Up Breakfast & Lunch Counter Since 1962",
        "meta_description": "Family-run walk-up luncheonette at 1862 Frankford Ave, Philadelphia, PA 19125. Breakfast sandwiches, burgers, cheesesteaks, and hoagies since 1962. Open Tue–Sun 8 AM–3 PM.",
        "sections": {
          "announcement_banner": true,
          "hero": true,
          "promotions": true,
          "featured_menu": true,
          "family_history": true,
          "staff_bios": true,
          "gallery": true,
          "hours_visit": true
        }
      },
      "menu": {
        "page_title": "Menu | Happ''s Luncheonette — Philadelphia, PA",
        "meta_description": "Explore breakfast sandwiches, lunch sandwiches, burgers, cheesesteaks, and hoagies at Happ''s Luncheonette on Frankford Ave.",
        "hero_eyebrow": "Made Fresh to Order • Tue–Sun 8 AM–3 PM",
        "hero_heading": "The Luncheonette Menu",
        "hero_description": "Classic Philadelphia breakfast and lunch prepared fresh at our walk-up griddle. Call (215) 739-6542 or order ahead on Grubhub.",
        "hero_image_url": "",
        "menu_footer_note": "Prices and availability are subject to change. Please let our counter staff know about any food allergies before ordering.",
        "sections": {
          "announcement_banner": true,
          "promotions": true,
          "menu_items": true,
          "order_cta": true
        }
      },
      "visit": {
        "page_title": "Visit Us & Hours | Happ''s Luncheonette — 1862 Frankford Ave",
        "meta_description": "Visit Happ''s Luncheonette at 1862 Frankford Ave, Philadelphia, PA 19125. Open Tuesday–Sunday 8 AM–3 PM, Closed Monday. Call (215) 739-6542.",
        "hero_eyebrow": "1862 Frankford Ave • Philadelphia, PA 19125",
        "hero_heading": "Visit the Walk-Up Counter",
        "hero_description": "Stop by our Frankford Avenue window for takeout breakfast and lunch, call ahead, or order online through Grubhub.",
        "hero_image_url": "",
        "directions_note": "Conveniently located on Frankford Avenue in Philadelphia''s Fishtown neighborhood, minutes from the Berks and Girard Market-Frankford Line stations.",
        "practical_info": [
          {
            "title": "Walk-Up Window & Takeout",
            "body": "Happ''s Luncheonette is a traditional walk-up luncheonette and takeout lunch counter built for fast, friendly neighborhood service."
          },
          {
            "title": "Order Ahead via Grubhub",
            "body": "Skip the wait by ordering ahead through our official Grubhub page for quick pickup or local delivery."
          },
          {
            "title": "Directions & Parking",
            "body": "Street parking is available along Frankford Ave and adjacent blocks. Easy transit access via SEPTA Market-Frankford Line (Berks or Girard) and Bus Routes 5 & 15."
          },
          {
            "title": "Call-In Takeout",
            "body": "Call us directly at (215) 739-6542 during business hours (Tuesday–Sunday, 8 AM–3 PM) to place a pickup order."
          }
        ],
        "sections": {
          "announcement_banner": true,
          "hours_card": true,
          "map": true,
          "practical_info": true,
          "order_cta": true
        }
      }
    },
    "settings": {
      "announcement_enabled": false,
      "announcement_text": "Open Tuesday – Sunday, 8 AM to 3 PM! Walk up to 1862 Frankford Ave or order ahead on Grubhub.",
      "announcement_link_text": "Order Online",
      "announcement_link_url": "",
      "favicon_url": "/assets/images/happs-logo.svg",
      "footer_tagline": "Four generations at the griddle. Proudly serving Philadelphia since 1962."
    }
  }',
  'Initial Seed'
);

INSERT OR IGNORE INTO site_documents (id, business_id, doc_key, content_json, updated_by)
VALUES (
  'doc_happs_published',
  'biz_happs',
  'published',
  '{
    "site": {
      "business": {
        "name": "Happ''s Luncheonette",
        "tagline": "Since 1962",
        "phone": "(215) 739-6542",
        "phone_href": "tel:+12157396542",
        "email": "",
        "address_line1": "1862 Frankford Ave",
        "address_city_state_zip": "Philadelphia, PA 19125",
        "full_address": "1862 Frankford Ave, Philadelphia, PA 19125",
        "logo_url": "/assets/images/happs-logo.svg",
        "logo_alt": "Happ''s Luncheonette, Since 1962",
        "grubhub_url": "https://www.grubhub.com/",
        "directions_url": "https://www.google.com/maps/dir/?api=1&destination=1862+Frankford+Ave+Philadelphia+PA+19125",
        "maps_embed_url": "https://maps.google.com/maps?q=1862+Frankford+Ave,+Philadelphia,+PA+19125&t=&z=16&ie=UTF8&iwloc=&output=embed",
        "hours": [
          {"day":"Tuesday","open":"8:00 AM","close":"3:00 PM","closed":false},
          {"day":"Wednesday","open":"8:00 AM","close":"3:00 PM","closed":false},
          {"day":"Thursday","open":"8:00 AM","close":"3:00 PM","closed":false},
          {"day":"Friday","open":"8:00 AM","close":"3:00 PM","closed":false},
          {"day":"Saturday","open":"8:00 AM","close":"3:00 PM","closed":false},
          {"day":"Sunday","open":"8:00 AM","close":"3:00 PM","closed":false},
          {"day":"Monday","open":"","close":"","closed":true}
        ],
        "holiday_hours_enabled": false,
        "holiday_hours_title": "Holiday Schedule",
        "holiday_hours_note": "",
        "social": {"instagram":"","facebook":"","tiktok":"","yelp":""}
      },
      "homepage": {
        "eyebrow": "1862 Frankford Ave • Walk-Up Luncheonette • Est. 1962",
        "headline": "Hot Off the Griddle on Frankford Ave Since 1962.",
        "description": "Happ''s Luncheonette is a family-run walk-up luncheonette and takeout lunch counter in Philadelphia serving classic breakfast sandwiches, hand-pressed burgers, cheesesteaks, and hoagies made fresh to order.",
        "hero_image_url": "",
        "hero_image_caption": "Serving Fishtown from our Frankford Avenue walk-up window since 1962.",
        "background_image_url": "",
        "cta_order_text": "Order Online",
        "cta_menu_text": "See Full Menu",
        "cta_directions_text": "Get Directions",
        "cta_call_text": "Call Now",
        "promo_strip_heading": "Counter Specials & Announcements",
        "featured_menu_heading": "Counter Favorites",
        "featured_menu_subheading": "Made fresh to order at the flat-top every morning and afternoon.",
        "gallery_heading": "At the Lunch Counter",
        "gallery_subheading": "Snapshots from 1862 Frankford Ave, our griddle, and neighborhood regulars.",
        "featured_photos": []
      },
      "about": {
        "section_eyebrow": "Family History • Est. 1962",
        "section_heading": "Four Generations at the Griddle",
        "lead_text": "Since 1962, the Happ family has been firing up the flat-top at 1862 Frankford Avenue—serving honest Philadelphia breakfast and lunch to neighbors, tradespeople, and families.",
        "story_text": "For more than sixty years and four generations, Happ''s Luncheonette has remained a neighborhood anchor on Frankford Avenue. While the block around us has evolved, our walk-up window and takeout counter stay true to what made Happ''s a staple: fresh eggs cracked to order, seasoned steaks chopped on hot steel, crisp hoagie rolls, and friendly counter service from our family to yours.",
        "about_us_description": "Family-run walk-up luncheonette and takeout lunch counter open Tuesday through Sunday, 8 AM to 3 PM.",
        "featured_image_url": "",
        "featured_image_caption": "Four generations keeping the neighborhood griddle warm since 1962.",
        "staff_bios": [
          {
            "id": "bio_happ_family",
            "name": "The Happ Family",
            "role": "Four Generations of Owners & Griddle Cooks",
            "bio": "Proudly carrying on our family''s 1962 Philadelphia luncheonette tradition every Tuesday through Sunday.",
            "image_url": ""
          }
        ]
      },
      "pages": {
        "home": {
          "page_title": "Happ''s Luncheonette | Walk-Up Breakfast & Lunch Counter Since 1962",
          "meta_description": "Family-run walk-up luncheonette at 1862 Frankford Ave, Philadelphia, PA 19125. Breakfast sandwiches, burgers, cheesesteaks, and hoagies since 1962. Open Tue–Sun 8 AM–3 PM.",
          "sections": {
            "announcement_banner": true,
            "hero": true,
            "promotions": true,
            "featured_menu": true,
            "family_history": true,
            "staff_bios": true,
            "gallery": true,
            "hours_visit": true
          }
        },
        "menu": {
          "page_title": "Menu | Happ''s Luncheonette — Philadelphia, PA",
          "meta_description": "Explore breakfast sandwiches, lunch sandwiches, burgers, cheesesteaks, and hoagies at Happ''s Luncheonette on Frankford Ave.",
          "hero_eyebrow": "Made Fresh to Order • Tue–Sun 8 AM–3 PM",
          "hero_heading": "The Luncheonette Menu",
          "hero_description": "Classic Philadelphia breakfast and lunch prepared fresh at our walk-up griddle. Call (215) 739-6542 or order ahead on Grubhub.",
          "hero_image_url": "",
          "menu_footer_note": "Prices and availability are subject to change. Please let our counter staff know about any food allergies before ordering.",
          "sections": {
            "announcement_banner": true,
            "promotions": true,
            "menu_items": true,
            "order_cta": true
          }
        },
        "visit": {
          "page_title": "Visit Us & Hours | Happ''s Luncheonette — 1862 Frankford Ave",
          "meta_description": "Visit Happ''s Luncheonette at 1862 Frankford Ave, Philadelphia, PA 19125. Open Tuesday–Sunday 8 AM–3 PM, Closed Monday. Call (215) 739-6542.",
          "hero_eyebrow": "1862 Frankford Ave • Philadelphia, PA 19125",
          "hero_heading": "Visit the Walk-Up Counter",
          "hero_description": "Stop by our Frankford Avenue window for takeout breakfast and lunch, call ahead, or order online through Grubhub.",
          "hero_image_url": "",
          "directions_note": "Conveniently located on Frankford Avenue in Philadelphia''s Fishtown neighborhood, minutes from the Berks and Girard Market-Frankford Line stations.",
          "practical_info": [
            {
              "title": "Walk-Up Window & Takeout",
              "body": "Happ''s Luncheonette is a traditional walk-up luncheonette and takeout lunch counter built for fast, friendly neighborhood service."
            },
            {
              "title": "Order Ahead via Grubhub",
              "body": "Skip the wait by ordering ahead through our official Grubhub page for quick pickup or local delivery."
            },
            {
              "title": "Directions & Parking",
              "body": "Street parking is available along Frankford Ave and adjacent blocks. Easy transit access via SEPTA Market-Frankford Line (Berks or Girard) and Bus Routes 5 & 15."
            },
            {
              "title": "Call-In Takeout",
              "body": "Call us directly at (215) 739-6542 during business hours (Tuesday–Sunday, 8 AM–3 PM) to place a pickup order."
            }
          ],
          "sections": {
            "announcement_banner": true,
            "hours_card": true,
            "map": true,
            "practical_info": true,
            "order_cta": true
          }
        }
      },
      "settings": {
        "announcement_enabled": false,
        "announcement_text": "Open Tuesday – Sunday, 8 AM to 3 PM! Walk up to 1862 Frankford Ave or order ahead on Grubhub.",
        "announcement_link_text": "Order Online",
        "announcement_link_url": "",
        "favicon_url": "/assets/images/happs-logo.svg",
        "footer_tagline": "Four generations at the griddle. Proudly serving Philadelphia since 1962."
      }
    },
    "categories": [
      {"id":"cat_breakfast","name":"Breakfast Sandwiches","slug":"breakfast-sandwiches","description":"Cracked fresh on the flat-top every morning from 8 AM.","sort_order":1,"is_visible":1},
      {"id":"cat_lunch","name":"Lunch Sandwiches","slug":"lunch-sandwiches","description":"Classic deli and hot griddle sandwiches built the neighborhood way.","sort_order":2,"is_visible":1},
      {"id":"cat_burgers","name":"Burgers","slug":"burgers","description":"Hand-pressed beef patties seared on our seasoned 1962 griddle.","sort_order":3,"is_visible":1},
      {"id":"cat_steaks","name":"Steaks & Hoagies","slug":"steaks-and-hoagies","description":"Served on fresh Philadelphia bakery rolls with your choice of toppings.","sort_order":4,"is_visible":1}
    ],
    "items": [
      {"id":"item_bec","category_id":"cat_breakfast","name":"Bacon, Egg & Cheese","description":"Crisp smoky bacon, two griddle-fried eggs, and melted American cheese on a toasted roll or Kaiser.","price_cents":650,"price_label":"$6.50","image_url":"","dietary_labels":["House Favorite"],"is_available":1,"is_featured":1,"is_special":0,"special_badge":"","sort_order":1},
      {"id":"item_porkroll","category_id":"cat_breakfast","name":"Pork Roll, Egg & Cheese","description":"Thick-cut grilled Taylor pork roll with two farm eggs and American cheese on a fresh roll.","price_cents":675,"price_label":"$6.75","image_url":"","dietary_labels":["House Favorite"],"is_available":1,"is_featured":1,"is_special":0,"special_badge":"","sort_order":2},
      {"id":"item_sausage_ec","category_id":"cat_breakfast","name":"Sausage, Egg & Cheese","description":"Savory breakfast sausage patty, fried eggs, and melted cheese on your choice of roll or toast.","price_cents":650,"price_label":"$6.50","image_url":"","dietary_labels":[],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":3},
      {"id":"item_scrapple_ec","category_id":"cat_breakfast","name":"Scrapple, Egg & Cheese","description":"Philadelphia classic crispy-edged scrapple with two eggs and cheese on a warm roll.","price_cents":675,"price_label":"$6.75","image_url":"","dietary_labels":[],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":4},
      {"id":"item_egg_cheese","category_id":"cat_breakfast","name":"Egg & Cheese Classic","description":"Two fresh eggs folded on the griddle with melted American cheese on a toasted roll.","price_cents":525,"price_label":"$5.25","image_url":"","dietary_labels":["Vegetarian"],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":5},
      {"id":"item_blt","category_id":"cat_lunch","name":"Classic Triple-Decker BLT","description":"Crisp bacon, ripe sliced tomato, shredded lettuce, and mayo on toasted white or rye.","price_cents":825,"price_label":"$8.25","image_url":"","dietary_labels":[],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":1},
      {"id":"item_tuna_melt","category_id":"cat_lunch","name":"Griddled Tuna Melt","description":"House-made tuna salad grilled golden on rye bread with melted Swiss or American cheese.","price_cents":895,"price_label":"$8.95","image_url":"","dietary_labels":[],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":2},
      {"id":"item_turkey_club","category_id":"cat_lunch","name":"Frankford Turkey Club","description":"Oven-roasted turkey breast, crisp bacon, lettuce, tomato, and mayo stacked on three slices of toast.","price_cents":1025,"price_label":"$10.25","image_url":"","dietary_labels":["House Favorite"],"is_available":1,"is_featured":1,"is_special":0,"special_badge":"","sort_order":3},
      {"id":"item_grilled_cheese","category_id":"cat_lunch","name":"Luncheonette Grilled Cheese","description":"Double American and sharp cheddar melted between buttered thick-cut bread.","price_cents":575,"price_label":"$5.75","image_url":"","dietary_labels":["Vegetarian"],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":4},
      {"id":"item_happs_burger","category_id":"cat_burgers","name":"Happ''s Double Griddle Burger","description":"Two seared beef patties, melted American cheese, grilled onions, pickles, and house sauce on a toasted bun.","price_cents":1050,"price_label":"$10.50","image_url":"","dietary_labels":["House Favorite"],"is_available":1,"is_featured":1,"is_special":0,"special_badge":"","sort_order":1},
      {"id":"item_classic_cheeseburger","category_id":"cat_burgers","name":"Classic Cheeseburger","description":"Quarter-pound flat-top burger with American cheese, lettuce, tomato, and raw or fried onions.","price_cents":825,"price_label":"$8.25","image_url":"","dietary_labels":[],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":2},
      {"id":"item_bacon_burger","category_id":"cat_burgers","name":"Bacon Cheeseburger","description":"Seasoned griddle beef patty topped with crispy bacon, melted cheddar, lettuce, tomato, and pickles.","price_cents":975,"price_label":"$9.75","image_url":"","dietary_labels":[],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":3},
      {"id":"item_cheesesteak","category_id":"cat_steaks","name":"Philadelphia Cheesesteak","description":"Thinly sliced ribeye chopped on the flat-top with melted American, provolone, or Whiz and fried onions.","price_cents":1195,"price_label":"$11.95","image_url":"","dietary_labels":["House Favorite"],"is_available":1,"is_featured":1,"is_special":0,"special_badge":"","sort_order":1},
      {"id":"item_chicken_steak","category_id":"cat_steaks","name":"Buffalo Chicken Cheesesteak","description":"Chopped grilled chicken breast tossed in tangy Buffalo sauce with melted provolone on an Amaroso-style roll.","price_cents":1150,"price_label":"$11.50","image_url":"","dietary_labels":["Spicy"],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":2},
      {"id":"item_italian_hoagie","category_id":"cat_steaks","name":"Old-School Italian Hoagie","description":"Genoa salami, capicola, mortadella, and sharp provolone with shredded lettuce, tomato, onion, oregano, and oil.","price_cents":1075,"price_label":"$10.75","image_url":"","dietary_labels":["House Favorite"],"is_available":1,"is_featured":1,"is_special":0,"special_badge":"","sort_order":3},
      {"id":"item_tuna_hoagie","category_id":"cat_steaks","name":"Fresh Tuna Hoagie","description":"House-prepared tuna salad piled onto a seeded or plain roll with crisp lettuce, tomato, and onions.","price_cents":975,"price_label":"$9.75","image_url":"","dietary_labels":[],"is_available":1,"is_featured":0,"is_special":0,"special_badge":"","sort_order":4}
    ],
    "promotions": [
      {
        "id": "promo_morning_combo",
        "title": "Early Bird Griddle Special",
        "promo_type": "daily_special",
        "description": "Pair any classic Bacon, Egg & Cheese or Pork Roll, Egg & Cheese with a hot coffee from 8 AM to 10:30 AM.",
        "badge_text": "Daily Morning Special",
        "price_note": "Served 8:00 AM – 10:30 AM",
        "image_url": "",
        "starts_at": null,
        "expires_at": null,
        "is_active": 1,
        "show_on_home": 1,
        "show_on_menu": 1,
        "sort_order": 1
      }
    ],
    "gallery": []
  }',
  'Initial Seed'
);

INSERT OR IGNORE INTO audit_logs (id, business_id, user_name, action, section, summary)
VALUES ('audit_seed_1', 'biz_happs', 'System', 'publish', 'Publishing', 'Initial Happ''s Luncheonette website published.');
