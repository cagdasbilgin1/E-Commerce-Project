export function isExpired(month, year) {
  const today = new Date();
  return year < today.getFullYear() || (Number(year) === today.getFullYear() && month < today.getMonth() + 1);
}

export function installmentCounts(card) {
  const offers = card.payment_options ?? card.installments;
  const counts = Array.isArray(offers) ? offers.map(offer => Number(offer?.installments ?? offer?.count ?? offer)) : [];
  return [...new Set([1, ...counts.filter(count => Number.isSafeInteger(count) && count > 1)])].sort((a, b) => a - b);
}
