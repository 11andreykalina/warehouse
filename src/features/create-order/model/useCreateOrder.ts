import { useState } from 'react';
import { useDispatch } from 'react-redux';

import { cartCleared, useCartItems } from '@/entities/cart';
import { createOrder, orderAdded, useOrders, type Order } from '@/entities/order';
import { getDuplicateProductIds } from '@/shared/lib';
import {
  formatWearPeriodConflictMessage,
  getItemsWithUnexpiredWearPeriods,
  useWardrobeData,
} from '@/entities/wardrobe-item';

export function useCreateOrder(onSubmitted: (order: Order) => void) {
  const dispatch = useDispatch();
  const items = useCartItems();
  const orders = useOrders();
  const pendingOrderItems = orders
    .filter((order) => order.status !== 'issued')
    .flatMap((order) => order.items);
  const { items: wardrobeItems, error: wardrobeError } = useWardrobeData();
  const [error, setError] = useState('');
  const cartProductIds = new Set(items.map((item) => item.productId));
  const hasDuplicateProducts = getDuplicateProductIds([
    ...items,
    ...pendingOrderItems,
  ]).some((productId) => cartProductIds.has(productId));
  const duplicateMessage = hasDuplicateProducts
    ? 'В заявке может быть только одна единица каждой позиции. Удалите товары, уже ожидающие выдачи.'
    : undefined;
  const blockedItems = getItemsWithUnexpiredWearPeriods(
    items.map((item) => item.productId),
    wardrobeItems,
  );
  const blockedMessage = blockedItems.length
    ? formatWearPeriodConflictMessage(blockedItems)
    : undefined;
  const canSubmit =
    items.length > 0 &&
    blockedItems.length === 0 &&
    !hasDuplicateProducts &&
    !wardrobeError;

  const handleSubmit = () => {
    if (items.length === 0) {
      setError('Добавьте хотя бы одну позицию перед отправкой заявки.');
      return;
    }

    if (wardrobeError) {
      setError(wardrobeError);
      return;
    }

    if (blockedMessage) {
      setError(blockedMessage);
      return;
    }

    if (duplicateMessage) {
      setError(duplicateMessage);
      return;
    }

    try {
      const order = createOrder(items);
      dispatch(orderAdded(order));
      dispatch(cartCleared());
      onSubmitted(order);
    } catch (submitError) {
      console.error('Could not submit issue request.', submitError);
      setError('Не удалось сохранить заявку. Повторите попытку.');
    }
  };

  return {
    items,
    error,
    blockedMessage,
    duplicateMessage,
    wardrobeError,
    canSubmit,
    handleSubmit,
  };
}
