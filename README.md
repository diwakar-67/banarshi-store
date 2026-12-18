# Banarshi Traders — online store

Grocery and fresh vegetables storefront for Banarshi Traders.
Plain HTML, CSS and JavaScript — no build step, no framework, no npm install.

Customers browse the catalogue, add items to a cart, fill their address at
checkout and send the order to the shop on **WhatsApp**. Payment is cash on
delivery or UPI.

```
index.html            the page
css/style.css         all styling (mobile first)
js/config.js          shop settings — phone number, UPI id, delivery rules
js/products.js        the catalogue — add or edit items here
js/app.js             cart, search, checkout, order message
functions/api/order.js  optional backup copy of each order (Cloudflare Pages Function)
wrangler.jsonc        Cloudflare config
```

## 1. Set up the shop (5 minutes)

Open `js/config.js` and fill in:

| Setting | What to put |
|---|---|
| `whatsapp` | The shop's WhatsApp number with country code, digits only — currently `919984162742` |
| `upiId` | The UPI id that receives money, e.g. `banarshitraders@okaxis`. Leave `''` to hide UPI |
| `minOrder`, `deliveryFee`, `freeDeliveryAbove` | Your delivery rules in rupees |
| `deliverySlots` | The time slots you actually deliver in |
| `area`, `timings` | Shown in the footer |

**Nothing works until `whatsapp` is filled in.** While it is empty the checkout
shows a "setup pending" notice and orders are only saved on the customer's
device, ready to copy and paste.

## 2. Change prices and products

Everything lives in `js/products.js`. One line per item:

```js
{ id: 'v01', name: 'Potato', hindi: 'Aloo', cat: 'veg', unit: 'kg', step: 0.5, price: 30, mrp: 36, emoji: '🥔', tag: 'fresh' }
```

- `id` — must be unique and never reused
- `cat` — `veg`, `fruit`, `staples`, `dairy`, `masala`, `snacks` or `home`
- `unit` / `step` — `kg` with step `0.5` sells in half kilos; `0.25` in quarter kilos
- `price` — what you charge, `mrp` — the struck-through price (optional)
- `tag` — `'fresh'` shows a green "Fresh today" badge, `'offer'` a red one

To remove an item, delete its line. To hide a category, remove it from
`CATEGORIES`.

## 3. Run it locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

That is enough to check the layout, cart and the WhatsApp message.
To test the order endpoint too, use wrangler:

```bash
npx wrangler pages dev .
```

## 4. Publish on Cloudflare Pages

```bash
npx wrangler pages deploy . --project-name banarshi-store
```

Or connect the GitHub repo in the Cloudflare dashboard: **Workers & Pages → Create
→ Pages → Connect to Git**, then leave the build command empty and set the output
directory to `/` (there is nothing to build).

### Keeping a copy of every order (optional)

The site works without this. To store orders for 90 days:

```bash
npx wrangler kv namespace create ORDERS
```

Copy the `id` it prints into `wrangler.jsonc`, uncomment the `kv_namespaces`
block, and redeploy. Orders are always printed to the Worker log too:
`npx wrangler pages deployment tail`.

## 5. What the customer sees

1. Search or tap a category, add items — half-kilo steps on vegetables
2. Cart shows the item total, delivery fee and the amount needed for free delivery
3. Checkout asks for name, 10 digit mobile, address, 6 digit pincode and a slot
4. Placing the order opens WhatsApp with a formatted order (items, quantities, total, address)
5. If UPI is configured, a "Pay by UPI" button appears on the confirmation screen

## Notes

- Prices change daily in the mandi — edit `price` in `js/products.js` and
  redeploy. The footer already tells customers the final bill is confirmed on
  WhatsApp.
- The cart survives a page reload (kept in the browser's localStorage).
- Mobile numbers are checked as 10 digits starting 6–9 (Indian format).
- Nothing is sent anywhere except the order message the customer sends.
