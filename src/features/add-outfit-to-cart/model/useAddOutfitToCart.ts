import { useState } from 'react';
import { useDispatch } from 'react-redux';

import { cartItemsAdded, useCartItems } from '@/entities/cart';
import { useOrders } from '@/entities/order';
import type { Product } from '@/entities/product';
import { getDuplicateProductIds } from '@/shared/lib';
import {
  formatWearPeriodConflictMessage,
  getItemsWithUnexpiredWearPeriods,
  useWardrobeData,
} from '@/entities/wardrobe-item';

export function useAddOutfitToCart(products: Product[], disabled: boolean) {
  const dispatch = useDispatch();
  const cartItems = useCartItems();
  const orders = useOrders();
  const pendingOrderItems = orders
    .filter((order) => order.status !== 'issued')
    .flatMap((order) => order.items);
  const { items: wardrobeItems, error: wardrobeError } = useWardrobeData();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [notificationOpen, setNotificationOpen] = useState(false);
  const hasAllSizes = products.length > 0 && products.every((product) => selectedSizes[product.id]);
  const blockedItems = getItemsWithUnexpiredWearPeriods(
    products.map((product) => product.id),
    wardrobeItems,
  );
  const blockedMessage = blockedItems.length
    ? formatWearPeriodConflictMessage(blockedItems)
    : undefined;
  const outfitProductIds = new Set(products.map((product) => product.id));
  const hasDuplicateProducts = getDuplicateProductIds([
    ...cartItems,
    ...pendingOrderItems,
    ...products.map((product) => ({ productId: product.id, quantity: 1 })),
  ]).some((productId) => outfitProductIds.has(productId));
  const duplicateMessage = hasDuplicateProducts
    ? 'В заявке уже есть эти позиции или комплект содержит повторяющиеся товары. Каждую позицию можно добавить только один раз.'
    : undefined;
  const isButtonDisabled =
    disabled ||
    products.length === 0 ||
    Boolean(wardrobeError) ||
    blockedItems.length > 0 ||
    hasDuplicateProducts;

  const handleOpen = () => {
    setSelectedSizes({});
    setDialogOpen(true);
  };

  const handleSizeChange = (productId: string, size: string) => {
    setSelectedSizes((current) => ({ ...current, [productId]: size }));
  };

  const handleAdd = () => {
    if (!hasAllSizes || blockedMessage || duplicateMessage || wardrobeError) return;

    dispatch(
      cartItemsAdded(
        products.map((product) => ({ productId: product.id, size: selectedSizes[product.id] })),
      ),
    );
    setDialogOpen(false);
    setNotificationOpen(true);
  };

  const handleCloseDialog = () => setDialogOpen(false);
  const handleCloseNotification = () => setNotificationOpen(false);

  return {
    dialogOpen,
    selectedSizes,
    notificationOpen,
    hasAllSizes,
    blockedMessage,
    duplicateMessage,
    wardrobeError,
    isButtonDisabled,
    handleOpen,
    handleSizeChange,
    handleAdd,
    handleCloseDialog,
    handleCloseNotification,
  };
}
