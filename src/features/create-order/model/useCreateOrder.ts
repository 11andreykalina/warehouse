import { useState } from 'react';
import { useDispatch } from 'react-redux';

import { cartCleared, useCartItems } from '@/entities/cart';
import { createOrder, orderAdded, type Order } from '@/entities/order';
import {
  formatWearPeriodConflictMessage,
  getItemsWithUnexpiredWearPeriods,
  useWardrobeData,
} from '@/entities/wardrobe-item';

export function useCreateOrder(onSubmitted: (order: Order) => void) {
  const dispatch = useDispatch();
  const items = useCartItems();
  const { items: wardrobeItems, error: wardrobeError } = useWardrobeData();
  const [error, setError] = useState('');
  const blockedItems = getItemsWithUnexpiredWearPeriods(
    items.map((item) => item.productId),
    wardrobeItems,
  );
  const blockedMessage = blockedItems.length
    ? formatWearPeriodConflictMessage(blockedItems)
    : undefined;
  const canSubmit = items.length > 0 && blockedItems.length === 0 && !wardrobeError;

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

  return { items, error, blockedMessage, wardrobeError, canSubmit, handleSubmit };
}
