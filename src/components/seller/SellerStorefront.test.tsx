import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SellerStorefront from "./SellerStorefront";
import { listingFixtures } from "@/lib/fixtures/listings";
import { sellerProfileFixtures } from "@/lib/fixtures/profiles";

describe("SellerStorefront", () => {
  it("renders a seller profile with the listings that belong to them", () => {
    const seller = sellerProfileFixtures[0];
    const listings = listingFixtures.filter((listing) => listing.sellerId === seller.id);

    render(<SellerStorefront seller={seller} listings={listings} />);

    expect(screen.getByRole("heading", { name: seller.displayName })).toBeInTheDocument();
    expect(screen.getByText(seller.bio as string)).toBeInTheDocument();
    expect(screen.getByText("Completed sales")).toBeInTheDocument();
    expect(screen.getByText("Member since")).toBeInTheDocument();
    for (const listing of listings) {
      expect(screen.getByText(listing.name)).toBeInTheDocument();
    }
  });

  it("uses the new-shop treatment when the seller has no record or listings", () => {
    const seller = { ...sellerProfileFixtures[0], sellerRating: 0, sellerSales: 0, bio: null };

    render(<SellerStorefront seller={seller} listings={[]} />);

    expect(screen.getByText("New shop")).toBeInTheDocument();
    expect(screen.getByText("Nothing for sale right now")).toBeInTheDocument();
    expect(screen.getByText(`${seller.displayName} has no active listings.`)).toBeInTheDocument();
  });
});
