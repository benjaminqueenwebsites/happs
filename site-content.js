window.SITE_CONTENT = {
  business: {
    name: "Happ's Luncheonette",
    shortName: "Happ's",
    tagline: "Walk-Up Luncheonette & Takeout Lunch Counter",
    neighborhood: "Fishtown, Philadelphia",
    streetAddress: "1862 Frankford Ave",
    cityStateZip: "Philadelphia, PA 19125",
    fullAddress: "1862 Frankford Ave, Fishtown, Philadelphia, PA 19125",
    phoneDisplay: "(215) 739-6542",
    phoneHref: "tel:+12157396542",
    grubhubUrl:
      "https://www.grubhub.com/search?orderMethod=pickup&locationMode=PICKUP&queryText=Happ%27s%20Luncheonette%201862%20Frankford%20Ave%20Philadelphia",
    orderButtonLabel: "Order Online",
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=1862+Frankford+Ave+Philadelphia+PA+19125",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=1862%20Frankford%20Ave,%20Philadelphia,%20PA%2019125&t=&z=16&ie=UTF8&iwloc=&output=embed",
    hoursSummary: "Tue–Sun, 8:00 AM – 3:00 PM · Closed Monday",
    schedule: [
      { day: "Monday", hours: "Closed", isClosed: true, dayIndex: 1 },
      { day: "Tuesday", hours: "8:00 AM – 3:00 PM", isClosed: false, dayIndex: 2 },
      { day: "Wednesday", hours: "8:00 AM – 3:00 PM", isClosed: false, dayIndex: 3 },
      { day: "Thursday", hours: "8:00 AM – 3:00 PM", isClosed: false, dayIndex: 4 },
      { day: "Friday", hours: "8:00 AM – 3:00 PM", isClosed: false, dayIndex: 5 },
      { day: "Saturday", hours: "8:00 AM – 3:00 PM", isClosed: false, dayIndex: 6 },
      { day: "Sunday", hours: "8:00 AM – 3:00 PM", isClosed: false, dayIndex: 0 }
    ]
  },
  socials: [
    { platform: "Instagram", url: "https://www.instagram.com/", enabled: false },
    { platform: "Facebook", url: "https://www.facebook.com/", enabled: false }
  ],
  home: {
    eyebrow: "FISHTOWN WALK-UP COUNTER · 1862 FRANKFORD AVE",
    headline: "HOT OFF THE GRIDDLE. WALK UP TO THE WINDOW.",
    subheadline:
      "A family-run walk-up luncheonette and takeout lunch counter at 1862 Frankford Ave in Fishtown. Breakfast and lunch sandwiches cooked to order Tuesday through Sunday.",
    favorites: [
      {
        name: "Bacon, Egg & Cheese",
        price: "$9.00",
        description: "Choice of bread.",
        image: "assets/images/fav-breakfast.svg",
        imageAlt: "Illustrated plate for Bacon, Egg and Cheese Sandwich (photo placeholder)",
        badge: "Popular"
      },
      {
        name: "Hot Sausage, Egg & Cheese",
        price: "$10.00",
        description: "Choice of bread.",
        image: "assets/images/fav-sausage.svg",
        imageAlt: "Illustrated plate for Hot Sausage, Egg and Cheese Sandwich (photo placeholder)",
        badge: "Popular"
      },
      {
        name: "Ham & Cheese Club",
        price: "$9.00",
        description: "White or wheat toast with bacon or turkey bacon, lettuce, and tomato.",
        image: "assets/images/fav-lunch.svg",
        imageAlt: "Illustrated plate for Ham and Cheese Club Sandwich (photo placeholder)",
        badge: "Lunch"
      }
    ],
    story: {
      eyebrow: "OUR STORY · FISHTOWN, PHILADELPHIA",
      headline: "Four Generations at the Griddle",
      pullQuote:
        "Walk up to 1862 Frankford Ave, order at the window, or send a pickup order ahead on Grubhub.",
      paragraphs: [
        "Happ's Luncheonette is a family-run walk-up luncheonette and takeout lunch counter located at 1862 Frankford Ave in Fishtown, Philadelphia.",
        "Open Tuesday through Sunday from 8:00 AM to 3:00 PM (closed Monday), the counter serves breakfast sandwiches, grilled classics, and lunch clubs made to order for neighbors and commuters."
      ]
    }
  },
  menu: {
    categories: [
      {
        id: "breakfast",
        title: "Breakfast Sandwiches",
        subtitle: "Choice of bread · Cooked to order",
        emptyNotice: "",
        items: [
          { name: "Egg & Cheese Sandwich", price: "$7.00", description: "Choice of bread.", popular: true },
          { name: "Egg White & Cheese Sandwich", price: "$9.00", description: "Choice of bread." },
          { name: "Sausage, Egg & Cheese Sandwich", price: "$9.00", description: "Choice of bread." },
          { name: "Bacon, Egg & Cheese Sandwich", price: "$9.00", description: "Choice of bread.", popular: true },
          { name: "Turkey Bacon, Egg & Cheese Sandwich", price: "$9.00", description: "Choice of bread." },
          { name: "Ham, Egg & Cheese Sandwich", price: "$9.00", description: "Choice of bread." },
          { name: "Hot Sausage, Egg & Cheese Sandwich", price: "$10.00", description: "Choice of bread.", popular: true },
          { name: "Steak, Egg & Cheese Sandwich", price: "$10.00", description: "Choice of bread." },
          { name: "Chicken, Egg & Cheese Sandwich", price: "$10.00", description: "Choice of bread." },
          { name: "Egg & Cheese Burger", price: "$10.00", description: "Burger patty, egg, and cheese on a bun." },
          { name: "Muffin", price: "$3.00", description: "Corn or blueberry." },
          { name: "Extra Turkey Bacon or Bacon", price: "$3.00", description: "Add extra slices of bacon or turkey bacon." }
        ]
      },
      {
        id: "lunch",
        title: "Lunch Sandwiches",
        subtitle: "Lunch counter classics",
        emptyNotice: "",
        items: [
          { name: "Grilled Cheese", price: "$5.00", description: "Choose a toast." },
          { name: "Grilled Ham & Cheese", price: "$9.00", description: "Choice of bread." },
          { name: "TB.L.T.", price: "$9.00", description: "Turkey bacon, choice of bread." },
          { name: "Hot Sausage & Cheese", price: "$9.00", description: "Choice of bread." },
          { name: "Ham & Cheese", price: "$8.00", description: "White or wheat, cheese, lettuce, tomato, onion." },
          { name: "Ham & Cheese Club", price: "$9.00", description: "White or wheat toast with bacon or turkey bacon, lettuce, and tomato." },
          { name: "Tuna", price: "$8.00", description: "White or wheat toast, cheese, lettuce, tomato." },
          { name: "Tuna Cheese Club", price: "$9.00", description: "White or wheat, lettuce, tomato, bacon or turkey bacon." }
        ]
      },
      {
        id: "burgers",
        title: "Burgers",
        subtitle: "Available at the walk-up counter",
        emptyNotice:
          "Burger varieties and prices are not yet published on this page. Ask at the walk-up window at 1862 Frankford Ave, call (215) 739-6542, or check Happ's Grubhub page for current availability.",
        items: []
      },
      {
        id: "steaks",
        title: "Steaks",
        subtitle: "Available at the walk-up counter",
        emptyNotice:
          "Steak sandwich varieties and prices are not yet published on this page. Ask at the walk-up window at 1862 Frankford Ave, call (215) 739-6542, or check Happ's Grubhub page for current availability.",
        items: []
      },
      {
        id: "hoagies",
        title: "Hoagies",
        subtitle: "Available at the walk-up counter",
        emptyNotice:
          "Hoagie varieties and prices are not yet published on this page. Ask at the walk-up window at 1862 Frankford Ave, call (215) 739-6542, or check Happ's Grubhub page for current availability.",
        items: []
      }
    ]
  },
  visit: {
    practicalNotes: [
      {
        title: "Walk-Up Window & Takeout",
        body: "Happ's Luncheonette is a walk-up luncheonette and takeout lunch counter at 1862 Frankford Ave. Place your order right at the window."
      },
      {
        title: "Order Ahead on Grubhub",
        body: "Click any Order Online button on this site to open Happ's Grubhub page in a new tab for pickup orders. This website does not take payments directly."
      },
      {
        title: "Call the Counter",
        body: "Have a question about today's board or bread choices? Call (215) 739-6542 during open hours (Tuesday–Sunday, 8:00 AM–3:00 PM)."
      },
      {
        title: "Entrance & Accessibility",
        body: "Please call (215) 739-6542 before visiting if you need details on step-free entrance access."
      }
    ]
  }
};
