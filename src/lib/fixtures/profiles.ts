import type { SellerProfile } from "@/lib/listings";

/**
 * Typed seller profiles shared by the storefront tests and local previews.
 *
 * Storefront data is read from Supabase in production. These fixtures keep the
 * test data in one place and make the `SellerProfile` contract explicit: a
 * field added to the query must be added here too.
 */
export const sellerProfileFixtures: SellerProfile[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    displayName: "Amara Okafor",
    avatarUrl: null,
    bio: "Mechanical keyboards, film cameras and other well-kept hardware.",
    stellarAddress: "GBAMARAOKAFORXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
    sellerRating: 4.9,
    sellerSales: 48,
    memberSince: "2025-01-15T00:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    displayName: "Tunde Bello",
    avatarUrl: null,
    bio: "Brand systems, type and illustration for small teams.",
    stellarAddress: "GBTUNDEBELLOXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
    sellerRating: 4.7,
    sellerSales: 16,
    memberSince: "2025-03-02T00:00:00.000Z",
  },
];

export const sellerProfileFixture = sellerProfileFixtures[0];
