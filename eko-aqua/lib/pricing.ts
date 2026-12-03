export function netPrice(price: number, discountPercent: number) {
  const discount = Math.min(40, Math.max(0, discountPercent));
  return Math.round((price * (100 - discount)) / 100);
}
