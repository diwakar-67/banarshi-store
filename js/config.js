/* ------------------------------------------------------------------
   Banarshi Traders - store settings
   Edit this one file to go live. Nothing else needs changing.
   ------------------------------------------------------------------ */
const STORE = {
  name: 'Banarshi Traders',
  tagline: 'Grocery & fresh vegetables, delivered',
  area: 'Varanasi',

  // WhatsApp number that receives orders, with country code and no + or spaces.
  // Example: '919876543210'. Leave it empty until you have the real number -
  // checkout will then show a setup notice instead of opening a broken chat.
  whatsapp: '919984162742',

  // UPI id that receives payments, e.g. 'banarshitraders@okaxis'.
  // Leave empty to hide the UPI option.
  upiId: '',
  upiName: 'Banarshi Traders',

  // Money rules (rupees)
  currency: '\u20b9',
  minOrder: 199,
  deliveryFee: 30,
  freeDeliveryAbove: 5000,

  // Store timings shown in the footer
  timings: '7:00 am - 9:00 pm, all days',
  deliverySlots: [
    'Today, 8 am - 11 am',
    'Today, 11 am - 2 pm',
    'Today, 4 pm - 7 pm',
    'Tomorrow, 8 am - 11 am',
  ],

  build: 'v1.1.0',
};
