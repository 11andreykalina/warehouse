import type { Product } from './types';

export type ProductProfileSizes = {
  clothingSize?: string;
  shoeSize?: string;
  headSize?: string;
  height?: number;
};

export function getProductProfileSize(
  product: Pick<Product, 'categoryId' | 'availableSizes'>,
  profileSizes: ProductProfileSizes,
): string | undefined {
  if (product.categoryId === 'headwear') {
    return profileSizes.headSize?.trim() || undefined;
  }

  if (product.categoryId === 'footwear') {
    return profileSizes.shoeSize?.trim() || undefined;
  }

  const clothingSize = profileSizes.clothingSize?.trim();
  if (!clothingSize) {
    return undefined;
  }

  const growthSizes = product.availableSizes.some((size) => /^\d+-\d+$/.test(size));
  const baseSize = clothingSize.match(/^(\d+)(?:-\d+)?$/)?.[1];
  if (growthSizes && baseSize && profileSizes.height !== undefined) {
    const growthGroup = getGrowthGroup(profileSizes.height);
    if (growthGroup !== undefined) {
      return `${baseSize}-${growthGroup}`;
    }
  }

  if (product.availableSizes.includes(clothingSize)) {
    return clothingSize;
  }

  return product.availableSizes.includes(baseSize ?? '') ? baseSize : clothingSize;
}

function getGrowthGroup(height: number): number | undefined {
  const firstGroupHeight = 158;
  const growthGroupHeight = 6;
  const groupCount = 6;

  if (!Number.isFinite(height) || height < firstGroupHeight || height >= firstGroupHeight + growthGroupHeight * groupCount) {
    return undefined;
  }

  return Math.floor((height - firstGroupHeight) / growthGroupHeight) + 1;
}
