/* Winter Cool Air-Con Service: website settings */

window.SITE = {
  /* ---- Contact: calls go to the office, WhatsApp goes to the mobile ---- */
  phoneDisplay: "+65 9129 9287",      // office number, shown next to Call buttons
  phoneIntl: "6591299287",            // Call buttons: 65 + number, no spaces
  whatsappNumber: "6590259840",       // WhatsApp link = https://wa.me/ + this number
  whatsappMessage: "Hi, I'd like to book an aircon service.",

  address: "120 Hillview Avenue, #07-01 Kewalram Hillview, Singapore 669594",
  mapQuery: "120 Hillview Avenue, Singapore 669594",
  areaText: "We serve all of Singapore.",
  hoursOn: false,
  hoursText: "",

  /* ---- Banner and promotions ---- */
  banner: { on: false, text: "" },    // thin bar at the very top of every page
  promos: [],                         // [{ title, text, img }]  (section hides when empty)

  /* ---- Website text ---- */
  text: {
    heroTitle: "Price first. Then cold air.",
    heroSub: "Aircon servicing, chemical wash, gas top-up, repair and new installation across Singapore.",
    servicesTitle: "What we do",
    servicesIntro: "One team for servicing, repair and installation.",
    pricesTitle: "Full price list",
    pricesIntro: "Prices are per visit. No contract needed.",
    quoteTitle: "Work out your price, then book",
    quoteIntro: "Pick the service and the number of units. Your booking goes to us on WhatsApp."
  },

  /* ---- Images (real job photos from Winter Cool) ---- */
  heroImg: "assets/img/work/mitsubishi.webp",
  heroAlt: "Mitsubishi Electric wall aircon above a bedroom door",
  services: [
    { name: "Aircon servicing",        text: "Cleaning and checking so your aircon stays cold and quiet.", img: "assets/img/work/panel.webp",     alt: "Aircon inner cover, washed clean" },
    { name: "Chemical wash",           text: "We take the unit apart and wash the coil with chemical.",    img: "assets/img/work/coil-foam.webp", alt: "Aircon coil covered in chemical foam" },
    { name: "Gas top-up",              text: "R22, R410 and R32, when the air is no longer cold.",          img: "",                               alt: "" },
    { name: "Repair and checking",     text: "We find the fault and tell you the price before we fix it.", img: "assets/img/work/bracket.webp",   alt: "Indoor unit taken down, bracket and pipes on the wall" },
    { name: "New aircon installation", text: "Supply and fit a new unit. Ask us for a quote.",              img: "assets/img/work/daikin.webp",    alt: "Daikin wall aircon" }
  ],

  compare: {
    before: "assets/img/work/coil-before.webp",
    after: "assets/img/work/coil-after.webp",
    caption: "Cooling coil, before and after cleaning."
  },

  /* ---- Chemical wash, step by step (three photos) ---- */
  steps: [
    { img: "assets/img/work/cover-off.webp",   title: "Take it apart",        text: "Covers and trays come off and get washed." },
    { img: "assets/img/work/coil-foam.webp",   title: "Chemical on the coil", text: "The foam lifts the dirt out of the coil." },
    { img: "assets/img/work/coil-rinsed.webp", title: "Rinse it clean",       text: "We rinse the coil until the fins are clear." }
  ],

  /* ---- Chemical wash animation (3D, follows the visitor's scroll) ----
     on: false hides the whole section. Keep exactly six steps: the animation matches them. */
  washStory: {
    on: true,
    title: "How a chemical wash works",
    intro: "The unit comes apart, gets washed and dried, then goes back together.",
    note: "Illustration only.",
    cta: "Book a chemical wash",
    message: "Hi, I'd like to book a chemical wash.",
    steps: [
      { title: "Before the wash", text: "Dust and grime build up on the covers, filters, coil and fan." },
      { title: "Taken apart", text: "The covers, filters, drain tray and inner parts come off." },
      { title: "Washed", text: "Chemical foam goes on, then water rinses the dirt away." },
      { title: "Dried", text: "The washed parts are dried before they go back." },
      { title: "Put back", text: "Each part goes back on, in order." },
      { title: "Clean again", text: "Back together, clean and fresh." }
    ]
  },

  /* ---- Our work gallery ---- */
  photos: [
    { src: "assets/img/work/mitsubishi.webp",  caption: "Mitsubishi Electric wall unit" },
    { src: "assets/img/work/coil-rinsed.webp", caption: "Coil after rinsing" },
    { src: "assets/img/work/daikin.webp",      caption: "Daikin wall unit" },
    { src: "assets/img/work/bracket.webp",     caption: "Unit taken down, pipes ready" },
    { src: "assets/img/work/cover-off.webp",   caption: "Parts off for washing" },
    { src: "assets/img/work/panel.webp",       caption: "Inner cover, washed" }
  ],

  /* ---- Prices (numbers only, no $ sign) ----
     { units: 1, price: 50 }                 = 1 unit costs $50 in total
     { units: 3, price: 30, andUp: true }    = 3 units and above, $30 for EACH unit */
  prices: {
    oneTime: {                        // A: normal servicing, no contract
      brands: "Daikin, Mitsubishi, Panasonic",
      rows: [ { units: 1, price: 50 }, { units: 3, price: 30, andUp: true } ]
    },
    contract: {                       // E: leave price empty to show "Ask for a quote"
      price: "",
      note: "1 year, 4 services. Costs less than 4 one-time services."
    },
    other: {                          // D: other brands and models
      rows: [ { units: 1, price: 50 }, { units: 2, price: 40, andUp: true } ],
      note: "Takes more time per unit."
    },
    chem: {                           // B: chemical wash
      time: "1.5 to 2 hours per unit",
      rows: [ { units: 1, price: 150, andUp: true } ],
      note: "Contract customers get a discount."
    },
    gas: [                            // C: gas top-up (lowest and highest)
      { type: "R22",  min: 50,  max: 100 },
      { type: "R410", min: 80,  max: 180 },
      { type: "R32",  min: 130, max: 200 }
    ],
    quoteNote: "Installation, checking and repair: contact us for a quote."
  },

  /* ---- Chinese wording (built-in words are in i18n.js) ---- */
  zh: {}
};
