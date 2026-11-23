import { getLocalDate } from './expiration';
import type { WardrobeItem } from './types';

export function getItemsWithUnexpiredWearPeriods(
  productIds: Iterable<string>,
  wardrobeItems: WardrobeItem[],
  today = getLocalDate(),
): WardrobeItem[] {
  const requestedProductIds = new Set(productIds);
  const conflicts = new Map<string, WardrobeItem>();

  for (const item of wardrobeItems) {
    if (
      requestedProductIds.has(item.productId) &&
      item.expiresAt > today &&
      !conflicts.has(item.productId)
    ) {
      conflicts.set(item.productId, item);
    }
  }

  return [...conflicts.values()];
}

export function formatWearPeriodConflictMessage(items: WardrobeItem[]): string {
  const details = items
    .map((item) => `${item.name} (повторно доступна с ${item.expiresAt})`)
    .join('; ');
  return `Нельзя добавить или получить эти позиции до окончания срока носки предыдущей выдачи: ${details}.`;
}
