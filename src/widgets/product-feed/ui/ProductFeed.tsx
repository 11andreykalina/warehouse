import { FeedGrid } from '@/shared/ui';
import { getProductProfileSize, ProductCard, type Product } from '@/entities/product';
import { getCurrentUser } from '@/features/auth-by-badge';
import type { UniformEligibilityProfile } from '@/shared/model';
import { getProductFeedViewModel } from '../model/productFeed';

export function ProductFeed({
  products,
  entitlementProfile,
}: {
  products: Product[];
  entitlementProfile?: UniformEligibilityProfile;
}) {
  const feedItems = getProductFeedViewModel(products, entitlementProfile);
  const profileSizes = getCurrentUser().measurements;

  return (
    <FeedGrid>
      {feedItems.map(({ product, entitlements, categoryName }) => (
        <ProductCard
          key={product.id}
          product={product}
          entitlements={entitlements}
          categoryName={categoryName}
          recommendedSize={getProductProfileSize(product, profileSizes)}
        />
      ))}
    </FeedGrid>
  );
}
