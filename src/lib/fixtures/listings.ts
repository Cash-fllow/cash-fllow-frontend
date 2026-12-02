import type { Product } from "@/lib/products";

export const listingFixture: Product = {
  id: "33333333-3333-4333-8333-333333333333",
  name: "Stellar Hardware Wallet",
  usdPrice: 129,
  originalUsdPrice: 159,
  xlmPrice: 860,
  discountPercent: 19,
  rating: 4.7,
  reviewCount: 32,
  category: "Electronics",
  seller: "Nova Goods",
  sellerId: "11111111-1111-4111-8111-111111111111",
  badge: "new",
  description: "Hardware wallet fixture listing for local development and tests.",
  images: [],
  sellerRating: 4.9,
  sellerSales: 48,
};

export const listingFixtures: Product[] = [listingFixture];
