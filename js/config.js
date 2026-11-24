/* =====================================================================
   Winter Cool Air-Con Service: website settings
   ---------------------------------------------------------------------
   The ONE file to edit. Change the text, save, refresh the page.
   Keep the quotes " " and commas exactly as they are.

   Anything that still says XXXXXXXX, ___, "Service name", "Area 1",
   "Problem 5" etc. is a BLANK waiting for the owner. Blanks show with a
   dashed underline on the page; the underline disappears once you
   type the real value.
   ===================================================================== */

// WhatsApp number: 8 digits, no spaces, no +65.   Example: "91234567"
// Used by every WhatsApp button and by the enquiry form.
var WHATSAPP_NUMBER = "XXXXXXXX";

window.SITE = {
  phoneDisplay: "9025 9840",
  phoneIntl: "6590259840",           // call button: country code + number

  hours: "Mon-Sun: __:__ to __:__",  // e.g. "Mon-Sat: 9:00am to 6:00pm"

  address: "120 Hillview Avenue, #07-01 Kewalram Hillview, Singapore 669594",
  mapQuery: "120 Hillview Avenue #07-01 Kewalram Hillview Singapore 669594",

  // Problems in the enquiry dropdown (6 slots). zh = Chinese label (optional).
  problems: [
    { en: "Not cold enough", zh: "不够冷" },
    { en: "Leaking",         zh: "漏水" },
    { en: "Noisy",           zh: "有噪音" },
    { en: "Needs servicing", zh: "需要保养" },
    { en: "Problem 5" },
    { en: "Problem 6" }
  ],

  // 6 service cards. img = file in assets/img/
  services: [
    { name: "Service name", text: "Short description", img: "p1.webp", alt: "Wall-mounted aircon indoor unit" },
    { name: "Service name", text: "Short description", img: "p2.webp", alt: "Aircon indoor unit on a wood panel wall" },
    { name: "Service name", text: "Short description", img: "p4.webp", alt: "Aircon outdoor unit against a teal wall" },
    { name: "Service name", text: "Short description", img: "p5.webp", alt: "White split aircon indoor unit" },
    { name: "Service name", text: "Short description", img: "p6.webp", alt: "Aircon outdoor unit on a wall" },
    { name: "Service name", text: "Short description", img: "p7.webp", alt: "Aircon outdoor unit with a large fan" }
  ],

  // Prices
  prices: [
    { service: "Service", from: "From $___" },
    { service: "Service", from: "From $___" },
    { service: "Service", from: "From $___" },
    { service: "Service", from: "From $___" }
  ],

  // Areas served
  areas: ["Area 1", "Area 2", "Area 3", "Area 4", "Area 5", "Area 6"],

  // Real customer reviews, only with the owner's OK. { name: "Mei", text: "..." }
  reviews: []
};
