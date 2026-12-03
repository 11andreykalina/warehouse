export function getDuplicateProductIds(
  items: Iterable<{ productId: string; quantity: number }>,
): string[] {
  const quantities = new Map<string, number>();

  for (const item of items) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }

  return [...quantities]
    .filter(([, quantity]) => quantity > 1)
    .map(([productId]) => productId);
}
