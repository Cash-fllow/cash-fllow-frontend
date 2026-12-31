import type { Product } from "@/lib/products";

/**
 * Typed listing fixtures for the storefront tests and local previews.
 *
 * They pair with `sellerProfileFixtures` by `sellerId`, so a rendered
 * storefront has a coherent set of sellers, listings and prices. Production
 * listings always come from `getMarketplaceListings` / `getSellerActiveListings`.
 */
export const listingFixtures: Product[] = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    name: "Mechanical Keyboard",
    usdPrice: 180,
    originalUsdPrice: 220,
    xlmPrice: 873,
    discountPercent: 18,
    rating: 4.8,
    reviewCount: 32,
    category: "Electronics",
    seller: "Amara Okafor",
    sellerId: "11111111-1111-4111-8111-111111111111",
    badge: "hot",
    description: "Hot-swappable 75% keyboard with a walnut case and silent switches.",
    images: [],
    sellerRating: 4.9,
    sellerSales: 48,
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    name: "Vintage Film Camera",
    usdPrice: 420,
    originalUsdPrice: 420,
    xlmPrice: 2037,
    discountPercent: 0,
    rating: 4.6,
    reviewCount: 11,
    category: "Electronics",
    seller: "Amara Okafor",
    sellerId: "11111111-1111-4111-8111-111111111111",
    badge: "new",
    description: "Serviced 35 mm rangefinder with a freshly calibrated light meter.",
    images: [],
    sellerRating: 4.9,
    sellerSales: 48,
  },
  {
    id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    name: "Brand Identity Package",
    usdPrice: 950,
    originalUsdPrice: 1200,
    xlmPrice: 4607.5,
    discountPercent: 21,
    rating: 4.9,
    reviewCount: 7,
    category: "Services",
    seller: "Tunde Bello",
    sellerId: "22222222-2222-4222-8222-222222222222",
    badge: "flash",
    description: "Logo, type system and a one-page usage guide delivered in two weeks.",
    images: [],
    sellerRating: 4.7,
    sellerSales: 16,
  },
];

export const listingFixture = listingFixtures[0];
