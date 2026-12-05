import { commerceApi } from '../api/accountApi';

let pendingRequest = Promise.resolve();
const guestImports = new Map();

export function queueCartRequest(request) {
  const pending = pendingRequest.then(request);
  pendingRequest = pending.catch(() => {});
  return pending;
}

export function changeSavedCart(token, change, items, key = crypto.randomUUID()) {
  return commerceApi.post('/cart', { request_key: key, change, items }, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

function readSavedCart(token) {
  return commerceApi.get('/cart', { headers: { Authorization: `Bearer ${token}` } });
}

export function restoreSavedCart(token, owner, getGuestItems) {
  return queueCartRequest(async () => {
    const migration = guestImports.get(owner) ?? { counts: new Map(), pending: null };
    let saved;

    while (true) {
      if (!migration.pending) {
        const snapshot = getGuestItems().map(({ product, count }) => ({
          product_id: product.id, count: Math.min(count, 10000),
        }));
        const items = snapshot.map(item => ({
          ...item, count: item.count - (migration.counts.get(item.product_id) ?? 0),
        })).filter(item => item.count > 0);
        if (items.length) {
          migration.pending = { key: crypto.randomUUID(), items, snapshot };
          guestImports.set(owner, migration);
        } else if (saved) {
          return saved;
        } else {
          saved = (await readSavedCart(token)).data;
          continue;
        }
      }

      // Keep the key until the response arrives so a retried sign-in cannot add the same guest items twice.
      const { key, items, snapshot } = migration.pending;
      saved = (await changeSavedCart(token, 'ADD', items, key)).data;
      migration.counts = new Map(snapshot.map(item => [item.product_id, item.count]));
      migration.pending = null;
    }
  });
}

export function finishGuestImport(owner) {
  guestImports.delete(owner);
}
