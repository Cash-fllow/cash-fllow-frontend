import type { SellerProfile } from "@/lib/listings";

export const sellerProfileFixture: SellerProfile = {
  id: "11111111-1111-4111-8111-111111111111",
  displayName: "Nova Goods",
  avatarUrl: null,
  bio: "Curated tech and home goods.",
  stellarAddress: null,
  sellerRating: 4.9,
  sellerSales: 48,
  memberSince: "2025-01-15T00:00:00.000Z",
};

export const sellerProfileFixtures: SellerProfile[] = [sellerProfileFixture];
