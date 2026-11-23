import { useState } from 'react';
import { useDispatch } from 'react-redux';

import { cartItemsAdded } from '@/entities/cart';
import type { Product } from '@/entities/product';
import {
  formatWearPeriodConflictMessage,
  getItemsWithUnexpiredWearPeriods,
  useWardrobeData,
} from '@/entities/wardrobe-item';

export function useAddOutfitToCart(products: Product[], disabled: boolean) {
  const dispatch = useDispatch();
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
  const isButtonDisabled =
    disabled || products.length === 0 || Boolean(wardrobeError) || blockedItems.length > 0;

  const handleOpen = () => {
    setSelectedSizes({});
    setDialogOpen(true);
  };

  const handleSizeChange = (productId: string, size: string) => {
    setSelectedSizes((current) => ({ ...current, [productId]: size }));
  };

  const handleAdd = () => {
    if (!hasAllSizes || blockedMessage || wardrobeError) return;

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
    wardrobeError,
    isButtonDisabled,
    handleOpen,
    handleSizeChange,
    handleAdd,
    handleCloseDialog,
    handleCloseNotification,
  };
}
