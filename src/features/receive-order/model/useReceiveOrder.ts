import { useState } from 'react';
import { useDispatch } from 'react-redux';

import { orderMarkedIssued, useOrders, type Order } from '@/entities/order';
import { formatProductEntitlement, getProductWearEntitlement, mockProducts } from '@/entities/product';
import { mockUser } from '@/entities/user';
import {
  getDaysForPeriod,
  getLocalDate,
  useWardrobeItems,
  wardrobeItemsAdded,
} from '@/entities/wardrobe-item';
import type { UniformEligibilityProfile } from '@/shared/model';
import {
  formatWearConflictMessage,
  getUnexpiredWearConflicts,
  receiveOrder,
} from './receiveOrder';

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
  const { items: wardrobeItems } = useWardrobeItems();
  const [error, setError] = useState('');
  const blockedItems = getUnexpiredWearConflicts(order, wardrobeItems);
  const blockedMessage = blockedItems.length
    ? formatWearConflictMessage(blockedItems)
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
          receiveError.message.startsWith('Повторное получение пока недоступно:')
          ? receiveError.message
          : 'Не удалось записать получение. Проверьте заявку и свободное место в хранилище браузера, затем повторите попытку.',
      );
    }
  };

  return { error, receiptItems, blockedItems, blockedMessage, handleConfirm };
}
