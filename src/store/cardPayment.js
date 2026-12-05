export const demoCardNumber = '4242424242424242';

export function isExpired(month, year) {
  const today = new Date();
  return year < today.getUTCFullYear() || (Number(year) === today.getUTCFullYear() && month < today.getUTCMonth() + 1);
}

export function installmentCounts(card) {
  return card.payment_options ?? [1];
}
