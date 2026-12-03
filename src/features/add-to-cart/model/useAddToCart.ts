import { useState } from 'react';
import { useDispatch } from 'react-redux';

import { cartItemAdded, useCartItems } from '@/entities/cart';
import { useOrders } from '@/entities/order';
import {
  formatWearPeriodConflictMessage,
  getItemsWithUnexpiredWearPeriods,
  useWardrobeData,
} from '@/entities/wardrobe-item';
import { getDuplicateProductIds } from '@/shared/lib';

export function useAddToCart(productId: string, size: string) {
  const dispatch = useDispatch();
  const cartItems = useCartItems();
  const orders = useOrders();
  const pendingOrderItems = orders
    .filter((order) => order.status !== 'issued')
    .flatMap((order) => order.items);
  const { items: wardrobeItems, error: wardrobeError } = useWardrobeData();
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');
  const duplicateMessage = getDuplicateProductIds([
    ...cartItems,
    ...pendingOrderItems,
    { productId, quantity: 1 },
  ]).length
    ? 'После подтверждения эта позиция будет добавлена в корзину.'
    : undefined;
  const visibleDuplicateMessage = added ? undefined : duplicateMessage;
  const blockedItems = getItemsWithUnexpiredWearPeriods([productId], wardrobeItems);
  const blockedMessage = blockedItems.length
    ? formatWearPeriodConflictMessage(blockedItems)
    : undefined;

  const handleAdd = () => {
    if (wardrobeError) {
      setError(wardrobeError);
      return;
    }

    if (blockedMessage || duplicateMessage) {
      setError(duplicateMessage ?? blockedMessage ?? '');
      return;
    }

    try {
      dispatch(cartItemAdded({ productId, size }));
      setAdded(true);
      setError('');
    } catch (addError) {
      console.error('Could not add the item to the issue request.', addError);
      setError('Не удалось добавить позицию. Попробуйте ещё раз.');
    }
  };

  return {
    added,
    error,
    isBlocked: Boolean(wardrobeError || blockedMessage || duplicateMessage),
    blockedMessage,
    duplicateMessage: visibleDuplicateMessage,
    wardrobeError,
    handleAdd,
  };
}
