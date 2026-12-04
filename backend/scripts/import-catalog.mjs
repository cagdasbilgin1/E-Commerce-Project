import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const api = 'https://workintech-fe-ecommerce.onrender.com';

async function get(path) {
  const response = await fetch(api + path, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Workintech ${path} returned HTTP ${response.status}`);
  return response.json();
}

function jsonValue(records) {
  const hex = Buffer.from(JSON.stringify(records)).toString('hex');
  return `convert_from(decode('${hex}', 'hex'), 'UTF8')::jsonb`;
}

const [categories, { products, total }] = await Promise.all([
  get('/categories'),
  get('/products?limit=-1'),
]);

if (!Array.isArray(categories) || !categories.length ||
    !Array.isArray(products) || !products.length || products.length !== total) {
  throw new Error('Workintech returned an incomplete catalog.');
}

const sql = `
BEGIN;
INSERT INTO categories (id, code, title, img, rating, gender)
SELECT id, code, title, img, rating, gender
FROM jsonb_to_recordset(${jsonValue(categories)})
    AS item(id bigint, code text, title text, img text, rating numeric, gender text)
ON CONFLICT (id) DO UPDATE SET
    code = excluded.code, title = excluded.title, img = excluded.img,
    rating = excluded.rating, gender = excluded.gender;

INSERT INTO products (id, name, description, price, stock, store_id, category_id, rating, sell_count, images)
SELECT id, name, description, price, stock, store_id, category_id, rating, sell_count, images
FROM jsonb_to_recordset(${jsonValue(products)})
    AS item(id bigint, name text, description text, price numeric, stock integer,
        store_id bigint, category_id bigint, rating numeric, sell_count integer, images jsonb)
ON CONFLICT (id) DO UPDATE SET
    name = excluded.name, description = excluded.description, price = excluded.price,
    stock = excluded.stock, store_id = excluded.store_id, category_id = excluded.category_id,
    rating = excluded.rating, sell_count = excluded.sell_count, images = excluded.images;
COMMIT;
`;

await new Promise((resolve, reject) => {
  const psql = spawn('docker', [
    'compose', 'exec', '-T', 'postgres',
    'psql', '-X', '-v', 'ON_ERROR_STOP=1', '-U', 'bandage', '-d', 'bandage',
  ], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  psql.on('error', reject);
  psql.stdin.on('error', reject);
  psql.on('close', (code, signal) => {
    if (code === 0) resolve();
    else reject(new Error(`Catalog import failed (${signal ?? code}).`));
  });
  psql.stdin.end(sql);
});

console.log(`Imported ${categories.length} categories and ${products.length} products.`);
