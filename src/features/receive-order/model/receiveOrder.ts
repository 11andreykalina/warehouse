import type { Order } from '@/entities/order';
import { mockCategories } from '@/entities/category';
import {
  getProductWearEntitlement,
  mockProducts,
} from '@/entities/product';
import type { UniformEligibilityProfile } from '@/shared/model';
import {
  addDaysToDate,
  getDaysForPeriod,
  getLocalDate,
  type WardrobeItem,
} from '@/entities/wardrobe-item';

export function getUnexpiredWearConflicts(
  order: Order,
  wardrobeItems: WardrobeItem[],
  today = getLocalDate(),
): WardrobeItem[] {
  const requestedProductIds = new Set(order.items.map((item) => item.productId));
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

export function formatWearConflictMessage(items: WardrobeItem[]): string {
  const details = items
    .map((item) => `${item.name} (срок носки предыдущей выдачи заканчивается ${item.expiresAt})`)
    .join('; ');
  return `Повторное получение пока недоступно: ${details}.`;
}

export function receiveOrder(
  order: Order,
  profile: UniformEligibilityProfile,
  wardrobeItems: WardrobeItem[],
): Omit<WardrobeItem, 'id'>[] {
  if (order.status === 'issued') {
    throw new Error('The order is already issued.');
  }

  const issuedAt = getLocalDate();
  const conflicts = getUnexpiredWearConflicts(order, wardrobeItems, issuedAt);
  if (conflicts.length > 0) {
    throw new Error(formatWearConflictMessage(conflicts));
  }

  return order.items.flatMap((orderItem, itemIndex) => {
    const product = mockProducts.find((candidate) => candidate.id === orderItem.productId);
    if (!product) {
      throw new Error(`Product ${orderItem.productId} is missing from the catalog.`);
    }

    const entitlement = getProductWearEntitlement(product, profile);

    const wearPeriodDays = getDaysForPeriod(issuedAt, entitlement.period);
    const expiresAt = addDaysToDate(issuedAt, wearPeriodDays);
    const category =
      mockCategories.find((candidate) => candidate.id === product.categoryId)?.name ??
      'Форменное имущество';

    return Array.from({ length: orderItem.quantity }, (_, quantityIndex) => ({
      productId: product.id,
      name: product.name,
      image: product.image,
      season: product.season,
      category,
      size: orderItem.size,
      issuedAt,
      wearPeriodDays,
      expiresAt,
      status: 'active' as const,
      sourceOrderId: order.id,
      sourceOrderItemId: `${itemIndex}-${quantityIndex}`,
    }));
  });
}
