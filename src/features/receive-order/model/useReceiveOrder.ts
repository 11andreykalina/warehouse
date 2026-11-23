import { useState } from 'react';
import { useDispatch } from 'react-redux';

import { orderMarkedIssued, useOrders, type Order } from '@/entities/order';
import { formatProductEntitlement, getProductWearEntitlement, mockProducts } from '@/entities/product';
import { mockUser } from '@/entities/user';
import {
  getDaysForPeriod,
  formatWearPeriodConflictMessage,
  getLocalDate,
  getItemsWithUnexpiredWearPeriods,
  useWardrobeData,
  wardrobeItemsAdded,
} from '@/entities/wardrobe-item';
import type { UniformEligibilityProfile } from '@/shared/model';
import { receiveOrder } from './receiveOrder';

const entitlementProfile: UniformEligibilityProfile = {
  gender: mockUser.measurements.gender ?? 'male',
  rankGroup: mockUser.service.rankGroup,
  service: mockUser.service.uniformService,
  duties: mockUser.service.uniformDuties,
  conditions: mockUser.service.uniformConditions,
};

export function useReceiveOrder(order: Order, onReceived: () => void) {
  const dispatch = useDispatch();
  const orders = useOrders();
  const { items: wardrobeItems, error: wardrobeError } = useWardrobeData();
  const [error, setError] = useState('');
  const blockedItems = getItemsWithUnexpiredWearPeriods(
    order.items.map((item) => item.productId),
    wardrobeItems,
  );
  const blockedMessage = blockedItems.length
    ? formatWearPeriodConflictMessage(blockedItems)
    : undefined;
  const receiptItems = order.items.map((item) => {
    const product = mockProducts.find((candidate) => candidate.id === item.productId);
    const entitlement = product
      ? getProductWearEntitlement(product, entitlementProfile)
      : undefined;

    return {
      key: `${item.productId}-${item.size}`,
      name: product?.name ?? 'Позиция каталога',
      size: item.size,
      quantity: item.quantity,
      entitlementDescription: entitlement
        ? `Срок: ${getDaysForPeriod(getLocalDate(), entitlement.period)} дн. · ${formatProductEntitlement(entitlement)}`
        : undefined,
    };
  });

  const handleConfirm = () => {
    if (wardrobeError) {
      setError(wardrobeError);
      return;
    }

    try {
      const currentOrder = orders.find((candidate) => candidate.id === order.id);
      if (!currentOrder || currentOrder.status === 'issued') {
        throw new Error('The order no longer exists or has already been issued.');
      }

      dispatch(
        wardrobeItemsAdded(receiveOrder(currentOrder, entitlementProfile, wardrobeItems)),
      );
      dispatch(orderMarkedIssued(currentOrder.id));
      onReceived();
    } catch (receiveError) {
      console.error('Could not register order receipt.', receiveError);
      setError(
        receiveError instanceof Error &&
          receiveError.message.startsWith('Нельзя добавить или получить эти позиции')
          ? receiveError.message
          : 'Не удалось записать получение. Проверьте заявку и свободное место в хранилище браузера, затем повторите попытку.',
      );
    }
  };

  return { error, receiptItems, blockedItems, blockedMessage, wardrobeError, handleConfirm };
}
