import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const base = process.env.BANDAGE_API_URL ?? 'http://127.0.0.1:8080';
const expiryYear = new Date().getUTCFullYear() + 1;

async function request(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = response.status === 204 ? null : await response.json();
  return { status: response.status, data };
}

async function account() {
  const credentials = { email: `${randomUUID()}@example.invalid`, password: 'abcde' };
  const signup = await request('/auth/signup', {
    method: 'POST',
    body: { ...credentials, name: 'Checkout QA', role_id: 3 },
  });
  assert.deepEqual(signup, { status: 202, data: { verificationRequired: false } });
  const login = await request('/auth/login', { method: 'POST', body: credentials });
  assert.equal(login.status, 200);
  return login.data.token;
}

test('account cart and checkout enforce ownership and preserve remaining quantities', async () => {
  const addressPath = '/commerce/user/address';
  const cardPath = '/commerce/user/card';
  const orderPath = '/commerce/order';
  const cartPath = '/commerce/cart';
  for (const path of [addressPath, cardPath, orderPath, cartPath]) {
    assert.equal((await request(path)).status, 401);
  }

  const token = await account();
  const other = await account();
  const withAccount = (path, options = {}) => request(path, { token, ...options });
  const address = {
    title: 'Shipping', name: 'Checkout', surname: 'QA', phone: '5551234567',
    city: 'istanbul', district: 'Test district', neighborhood: 'Test area\nTest street, 12',
  };
  const shipping = await withAccount(addressPath, { method: 'POST', body: address });
  assert.equal(shipping.status, 201);
  const billing = await withAccount(addressPath, { method: 'POST', body: { ...address, title: 'Billing' } });
  assert.equal(billing.status, 201);
  assert.equal((await withAccount(addressPath, {
    method: 'PUT', body: { ...address, id: billing.data.id, title: 'Updated billing' },
  })).status, 200);

  const card = { expire_month: 12, expire_year: expiryYear, name_on_card: 'Checkout QA' };
  assert.equal((await withAccount(cardPath, { method: 'POST', body: card })).status, 400);
  assert.equal((await withAccount(cardPath, {
    method: 'POST', body: { ...card, card_no: '4000000000000002' },
  })).status, 400);
  const payment = await withAccount(cardPath, {
    method: 'POST', body: { ...card, card_no: '4242424242424242' },
  });
  assert.equal(payment.status, 201);
  assert.equal((await withAccount(cardPath, {
    method: 'PUT', body: { ...card, id: payment.data.id },
  })).status, 200);
  const [storedCard] = (await withAccount(cardPath)).data;
  assert.equal(storedCard.last_four, '4242');
  assert.deepEqual(storedCard.payment_options, [1, 2, 3]);
  assert.ok(!Object.hasOwn(storedCard, 'card_no'));

  for (const [path, id, body] of [[addressPath, shipping.data.id, address], [cardPath, payment.data.id, card]]) {
    assert.deepEqual((await request(path, { token: other })).data, []);
    assert.equal((await request(path, { token: other, method: 'PUT', body: { ...body, id } })).status, 404);
    assert.equal((await request(`${path}/${id}`, { token: other, method: 'DELETE' })).status, 404);
  }

  const catalog = await request('/products/322');
  assert.equal(catalog.status, 200);
  const product = catalog.data;
  const change = (kind, id, count = 1) => ({
    request_key: randomUUID(), change: kind, items: [{ product_id: id, count }],
  });
  const cartChange = body => withAccount(cartPath, { method: 'POST', body });
  const add = change('ADD', product.id, 2);
  const duplicateAdds = await Promise.all([cartChange(add), cartChange(add)]);
  for (const result of duplicateAdds) {
    assert.equal(result.status, 200);
    assert.equal(result.data[0].count, 2);
    assert.equal(result.data[0].product.name, product.name);
  }
  assert.equal((await cartChange({ ...add, change: 'REMOVE' })).status, 409);
  assert.equal((await cartChange(change('DECREASE', product.id))).data[0].count, 1);
  assert.equal((await cartChange(change('ADD', product.id, 2))).data[0].count, 3);
  assert.equal((await cartChange(change('TOGGLE', product.id))).data[0].checked, false);
  assert.equal((await cartChange(change('TOGGLE', product.id))).data[0].checked, true);
  assert.deepEqual((await request(cartPath, { token: other })).data, []);
  const subtotal = Math.round(product.price * 100);
  const price = (subtotal < 15000 ? subtotal + 2999 : subtotal) / 100;
  const order = {
    request_key: randomUUID(), address_id: shipping.data.id, billing_address_id: billing.data.id,
    card_id: payment.data.id, installments: 3, price, products: [{ product_id: product.id, count: 1 }],
  };
  assert.equal((await request(orderPath, { token: other, method: 'POST', body: order })).status, 404);
  assert.equal((await withAccount(orderPath, { method: 'POST', body: { ...order, price: 0 } })).status, 409);
  assert.equal((await withAccount(orderPath, {
    method: 'POST', body: { ...order, products: [{ product_id: product.id, count: product.stock + 1 }] },
  })).status, 409);
  const retries = await Promise.all([
    withAccount(orderPath, { method: 'POST', body: order }),
    withAccount(orderPath, { method: 'POST', body: order }),
  ]);
  assert.deepEqual(retries.map(result => result.status).sort(), [200, 201]);
  assert.equal(retries[0].data.id, retries[1].data.id);
  assert.equal((await withAccount(orderPath, { method: 'POST', body: { ...order, installments: 2 } })).status, 409);
  assert.equal((await request('/products/322')).data.stock, product.stock - 1);
  assert.equal((await withAccount(cartPath)).data[0].count, 2);
  assert.deepEqual((await cartChange(change('REMOVE', product.id))).data, []);
  assert.deepEqual((await request(orderPath, { token: other })).data, []);

  assert.equal((await withAccount(`${addressPath}/${billing.data.id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await withAccount(`${cardPath}/${payment.data.id}`, { method: 'DELETE' })).status, 204);
  const history = await withAccount(orderPath);
  assert.equal(history.data.length, 1);
  const [stored] = history.data;
  assert.equal(stored.price, price);
  assert.equal(stored.installments, 3);
  assert.equal(stored.payment_mode, 'demo');
  assert.equal(stored.billing_address.title, 'Updated billing');
  assert.equal(stored.card_last_four, '4242');
  assert.equal(stored.products[0].name, product.name);
});
