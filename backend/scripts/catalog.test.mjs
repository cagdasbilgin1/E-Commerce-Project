import assert from 'node:assert/strict';
import test from 'node:test';

const base = process.env.BANDAGE_API_URL ?? 'http://127.0.0.1:8080';

async function get(path, status = 200) {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, status, path);
  return response.json();
}

test('Spring Boot and PostgreSQL are healthy', async () => {
  assert.equal((await get('/actuator/health')).status, 'UP');
});

test('categories use the Workintech response shape', async () => {
  const categories = await get('/categories');
  assert.ok(Array.isArray(categories) && categories.length > 0);
  for (const category of categories) {
    assert.deepEqual(Object.keys(category).sort(), ['code', 'gender', 'id', 'img', 'rating', 'title']);
    assert.equal(typeof category.id, 'number');
    assert.equal(typeof category.rating, 'number');
  }
  const image = await fetch(base + categories[0].img, { signal: AbortSignal.timeout(5000) });
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/jpeg');
});

test('products support combined filters, sorting and pagination', async () => {
  const query = '/products?category=3&filter=CEKET&sort=price:desc';
  const full = await get(query + '&limit=4');
  const first = await get(query + '&limit=2');
  const second = await get(query + '&limit=2&offset=2');
  assert.ok(full.total >= 4);
  assert.equal(first.total, full.total);
  assert.equal(second.total, full.total);
  assert.deepEqual([...first.products, ...second.products], full.products);

  let previousPrice = Infinity;
  for (const product of full.products) {
    assert.equal(product.category_id, 3);
    assert.match(product.name + ' ' + product.description, /ceket/i);
    assert.equal(typeof product.price, 'number');
    assert.ok(product.price <= previousPrice);
    previousPrice = product.price;
  }

  assert.deepEqual(await get(query + '&limit=0'), { products: [], total: full.total });
  assert.deepEqual(await get('/products?category=unknown'), { products: [], total: 0 });
  assert.deepEqual(await get('/products?filter=no-such-product-962572'), { products: [], total: 0 });
  assert.equal((await get('/products')).products.length, 25);
});

test('product detail and errors use JSON responses', async () => {
  const product = await get('/products/322');
  assert.equal(product.id, 322);
  assert.deepEqual(Object.keys(product).sort(), [
    'category_id', 'description', 'id', 'images', 'name', 'price', 'rating', 'sell_count', 'stock', 'store_id',
  ]);
  assert.ok(product.images.length > 0);
  assert.deepEqual(Object.keys(product.images[0]).sort(), ['index', 'url']);
  assert.equal(typeof product.images[0].url, 'string');
  assert.equal(typeof product.images[0].index, 'number');
  assert.deepEqual(await get('/products/99999999', 404), { message: 'Product not found' });
  assert.equal(typeof (await get('/products?sort=unknown:asc', 400)).message, 'string');
  assert.equal(typeof (await get('/products?offset=-1', 400)).message, 'string');
  assert.equal(typeof (await get('/products?limit=no', 400)).message, 'string');
});
