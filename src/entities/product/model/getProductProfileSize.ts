import type { Product } from './types';

export type ProductProfileSizes = {
  clothingSize?: string;
  shoeSize?: string;
  headSize?: string;
};

export function getProductProfileSize(
  product: Pick<Product, 'categoryId'>,
  profileSizes: ProductProfileSizes,
): string | undefined {
  const size =
    product.categoryId === 'headwear'
      ? profileSizes.headSize
      : product.categoryId === 'footwear'
        ? profileSizes.shoeSize
        : profileSizes.clothingSize;

  return size?.trim() || undefined;
}
