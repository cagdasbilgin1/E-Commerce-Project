export const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const lineTotalCents = ({ product, count }) => Math.round(product.price * 100) * count;
export const selectedTotalCents = cart => cart.reduce((sum, item) => sum + (item.checked ? lineTotalCents(item) : 0), 0);

export function orderTotals(cart) {
  const totalCents = selectedTotalCents(cart);
  const shippingCents = cart.some(item => item.checked) ? 2999 : 0;
  const discountCents = totalCents >= 15000 ? shippingCents : 0;
  const grandTotalCents = totalCents + shippingCents - discountCents;
  return { totalCents, shippingCents, discountCents, grandTotalCents };
}
