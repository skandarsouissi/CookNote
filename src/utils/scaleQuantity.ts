export const BASE_SERVINGS = 2;

export function scaleQuantity(
  quantity: number,
  servings: number,
  baseServings = BASE_SERVINGS,
): number {
  if (
    !Number.isFinite(quantity) ||
    quantity < 0 ||
    !Number.isInteger(servings) ||
    servings < 1 ||
    servings > 8 ||
    !Number.isFinite(baseServings) ||
    baseServings <= 0
  ) {
    throw new RangeError('Quantité ou nombre de personnes invalide.');
  }
  return quantity * servings / baseServings;
}

const quantityFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 2,
});

export function formatQuantity(quantity: number): string {
  return quantityFormatter.format(quantity);
}
