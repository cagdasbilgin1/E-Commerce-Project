export function isExpired(month, year) {
  const today = new Date();
  return year < today.getFullYear() || (Number(year) === today.getFullYear() && month < today.getMonth() + 1);
}

// This test card lets the training checkout demonstrate installments when
// Workintech returns only saved card details.
const demoCardNumber = '4242424242424242';

export function hasDemoInstallments(card) {
  return card.payment_options == null && card.installments == null &&
    String(card.card_no ?? '').replace(/[ -]/g, '') === demoCardNumber;
}

export function installmentCounts(card) {
  if (hasDemoInstallments(card)) return [1, 2, 3];

  const offers = card.payment_options ?? card.installments;
  if (!Array.isArray(offers)) return [1];

  const counts = offers.map(offer => Number(offer?.installments ?? offer?.count ?? offer));
  return [...new Set([1, ...counts.filter(count => Number.isSafeInteger(count) && count > 1)])]
    .sort((a, b) => a - b);
}
