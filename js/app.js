/* ==================================================================
   Banarshi Traders — app logic
   Cart lives in localStorage; the order leaves through WhatsApp,
   with an optional UPI payment link and a best-effort copy on the
   server (functions/api/order.js) so nothing is lost if the customer
   closes the WhatsApp tab.
   ================================================================== */
(function () {
  'use strict';

  var CART_KEY = 'banarshi_cart_v1';
  var ORDER_KEY = 'banarshi_orders_v1';

  var state = {
    cart: loadCart(),
    category: 'all',
    query: '',
    sort: 'popular',
    payment: 'cod',
  };

  /* ---------------- tiny helpers ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

  function money(n) {
    return STORE.currency + inr.format(Math.round(n * 100) / 100);
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function byId(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  /* "1.5 kg", "250 g", "2 dozen", "2 x 5 kg" for packs that carry their own size */
  function formatQty(qty, unit) {
    if (/^\d/.test(unit)) {
      return qty === 1 ? unit : trimNum(qty) + ' \u00d7 ' + unit;
    }
    if (unit === 'kg') {
      return qty >= 1 ? trimNum(qty) + ' kg' : Math.round(qty * 1000) + ' g';
    }
    return trimNum(qty) + ' ' + (unit === 'pc' ? 'pc' : unit);
  }

  function trimNum(n) {
    return String(Math.round(n * 100) / 100);
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }

  /* ---------------- cart storage ---------------- */
  function loadCart() {
    var out = {};
    try {
      var raw = localStorage.getItem(CART_KEY);
      if (!raw) return out;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return out;
      Object.keys(parsed).forEach(function (id) {
        var qty = Number(parsed[id]);
        if (byId(id) && isFinite(qty) && qty > 0) out[id] = qty;
      });
    } catch (err) {
      console.warn('Cart could not be read, starting empty.', err);
    }
    return out;
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    } catch (err) {
      console.warn('Cart could not be saved.', err);
    }
  }

  /* number of different products in the cart (quantities are shown per line) */
  function cartCount() {
    return Object.keys(state.cart).length;
  }

  function cartLines() {
    return Object.keys(state.cart).map(function (id) {
      var p = byId(id);
      return { product: p, qty: state.cart[id], lineTotal: round2(p.price * state.cart[id]) };
    });
  }

  function bill() {
    var items = cartLines().reduce(function (s, l) { return s + l.lineTotal; }, 0);
    items = round2(items);
    var delivery = items === 0 || items >= STORE.freeDeliveryAbove ? 0 : STORE.deliveryFee;
    return { items: items, delivery: delivery, total: round2(items + delivery) };
  }

  /* ---------------- product rendering ---------------- */
  function visibleProducts() {
    var q = state.query.trim().toLowerCase();
    var list = PRODUCTS.filter(function (p) {
      var catOk = state.category === 'all' || p.cat === state.category;
      if (!catOk) return false;
      if (!q) return true;
      return (p.name + ' ' + (p.hindi || '') + ' ' + p.cat).toLowerCase().indexOf(q) !== -1;
    });

    if (state.sort === 'price-asc') {
      list = list.slice().sort(function (a, b) { return a.price - b.price; });
    } else if (state.sort === 'price-desc') {
      list = list.slice().sort(function (a, b) { return b.price - a.price; });
    } else if (state.sort === 'name') {
      list = list.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    }
    return list;
  }

  function renderCategories() {
    $('#categoryBar').innerHTML = CATEGORIES.map(function (c) {
      var on = state.category === c.id;
      return '<button class="chip" type="button" data-cat="' + c.id + '" aria-pressed="' + on + '">' +
        '<span class="chip-emoji" aria-hidden="true">' + c.emoji + '</span>' + esc(c.name) +
        '</button>';
    }).join('');
  }

  function renderProducts() {
    var list = visibleProducts();
    var grid = $('#productGrid');

    grid.innerHTML = list.map(function (p) {
      var qty = state.cart[p.id] || 0;
      var badge = '';
      if (p.tag === 'fresh') badge = '<span class="card-badge fresh">Fresh today</span>';
      else if (p.tag === 'offer') badge = '<span class="card-badge offer">Offer</span>';

      var mrp = p.mrp && p.mrp > p.price ? '<span class="price-mrp">' + money(p.mrp) + '</span>' : '';

      var action = qty > 0
        ? '<div class="stepper">' +
            '<button type="button" data-act="minus" data-id="' + p.id + '" aria-label="Remove one ' + esc(p.name) + '">&minus;</button>' +
            '<span class="qty">' + esc(formatQty(qty, p.unit)) + '</span>' +
            '<button type="button" data-act="plus" data-id="' + p.id + '" aria-label="Add one ' + esc(p.name) + '">+</button>' +
          '</div>'
        : '<button class="add-btn" type="button" data-act="add" data-id="' + p.id + '">Add &middot; ' + money(p.price) + '</button>';

      return '<article class="card">' +
        badge +
        '<div class="card-thumb" aria-hidden="true">' + p.emoji + '</div>' +
        '<h3 class="card-name">' + esc(p.name) + '</h3>' +
        (p.hindi ? '<p class="card-hindi">' + esc(p.hindi) + '</p>' : '') +
        '<p class="card-price"><span class="price-now">' + money(p.price) + '</span>' +
          '<span class="price-unit">/ ' + esc(p.unit) + '</span>' + mrp + '</p>' +
        '<div class="card-actions">' + action + '</div>' +
      '</article>';
    }).join('');

    $('#resultCount').textContent = list.length
      ? list.length + (list.length === 1 ? ' item' : ' items')
      : '';
    $('#emptyState').hidden = list.length !== 0;
  }

  /* ---------------- cart rendering ---------------- */
  function renderCart() {
    var lines = cartLines();
    var b = bill();

    $('#cartLines').innerHTML = lines.map(function (l) {
      var p = l.product;
      return '<div class="cart-line">' +
        '<div class="cart-line-thumb" aria-hidden="true">' + p.emoji + '</div>' +
        '<div>' +
          '<div class="cart-line-name">' + esc(p.name) + '</div>' +
          '<div class="cart-line-meta">' + money(p.price) + ' / ' + esc(p.unit) + '</div>' +
          '<div class="stepper">' +
            '<button type="button" data-act="minus" data-id="' + p.id + '" aria-label="Remove one ' + esc(p.name) + '">&minus;</button>' +
            '<span class="qty">' + esc(formatQty(l.qty, p.unit)) + '</span>' +
            '<button type="button" data-act="plus" data-id="' + p.id + '" aria-label="Add one ' + esc(p.name) + '">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="cart-line-price">' + money(l.lineTotal) + '</div>' +
      '</div>';
    }).join('');

    var empty = lines.length === 0;
    $('#cartEmpty').hidden = !empty;
    $('#cartFoot').hidden = empty;

    $('#sumItems').textContent = money(b.items);
    $('#sumDelivery').textContent = b.delivery === 0 ? 'Free' : money(b.delivery);
    $('#sumTotal').textContent = money(b.total);

    var note = $('#freeDeliveryNote');
    if (b.items > 0 && b.items < STORE.freeDeliveryAbove) {
      note.textContent = 'Add ' + money(round2(STORE.freeDeliveryAbove - b.items)) + ' more for free delivery';
      note.className = 'note';
    } else if (b.items > 0) {
      note.textContent = 'Free delivery applied';
      note.className = 'note';
    } else {
      note.textContent = '';
      note.className = 'note';
    }

    // header badge + sticky bar
    var count = cartCount();
    var badge = $('#cartCount');
    badge.textContent = trimNum(count);
    badge.hidden = count === 0;

    var bar = $('#cartBar');
    bar.hidden = count === 0;
    $('#cartBarTotal').textContent = money(b.total);
    $('#cartBarItems').textContent = count + (count === 1 ? ' product' : ' products');
  }

  function renderAll() {
    renderProducts();
    renderCart();
  }

  /* ---------------- cart actions ---------------- */
  function addItem(id) {
    var p = byId(id);
    if (!p) return;
    state.cart[id] = round2((state.cart[id] || 0) + p.step);
    saveCart();
    renderAll();
  }

  function removeItem(id) {
    var p = byId(id);
    if (!p) return;
    var next = round2((state.cart[id] || 0) - p.step);
    if (next <= 0) delete state.cart[id];
    else state.cart[id] = next;
    saveCart();
    renderAll();
  }

  function handleCartClick(event) {
    var btn = event.target.closest('[data-act]');
    if (!btn) return;
    var id = btn.getAttribute('data-id');
    if (btn.getAttribute('data-act') === 'add' || btn.getAttribute('data-act') === 'plus') {
      addItem(id);
    } else if (btn.getAttribute('data-act') === 'minus') {
      removeItem(id);
    }
  }

  /* ---------------- panels ---------------- */
  function lockScroll(on) {
    document.body.classList.toggle('no-scroll', on);
  }

  function openDrawer() {
    $('#cartDrawer').classList.add('open');
    $('#cartDrawer').setAttribute('aria-hidden', 'false');
    $('#drawerBackdrop').hidden = false;
    lockScroll(true);
  }

  function closeDrawer() {
    $('#cartDrawer').classList.remove('open');
    $('#cartDrawer').setAttribute('aria-hidden', 'true');
    $('#drawerBackdrop').hidden = true;
    if (!$('#checkoutPanel').classList.contains('open')) lockScroll(false);
  }

  function openCheckout() {
    if (cartCount() === 0) return;
    var b = bill();
    if (b.items < STORE.minOrder) {
      toast('Minimum order is ' + money(STORE.minOrder) + '. Add ' + money(round2(STORE.minOrder - b.items)) + ' more.');
      return;
    }
    closeDrawer();
    renderCheckoutTotals();
    $('#orderSuccess').hidden = true;
    $('#checkoutForm').hidden = false;
    $('#checkoutPanel').classList.add('open');
    $('#checkoutPanel').setAttribute('aria-hidden', 'false');
    $('#checkoutBackdrop').hidden = false;
    lockScroll(true);
  }

  function closeCheckout() {
    $('#checkoutPanel').classList.remove('open');
    $('#checkoutPanel').setAttribute('aria-hidden', 'true');
    $('#checkoutBackdrop').hidden = true;
    lockScroll(false);
  }

  function renderCheckoutTotals() {
    var b = bill();
    $('#coItems').textContent = money(b.items);
    $('#coDelivery').textContent = b.delivery === 0 ? 'Free' : money(b.delivery);
    $('#coTotal').textContent = money(b.total);
  }

  function renderSlots() {
    $('#custSlot').innerHTML = STORE.deliverySlots.map(function (s) {
      return '<option value="' + esc(s) + '">' + esc(s) + '</option>';
    }).join('');
  }

  function renderPaymentOptions() {
    var options = [
      { id: 'cod', label: 'Cash on delivery', hint: 'Pay the delivery person' },
    ];
    if (STORE.upiId) {
      options.push({ id: 'upi', label: 'UPI', hint: 'Pay to ' + STORE.upiId });
    }
    $('#payOptions').innerHTML = options.map(function (o) {
      return '<label class="pay-option' + (state.payment === o.id ? ' selected' : '') + '">' +
        '<input type="radio" name="payment" value="' + o.id + '"' + (state.payment === o.id ? ' checked' : '') + '>' +
        '<span>' + esc(o.label) + '<small>' + esc(o.hint) + '</small></span>' +
      '</label>';
    }).join('');
  }

  /* ---------------- validation ---------------- */
  function setError(fieldId, msg) {
    var input = document.getElementById(fieldId);
    var wrap = input.closest('.field');
    var slot = $('[data-error-for="' + fieldId + '"]');
    wrap.classList.toggle('invalid', !!msg);
    if (slot) slot.textContent = msg || '';
  }

  function validateCheckout() {
    var name = $('#custName').value.trim();
    var phone = $('#custPhone').value.replace(/\D/g, '');
    var address = $('#custAddress').value.trim();
    var area = $('#custArea').value.trim();

    var errors = [];
    if (name.length < 2) { setError('custName', 'Please enter your name.'); errors.push('custName'); }
    else setError('custName', '');

    if (!/^[6-9]\d{9}$/.test(phone)) { setError('custPhone', 'Enter a valid 10 digit mobile number.'); errors.push('custPhone'); }
    else setError('custPhone', '');

    if (address.length < 8) { setError('custAddress', 'Please give a full address with a landmark.'); errors.push('custAddress'); }
    else setError('custAddress', '');

    if (!/^\d{6}$/.test(area)) { setError('custArea', 'Enter the 6 digit pincode.'); errors.push('custArea'); }
    else setError('custArea', '');

    if (errors.length) {
      document.getElementById(errors[0]).focus();
      return null;
    }

    return {
      name: name,
      phone: phone,
      address: address,
      pincode: area,
      slot: $('#custSlot').value,
      note: $('#custNote').value.trim(),
      payment: state.payment,
    };
  }

  /* ---------------- order building ---------------- */
  function newOrderId() {
    var stamp = Date.now().toString(36).toUpperCase().slice(-5);
    var rand = Math.random().toString(36).toUpperCase().slice(2, 4);
    return 'BT-' + stamp + rand;
  }

  function buildSummary(orderId, customer) {
    var b = bill();
    var lines = cartLines();
    var out = [];
    out.push('*' + STORE.name + ' — new order*');
    out.push('Order: ' + orderId);
    out.push('');
    lines.forEach(function (l) {
      out.push('• ' + l.product.name + ' — ' + formatQty(l.qty, l.product.unit) +
        ' × ' + money(l.product.price) + ' = ' + money(l.lineTotal));
    });
    out.push('');
    out.push('Items: ' + money(b.items));
    out.push('Delivery: ' + (b.delivery === 0 ? 'Free' : money(b.delivery)));
    out.push('*Total: ' + money(b.total) + '*');
    out.push('');
    out.push('Name: ' + customer.name);
    out.push('Mobile: ' + customer.phone);
    out.push('Address: ' + customer.address + ', ' + customer.pincode);
    out.push('Slot: ' + customer.slot);
    out.push('Payment: ' + (customer.payment === 'upi' ? 'UPI' : 'Cash on delivery'));
    if (customer.note) out.push('Note: ' + customer.note);
    return out.join('\n');
  }

  function upiLink(orderId, amount) {
    if (!STORE.upiId) return '';
    return 'upi://pay?pa=' + encodeURIComponent(STORE.upiId) +
      '&pn=' + encodeURIComponent(STORE.upiName) +
      '&am=' + encodeURIComponent(amount) +
      '&cu=INR&tn=' + encodeURIComponent(orderId);
  }

  function saveOrder(order) {
    try {
      var raw = localStorage.getItem(ORDER_KEY);
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) list = [];
      list.unshift(order);
      localStorage.setItem(ORDER_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (err) {
      console.warn('Order history could not be saved.', err);
    }
  }

  /* best effort: keeps a copy server side so a closed WhatsApp tab is not a lost order */
  function postOrder(order) {
    if (location.protocol === 'file:') return;
    fetch('api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    }).catch(function () {
      /* the order already reached the shop through WhatsApp; this copy is a backup */
    });
  }

  function placeOrder(event) {
    event.preventDefault();
    var customer = validateCheckout();
    if (!customer) return;

    var b = bill();
    var orderId = newOrderId();
    var summary = buildSummary(orderId, customer);
    var order = {
      id: orderId,
      placedAt: new Date().toISOString(),
      customer: customer,
      items: cartLines().map(function (l) {
        return { id: l.product.id, name: l.product.name, qty: l.qty, unit: l.product.unit, price: l.product.price, total: l.lineTotal };
      }),
      bill: b,
    };

    saveOrder(order);
    postOrder(order);

    var sentOnWhatsApp = false;
    if (STORE.whatsapp) {
      var url = 'https://wa.me/' + STORE.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(summary);
      var win = window.open(url, '_blank');
      sentOnWhatsApp = !!win;
    }

    showSuccess(orderId, summary, customer, sentOnWhatsApp);

    state.cart = {};
    saveCart();
    renderAll();
  }

  function showSuccess(orderId, summary, customer, sentOnWhatsApp) {
    $('#checkoutForm').hidden = true;
    $('#orderSuccess').hidden = false;
    $('#successOrderId').textContent = orderId;
    $('#successSummary').textContent = summary;

    var line;
    if (sentOnWhatsApp) {
      line = 'We have your order. WhatsApp should have opened — press send there so ' + STORE.name + ' gets it.';
    } else if (STORE.whatsapp) {
      line = 'Your browser blocked the WhatsApp tab. Copy the order below and send it to ' + STORE.name + '.';
    } else {
      line = 'Saved on this device. Copy the order below and send it to the shop on WhatsApp.';
    }
    $('#successLine').textContent = line;

    var payLink = $('#upiPayLink');
    var href = customer.payment === 'upi' ? upiLink(orderId, bill().total) : '';
    if (href) {
      payLink.href = href;
      payLink.hidden = false;
    } else {
      payLink.hidden = true;
      payLink.removeAttribute('href');
    }

    $('#orderSuccess').scrollTop = 0;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast('Order copied');
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      toast('Order copied');
    } catch (err) {
      toast('Copy did not work — select the text below');
    }
    document.body.removeChild(area);
  }

  /* ---------------- wiring ---------------- */
  function applyStoreText() {
    document.title = STORE.name + ' — Grocery & Fresh Vegetables';
    $('#storeName').textContent = STORE.name;
    $('#storeTagline').textContent = STORE.tagline;
    $('#heroSub').textContent = 'Free delivery on orders above ' + money(STORE.freeDeliveryAbove);
    $('#footArea').textContent = STORE.area;
    $('#footTimings').textContent = 'Open ' + STORE.timings;
    $('#footMin').textContent = money(STORE.minOrder);
    $('#footFee').textContent = money(STORE.deliveryFee);
    $('#footFree').textContent = money(STORE.freeDeliveryAbove);
  }

  function bindEvents() {
    // search
    var search = $('#searchInput');
    search.addEventListener('input', function () {
      state.query = search.value;
      $('#searchClear').hidden = search.value === '';
      renderProducts();
    });
    $('#searchClear').addEventListener('click', function () {
      search.value = '';
      state.query = '';
      $('#searchClear').hidden = true;
      renderProducts();
      search.focus();
    });

    // categories
    $('#categoryBar').addEventListener('click', function (event) {
      var chip = event.target.closest('[data-cat]');
      if (!chip) return;
      state.category = chip.getAttribute('data-cat');
      renderCategories();
      renderProducts();
    });

    // sort
    $('#sortSelect').addEventListener('change', function (event) {
      state.sort = event.target.value;
      renderProducts();
    });

    // add / remove, from grid and from cart
    $('#productGrid').addEventListener('click', handleCartClick);
    $('#cartLines').addEventListener('click', handleCartClick);

    // drawer
    $('#cartButton').addEventListener('click', openDrawer);
    $('#cartBarButton').addEventListener('click', openDrawer);
    $('#drawerClose').addEventListener('click', closeDrawer);
    $('#drawerBackdrop').addEventListener('click', closeDrawer);
    $$('[data-close-drawer]').forEach(function (b) {
      b.addEventListener('click', closeDrawer);
    });

    // checkout
    $('#checkoutButton').addEventListener('click', openCheckout);
    $('#checkoutClose').addEventListener('click', closeCheckout);
    $('#checkoutBackdrop').addEventListener('click', closeCheckout);
    $('#checkoutForm').addEventListener('submit', placeOrder);

    $('#payOptions').addEventListener('change', function (event) {
      if (event.target.name !== 'payment') return;
      state.payment = event.target.value;
      renderPaymentOptions();
    });

    $('#copyOrderButton').addEventListener('click', function () {
      copyText($('#successSummary').textContent);
    });

    $('#newOrderButton').addEventListener('click', function () {
      closeCheckout();
      $('#checkoutForm').reset();
      $$('.field').forEach(function (f) { f.classList.remove('invalid'); });
      $$('.field-error').forEach(function (e) { e.textContent = ''; });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // phone: digits only
    $('#custPhone').addEventListener('input', function (event) {
      event.target.value = event.target.value.replace(/\D/g, '').slice(0, 10);
    });
    $('#custArea').addEventListener('input', function (event) {
      event.target.value = event.target.value.replace(/\D/g, '').slice(0, 6);
    });

    // escape closes whatever is open
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if ($('#checkoutPanel').classList.contains('open')) closeCheckout();
      else if ($('#cartDrawer').classList.contains('open')) closeDrawer();
    });
  }

  /* ---------------- boot ---------------- */
  function init() {
    applyStoreText();
    renderCategories();
    renderSlots();
    renderPaymentOptions();
    renderCheckoutTotals();
    renderAll();
    bindEvents();

    var notice = $('#checkoutNotice');
    var missing = [];
    if (!STORE.whatsapp) missing.push('WhatsApp number');
    if (missing.length) {
      notice.hidden = false;
      notice.textContent = 'Shop setup pending: add the ' + missing.join(' and ') +
        ' in js/config.js. Until then orders are only saved on this device and can be copied.';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
