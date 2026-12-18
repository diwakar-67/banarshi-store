/* ------------------------------------------------------------------
   Banarshi Traders - product catalogue
   step: how much the quantity changes per tap (0.5 = half kilo)
   tag : 'fresh' shows a green "Fresh today" badge, 'offer' a red one
   ------------------------------------------------------------------ */
const CATEGORIES = [
  { id: 'all',     name: 'All',            emoji: '\u{1F6D2}' },
  { id: 'veg',     name: 'Vegetables',     emoji: '\u{1F966}' },
  { id: 'fruit',   name: 'Fruits',         emoji: '\u{1F34E}' },
  { id: 'staples', name: 'Atta, Rice, Dal', emoji: '\u{1F35A}' },
  { id: 'dairy',   name: 'Dairy & Eggs',   emoji: '\u{1F95B}' },
  { id: 'masala',  name: 'Masala & Spices', emoji: '\u{1F336}\uFE0F' },
  { id: 'snacks',  name: 'Snacks & Tea',   emoji: '\u{1F375}' },
  { id: 'home',    name: 'Household',      emoji: '\u{1F9F4}' },
];

const PRODUCTS = [
  /* ---------------- Fresh vegetables ---------------- */
  { id: 'v01', name: 'Potato',        hindi: 'Aloo',        cat: 'veg', unit: 'kg',    step: 0.5, price: 30,  mrp: 36,  emoji: '\u{1F954}', tag: 'fresh' },
  { id: 'v02', name: 'Onion',         hindi: 'Pyaz',        cat: 'veg', unit: 'kg',    step: 0.5, price: 34,  mrp: 40,  emoji: '\u{1F9C5}', tag: 'fresh' },
  { id: 'v03', name: 'Tomato',        hindi: 'Tamatar',     cat: 'veg', unit: 'kg',    step: 0.5, price: 42,  mrp: 55,  emoji: '\u{1F345}', tag: 'fresh' },
  { id: 'v04', name: 'Cauliflower',   hindi: 'Gobhi',       cat: 'veg', unit: 'pc',    step: 1,   price: 32,  mrp: 40,  emoji: '\u{1F966}', tag: 'fresh' },
  { id: 'v05', name: 'Cabbage',       hindi: 'Patta Gobhi', cat: 'veg', unit: 'pc',    step: 1,   price: 26,  mrp: 30,  emoji: '\u{1F96C}', tag: 'fresh' },
  { id: 'v06', name: 'Green Peas',    hindi: 'Matar',       cat: 'veg', unit: 'kg',    step: 0.25, price: 85, mrp: 100, emoji: '\u{1FADB}', tag: 'fresh' },
  { id: 'v07', name: 'Brinjal',       hindi: 'Baingan',     cat: 'veg', unit: 'kg',    step: 0.5, price: 40,  mrp: 48,  emoji: '\u{1F346}', tag: 'fresh' },
  { id: 'v08', name: 'Lady Finger',   hindi: 'Bhindi',      cat: 'veg', unit: 'kg',    step: 0.5, price: 52,  mrp: 60,  emoji: '\u{1F966}', tag: 'fresh' },
  { id: 'v09', name: 'Bottle Gourd',  hindi: 'Lauki',       cat: 'veg', unit: 'pc',    step: 1,   price: 30,  mrp: 35,  emoji: '\u{1F952}', tag: 'fresh' },
  { id: 'v10', name: 'Carrot',        hindi: 'Gajar',       cat: 'veg', unit: 'kg',    step: 0.5, price: 46,  mrp: 55,  emoji: '\u{1F955}', tag: 'fresh' },
  { id: 'v11', name: 'Spinach',       hindi: 'Palak',       cat: 'veg', unit: 'bunch', step: 1,   price: 20,  mrp: 25,  emoji: '\u{1F96C}', tag: 'fresh' },
  { id: 'v12', name: 'Coriander',     hindi: 'Dhaniya',     cat: 'veg', unit: 'bunch', step: 1,   price: 15,  mrp: 20,  emoji: '\u{1F33F}', tag: 'fresh' },
  { id: 'v13', name: 'Green Chilli',  hindi: 'Hari Mirch',  cat: 'veg', unit: 'kg',    step: 0.25, price: 60, mrp: 70,  emoji: '\u{1F336}\uFE0F', tag: 'fresh' },
  { id: 'v14', name: 'Ginger',        hindi: 'Adrak',       cat: 'veg', unit: 'kg',    step: 0.25, price: 120, mrp: 140, emoji: '\u{1F9C4}', tag: 'fresh' },
  { id: 'v15', name: 'Garlic',        hindi: 'Lehsun',      cat: 'veg', unit: 'kg',    step: 0.25, price: 140, mrp: 160, emoji: '\u{1F9C4}', tag: 'fresh' },
  { id: 'v16', name: 'Cucumber',      hindi: 'Kheera',      cat: 'veg', unit: 'kg',    step: 0.5, price: 36,  mrp: 45,  emoji: '\u{1F952}', tag: 'fresh' },
  { id: 'v17', name: 'Capsicum',      hindi: 'Shimla Mirch', cat: 'veg', unit: 'kg',   step: 0.5, price: 62,  mrp: 75,  emoji: '\u{1FAD1}', tag: 'fresh' },
  { id: 'v18', name: 'Pumpkin',       hindi: 'Kaddu',       cat: 'veg', unit: 'kg',    step: 0.5, price: 30,  mrp: 36,  emoji: '\u{1F383}', tag: 'fresh' },
  { id: 'v19', name: 'Radish',        hindi: 'Mooli',       cat: 'veg', unit: 'kg',    step: 0.5, price: 28,  mrp: 34,  emoji: '\u{1F96C}', tag: 'fresh' },
  { id: 'v20', name: 'French Beans',  hindi: 'Fansi',       cat: 'veg', unit: 'kg',    step: 0.25, price: 72, mrp: 85,  emoji: '\u{1FAD8}', tag: 'fresh' },

  /* ---------------- Fruits ---------------- */
  { id: 'f01', name: 'Banana',        hindi: 'Kela',        cat: 'fruit', unit: 'dozen', step: 1, price: 50, mrp: 60, emoji: '\u{1F34C}', tag: 'fresh' },
  { id: 'f02', name: 'Apple',         hindi: 'Seb',         cat: 'fruit', unit: 'kg',    step: 0.5, price: 165, mrp: 190, emoji: '\u{1F34E}', tag: 'fresh' },
  { id: 'f03', name: 'Orange',        hindi: 'Santra',      cat: 'fruit', unit: 'kg',    step: 0.5, price: 90,  mrp: 105, emoji: '\u{1F34A}', tag: 'fresh' },
  { id: 'f04', name: 'Papaya',        hindi: 'Papita',      cat: 'fruit', unit: 'pc',    step: 1, price: 48, mrp: 55, emoji: '\u{1F965}', tag: 'fresh' },
  { id: 'f05', name: 'Lemon',         hindi: 'Nimbu',       cat: 'fruit', unit: '4 pc',  step: 1, price: 30, mrp: 36, emoji: '\u{1F34B}', tag: 'fresh' },
  { id: 'f06', name: 'Pomegranate',   hindi: 'Anar',        cat: 'fruit', unit: 'kg',    step: 0.5, price: 135, mrp: 160, emoji: '\u{1F34E}', tag: 'fresh' },
  { id: 'f07', name: 'Guava',         hindi: 'Amrood',      cat: 'fruit', unit: 'kg',    step: 0.5, price: 60,  mrp: 70, emoji: '\u{1F350}', tag: 'fresh' },

  /* ---------------- Atta, rice, dal ---------------- */
  { id: 's01', name: 'Chakki Fresh Atta',      hindi: 'Aata',       cat: 'staples', unit: '5 kg', step: 1, price: 215, mrp: 240, emoji: '\u{1F33E}' },
  { id: 's02', name: 'Basmati Rice',           hindi: 'Basmati Chawal', cat: 'staples', unit: '5 kg', step: 1, price: 520, mrp: 580, emoji: '\u{1F35A}' },
  { id: 's03', name: 'Sona Masoori Rice',      hindi: 'Chawal',     cat: 'staples', unit: '5 kg', step: 1, price: 340, mrp: 380, emoji: '\u{1F35A}' },
  { id: 's04', name: 'Toor Dal',               hindi: 'Arhar Dal',  cat: 'staples', unit: 'kg', step: 0.5, price: 168, mrp: 185, emoji: '\u{1FAD8}' },
  { id: 's05', name: 'Moong Dal',              hindi: 'Moong Dal',  cat: 'staples', unit: 'kg', step: 0.5, price: 142, mrp: 155, emoji: '\u{1FAD8}' },
  { id: 's06', name: 'Chana Dal',              hindi: 'Chana Dal',  cat: 'staples', unit: 'kg', step: 0.5, price: 110, mrp: 125, emoji: '\u{1FAD8}' },
  { id: 's07', name: 'Rajma',                  hindi: 'Rajma',      cat: 'staples', unit: 'kg', step: 0.5, price: 152, mrp: 170, emoji: '\u{1FAD8}' },
  { id: 's08', name: 'Sugar',                  hindi: 'Cheeni',     cat: 'staples', unit: 'kg', step: 1, price: 48, mrp: 52, emoji: '\u{1F36C}' },
  { id: 's09', name: 'Iodised Salt',           hindi: 'Namak',      cat: 'staples', unit: 'kg', step: 1, price: 25, mrp: 28, emoji: '\u{1F9C2}' },
  { id: 's10', name: 'Mustard Oil',            hindi: 'Sarson Tel', cat: 'staples', unit: '1 L', step: 1, price: 155, mrp: 170, emoji: '\u{1F6E2}\uFE0F', tag: 'offer' },
  { id: 's11', name: 'Sunflower Oil',          hindi: 'Tel',        cat: 'staples', unit: '1 L', step: 1, price: 142, mrp: 160, emoji: '\u{1F6E2}\uFE0F', tag: 'offer' },
  { id: 's12', name: 'Desi Ghee',              hindi: 'Ghee',       cat: 'staples', unit: '500 g', step: 1, price: 345, mrp: 380, emoji: '\u{1F9C8}' },
  { id: 's13', name: 'Besan',                  hindi: 'Besan',      cat: 'staples', unit: '500 g', step: 1, price: 65, mrp: 72, emoji: '\u{1F35B}' },

  /* ---------------- Dairy & eggs ---------------- */
  { id: 'd01', name: 'Full Cream Milk', hindi: 'Doodh',  cat: 'dairy', unit: '500 ml', step: 1, price: 30, mrp: 32, emoji: '\u{1F95B}', tag: 'fresh' },
  { id: 'd02', name: 'Paneer',          hindi: 'Paneer', cat: 'dairy', unit: '200 g',  step: 1, price: 95, mrp: 105, emoji: '\u{1F9C0}', tag: 'fresh' },
  { id: 'd03', name: 'Curd',            hindi: 'Dahi',   cat: 'dairy', unit: '400 g',  step: 1, price: 42, mrp: 46, emoji: '\u{1F963}', tag: 'fresh' },
  { id: 'd04', name: 'Farm Eggs',       hindi: 'Anda',   cat: 'dairy', unit: '6 pc',   step: 1, price: 48, mrp: 54, emoji: '\u{1F95A}', tag: 'fresh' },
  { id: 'd05', name: 'Bread',           hindi: 'Bread',  cat: 'dairy', unit: '400 g',  step: 1, price: 40, mrp: 45, emoji: '\u{1F35E}' },
  { id: 'd06', name: 'Butter',          hindi: 'Makhan', cat: 'dairy', unit: '100 g',  step: 1, price: 58, mrp: 62, emoji: '\u{1F9C8}' },

  /* ---------------- Masala & spices ---------------- */
  { id: 'm01', name: 'Turmeric Powder',  hindi: 'Haldi',       cat: 'masala', unit: '200 g', step: 1, price: 55, mrp: 62, emoji: '\u{1F33F}' },
  { id: 'm02', name: 'Red Chilli Powder', hindi: 'Lal Mirch',  cat: 'masala', unit: '200 g', step: 1, price: 82, mrp: 92, emoji: '\u{1F336}\uFE0F' },
  { id: 'm03', name: 'Coriander Powder', hindi: 'Dhaniya Powder', cat: 'masala', unit: '200 g', step: 1, price: 60, mrp: 68, emoji: '\u{1F33F}' },
  { id: 'm04', name: 'Garam Masala',     hindi: 'Garam Masala', cat: 'masala', unit: '100 g', step: 1, price: 70, mrp: 78, emoji: '\u{1F9C2}' },
  { id: 'm05', name: 'Cumin Seeds',      hindi: 'Jeera',        cat: 'masala', unit: '200 g', step: 1, price: 98, mrp: 110, emoji: '\u{1F33E}' },
  { id: 'm06', name: 'Mustard Seeds',    hindi: 'Rai',          cat: 'masala', unit: '100 g', step: 1, price: 30, mrp: 34, emoji: '\u{1F33E}' },
  { id: 'm07', name: 'Bay Leaf',         hindi: 'Tej Patta',    cat: 'masala', unit: '20 g',  step: 1, price: 25, mrp: 30, emoji: '\u{1F343}' },

  /* ---------------- Snacks & tea ---------------- */
  { id: 'k01', name: 'Tea Leaves',        hindi: 'Chai Patti', cat: 'snacks', unit: '500 g', step: 1, price: 215, mrp: 240, emoji: '\u{1F375}' },
  { id: 'k02', name: 'Glucose Biscuits',  hindi: 'Biscuit',    cat: 'snacks', unit: 'pack',  step: 1, price: 30,  mrp: 35, emoji: '\u{1F36A}' },
  { id: 'k03', name: 'Namkeen Mix',       hindi: 'Namkeen',    cat: 'snacks', unit: '400 g', step: 1, price: 88,  mrp: 98, emoji: '\u{1F962}' },
  { id: 'k04', name: 'Roasted Peanuts',   hindi: 'Moongphali', cat: 'snacks', unit: '500 g', step: 1, price: 75,  mrp: 85, emoji: '\u{1F95C}' },
  { id: 'k05', name: 'Instant Noodles',   hindi: 'Noodles',    cat: 'snacks', unit: 'pack',  step: 1, price: 15,  mrp: 18, emoji: '\u{1F35C}' },

  /* ---------------- Household ---------------- */
  { id: 'h01', name: 'Detergent Powder', hindi: 'Kapde ka Powder', cat: 'home', unit: '1 kg', step: 1, price: 125, mrp: 140, emoji: '\u{1F9F4}' },
  { id: 'h02', name: 'Dishwash Bar',     hindi: 'Bartan Sabun', cat: 'home', unit: '2 pc', step: 1, price: 22, mrp: 26, emoji: '\u{1F9FD}' },
  { id: 'h03', name: 'Toilet Cleaner',   hindi: 'Toilet Saaf',  cat: 'home', unit: '500 ml', step: 1, price: 92, mrp: 105, emoji: '\u{1F9F4}' },
  { id: 'h04', name: 'Match Box',        hindi: 'Maachis',   cat: 'home', unit: '5 pc',  step: 1, price: 10, mrp: 12, emoji: '\u{1F525}' },
];
