import { describe, expect, it } from "vitest";
import { filterOrders, type OrderFilters } from "./orderFilters";
import { orderFixtures } from "@/lib/fixtures/orders";

const defaults: OrderFilters = {
  category: "all",
  state: "all",
  sortBy: "newest",
  searchQuery: "",
};

const ids = (orders: ReturnType<typeof filterOrders>) => orders.map((order) => order.id);

describe("filterOrders", () => {
  it("keeps every order and sorts newest first by default", () => {
    expect(ids(filterOrders(orderFixtures, defaults))).toEqual([
      "escrow-2004",
      "escrow-2002",
      "escrow-2001",
      "escrow-2003",
    ]);
  });

  it("does not mutate the array it was given", () => {
    const original = [...orderFixtures];
    filterOrders(orderFixtures, { ...defaults, sortBy: "price-low" });
    expect(orderFixtures).toEqual(original);
  });

  it("filters by category", () => {
    expect(ids(filterOrders(orderFixtures, { ...defaults, category: "Physical" }))).toEqual([
      "escrow-2001",
      "escrow-2003",
    ]);
    expect(filterOrders(orderFixtures, { ...defaults, category: "Digital" })).toHaveLength(1);
  });

  it("filters by escrow state", () => {
    expect(ids(filterOrders(orderFixtures, { ...defaults, state: "funded" }))).toEqual(["escrow-2002"]);
    expect(filterOrders(orderFixtures, { ...defaults, state: "released" })).toHaveLength(1);
    expect(filterOrders(orderFixtures, { ...defaults, state: "in_escrow" })).toHaveLength(0);
  });

  it("searches item, id, buyer and seller case-insensitively", () => {
    expect(ids(filterOrders(orderFixtures, { ...defaults, searchQuery: "KEYBOARD" }))).toEqual(["escrow-2001"]);
    expect(ids(filterOrders(orderFixtures, { ...defaults, searchQuery: "2002" }))).toEqual(["escrow-2002"]);
    expect(ids(filterOrders(orderFixtures, { ...defaults, searchQuery: "ngozi" }))).toEqual(["escrow-2004"]);
    expect(ids(filterOrders(orderFixtures, { ...defaults, searchQuery: "amara" }))).toEqual([
      "escrow-2004",
      "escrow-2001",
      "escrow-2003",
    ]);
  });

  it("ignores surrounding whitespace in the search query", () => {
    expect(ids(filterOrders(orderFixtures, { ...defaults, searchQuery: "  vintage film camera  " }))).toEqual([
      "escrow-2003",
    ]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterOrders(orderFixtures, { ...defaults, searchQuery: "not a real order" })).toEqual([]);
  });

  it("sorts by oldest, highest price and lowest price", () => {
    expect(ids(filterOrders(orderFixtures, { ...defaults, sortBy: "oldest" }))).toEqual([
      "escrow-2003",
      "escrow-2001",
      "escrow-2002",
      "escrow-2004",
    ]);
    expect(ids(filterOrders(orderFixtures, { ...defaults, sortBy: "price-high" }))).toEqual([
      "escrow-2002",
      "escrow-2003",
      "escrow-2001",
      "escrow-2004",
    ]);
    expect(ids(filterOrders(orderFixtures, { ...defaults, sortBy: "price-low" }))).toEqual([
      "escrow-2004",
      "escrow-2001",
      "escrow-2003",
      "escrow-2002",
    ]);
  });

  it("combines search, category, state and sort", () => {
    const result = filterOrders(orderFixtures, {
      category: "Physical",
      state: "disputed",
      sortBy: "price-low",
      searchQuery: "camera",
    });
    expect(ids(result)).toEqual(["escrow-2003"]);
  });
});
