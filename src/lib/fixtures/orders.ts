import type { EscrowTransaction } from "@/lib/escrowData";

/**
 * Typed sample orders for the order workspace and the order filter tests.
 *
 * Production order data comes from the orders API. These fixtures exist so the
 * local demo order and the unit tests render the same shape, and so a change
 * to `EscrowTransaction` breaks the fixtures at compile time instead of
 * silently leaving stale demo data behind.
 *
 * Dates are fixed rather than relative so sorting assertions stay stable.
 */
export const orderFixtures: EscrowTransaction[] = [
  {
    id: "escrow-2001",
    assetName: "Mechanical Keyboard",
    assetCategory: "Physical",
    priceXLM: 180,
    seller: { name: "Amara Okafor", address: "GBAMARAOKAFORXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" },
    buyer: { name: "Tunde Bello", address: "GBTUNDEBELLOXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" },
    currentState: "in_transit",
    createdAt: "2026-11-18T09:00:00.000Z",
    deliveryDeadline: "2026-11-25T09:00:00.000Z",
    disputeDeadline: "2026-11-28T09:00:00.000Z",
    autoReleaseAt: "2026-12-01T09:00:00.000Z",
    events: [
      {
        id: "ev-2001-1",
        state: "funded",
        label: "Payment locked",
        timestamp: "2026-11-18T09:05:00.000Z",
        actor: "buyer",
        description: "The buyer locked 180 XLM in the escrow contract.",
      },
      {
        id: "ev-2001-2",
        state: "in_transit",
        label: "Marked as shipped",
        timestamp: "2026-11-19T14:30:00.000Z",
        actor: "seller",
        description: "Tracking details were added by the seller.",
      },
    ],
  },
  {
    id: "escrow-2002",
    assetName: "Brand Identity Package",
    assetCategory: "Service",
    priceXLM: 950,
    seller: { name: "Tunde Bello", address: "GBTUNDEBELLOXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" },
    buyer: { name: "Chidi Eze", address: "GBCHIDIEZEXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" },
    currentState: "funded",
    createdAt: "2026-11-22T11:30:00.000Z",
    deliveryDeadline: "2026-12-06T11:30:00.000Z",
    disputeDeadline: "2026-12-09T11:30:00.000Z",
    autoReleaseAt: "2026-12-12T11:30:00.000Z",
    events: [
      {
        id: "ev-2002-1",
        state: "funded",
        label: "Payment locked",
        timestamp: "2026-11-22T11:35:00.000Z",
        actor: "buyer",
        description: "The buyer locked 950 XLM in the escrow contract.",
      },
    ],
  },
  {
    id: "escrow-2003",
    assetName: "Vintage Film Camera",
    assetCategory: "Physical",
    priceXLM: 420,
    seller: { name: "Chidi Eze", address: "GBCHIDIEZEXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" },
    buyer: { name: "Amara Okafor", address: "GBAMARAOKAFORXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" },
    currentState: "disputed",
    createdAt: "2026-11-10T16:45:00.000Z",
    deliveryDeadline: "2026-11-17T16:45:00.000Z",
    disputeDeadline: "2026-11-20T16:45:00.000Z",
    autoReleaseAt: "2026-11-23T16:45:00.000Z",
    events: [
      {
        id: "ev-2003-1",
        state: "funded",
        label: "Payment locked",
        timestamp: "2026-11-10T16:50:00.000Z",
        actor: "buyer",
        description: "The buyer locked 420 XLM in the escrow contract.",
      },
      {
        id: "ev-2003-2",
        state: "disputed",
        label: "Dispute opened",
        timestamp: "2026-11-16T10:00:00.000Z",
        actor: "buyer",
        description: "The buyer reported that the item arrived damaged.",
      },
    ],
  },
  {
    id: "escrow-2004",
    assetName: "Lo-fi Sample Pack",
    assetCategory: "Digital",
    priceXLM: 35,
    seller: { name: "Amara Okafor", address: "GBAMARAOKAFORXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" },
    buyer: { name: "Ngozi Ade", address: "GBNGOZIADEXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" },
    currentState: "released",
    createdAt: "2026-11-25T08:15:00.000Z",
    deliveryDeadline: "2026-11-27T08:15:00.000Z",
    disputeDeadline: "2026-11-30T08:15:00.000Z",
    autoReleaseAt: "2026-12-03T08:15:00.000Z",
    events: [
      {
        id: "ev-2004-1",
        state: "funded",
        label: "Payment locked",
        timestamp: "2026-11-25T08:20:00.000Z",
        actor: "buyer",
        description: "The buyer locked 35 XLM in the escrow contract.",
      },
      {
        id: "ev-2004-2",
        state: "released",
        label: "Payment released",
        timestamp: "2026-11-26T09:10:00.000Z",
        actor: "buyer",
        description: "The buyer confirmed delivery and released the payment.",
      },
    ],
  },
];

/** The order the local demo workspace opens with. */
export const defaultOrderFixture = orderFixtures[0];
