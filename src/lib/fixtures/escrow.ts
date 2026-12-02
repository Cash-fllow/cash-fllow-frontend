import type { EscrowTransaction } from "@/lib/escrowData";

export const escrowTransactionFixture: EscrowTransaction = {
  id: "escrow-fixture-0001",
  assetName: "Fixture: Digital License",
  assetCategory: "Digital",
  priceXLM: 2500,
  seller: { name: "Nova Goods", address: "GBXY…SELLER" },
  buyer: { name: "Buyer Fixture", address: "GCDA…BUYER" },
  currentState: "in_transit",
  createdAt: "2026-01-10T09:00:00.000Z",
  deliveryDeadline: "2026-01-17T09:00:00.000Z",
  disputeDeadline: "2026-01-20T09:00:00.000Z",
  autoReleaseAt: "2026-01-23T09:00:00.000Z",
  events: [
    {
      id: "ev-fixture-1",
      state: "funded",
      label: "Escrow Funded",
      timestamp: "2026-01-10T09:05:00.000Z",
      actor: "buyer",
      description: "Escrow funded by the buyer.",
    },
    {
      id: "ev-fixture-2",
      state: "in_transit",
      label: "Delivery Proof Submitted",
      timestamp: "2026-01-11T10:00:00.000Z",
      actor: "seller",
      description: "Seller marked the item in transit.",
    },
  ],
};

export const escrowTransactionFixtures: EscrowTransaction[] = [escrowTransactionFixture];
