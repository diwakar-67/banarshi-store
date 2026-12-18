/**
 * POST /api/order
 * Backup copy of an order placed on the site.
 *
 * The customer's order already goes to the shop over WhatsApp; this endpoint
 * keeps a server-side copy so a closed tab or a blocked popup does not lose it.
 *
 * By default orders are logged to the Worker log (visible with
 * `wrangler pages deployment tail`). To keep them somewhere durable, bind a
 * KV namespace called ORDERS in wrangler.jsonc and they are stored for 90 days.
 */

const MAX_BODY_BYTES = 32 * 1024;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function isCleanString(value, max) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

export async function onRequestPost({ request, env }) {
  const type = request.headers.get('content-type') || '';
  if (!type.includes('application/json')) {
    return json({ ok: false, error: 'Expected application/json' }, 415);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json({ ok: false, error: 'Order too large' }, 413);
  }

  let order;
  try {
    order = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'Invalid JSON' }, 400);
  }

  const customer = order && order.customer;
  if (!customer || !isCleanString(customer.name, 80) || !isCleanString(customer.phone, 20) ||
      !isCleanString(customer.address, 400) || !Array.isArray(order.items) || order.items.length === 0) {
    return json({ ok: false, error: 'Missing name, phone, address or items' }, 400);
  }

  const record = {
    id: isCleanString(order.id, 40) ? order.id : 'unknown',
    receivedAt: new Date().toISOString(),
    customer: {
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      pincode: customer.pincode || '',
      slot: customer.slot || '',
      note: customer.note || '',
      payment: customer.payment === 'upi' ? 'upi' : 'cod',
    },
    items: order.items.slice(0, 200).map((item) => ({
      id: String(item.id || ''),
      name: String(item.name || ''),
      qty: Number(item.qty) || 0,
      unit: String(item.unit || ''),
      price: Number(item.price) || 0,
      total: Number(item.total) || 0,
    })),
    bill: {
      items: Number(order.bill?.items) || 0,
      delivery: Number(order.bill?.delivery) || 0,
      total: Number(order.bill?.total) || 0,
    },
  };

  console.log('order', JSON.stringify(record));

  if (env && env.ORDERS && typeof env.ORDERS.put === 'function') {
    try {
      await env.ORDERS.put(`order:${record.id}`, JSON.stringify(record), {
        expirationTtl: 60 * 60 * 24 * 90,
      });
    } catch (err) {
      // never fail the customer's order because the archive write failed
      console.error('kv write failed', err);
    }
  }

  return json({ ok: true, id: record.id, receivedAt: record.receivedAt });
}

export async function onRequestGet() {
  return json({ ok: false, error: 'Use POST' }, 405);
}
