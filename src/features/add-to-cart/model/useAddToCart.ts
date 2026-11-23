import { useState } from 'react';
import { useDispatch } from 'react-redux';

import { cartItemAdded } from '@/entities/cart';
import {
  formatWearPeriodConflictMessage,
  getItemsWithUnexpiredWearPeriods,
  useWardrobeData,
} from '@/entities/wardrobe-item';

export function useAddToCart(productId: string, size: string) {
  const dispatch = useDispatch();
  const { items: wardrobeItems, error: wardrobeError } = useWardrobeData();
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');
  const blockedItems = getItemsWithUnexpiredWearPeriods([productId], wardrobeItems);
  const blockedMessage = blockedItems.length
    ? formatWearPeriodConflictMessage(blockedItems)
    : undefined;

  const handleAdd = () => {
    if (wardrobeError) {
      setError(wardrobeError);
      return;
    }

    if (blockedMessage) {
      setError(blockedMessage);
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
    isBlocked: Boolean(wardrobeError || blockedMessage),
    blockedMessage,
    wardrobeError,
    handleAdd,
  };
}
