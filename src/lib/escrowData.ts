import { defaultOrderFixture } from "@/lib/fixtures/orders";

export type EscrowState = "funded" | "in_escrow" | "in_transit" | "released" | "disputed";

export interface EscrowTransaction {
  id: string;
  assetName: string;
  assetCategory: "Digital" | "Physical" | "Service";
  priceXLM: number;
  seller: {
    name: string;
    address: string;
  };
  buyer: {
    name: string;
    address: string;
  };
  currentState: EscrowState;
  createdAt: string;
  deliveryDeadline: string;
  disputeDeadline: string;
  autoReleaseAt: string;
  events: EscrowEvent[];
}

export interface EscrowEvent {
  id: string;
  state: EscrowState;
  label: string;
  timestamp: string;
  actor: "buyer" | "seller" | "system";
  description: string;
}

export const ESCROW_STATES: { state: EscrowState; label: string; icon: string }[] = [
  { state: "funded", label: "Funded", icon: "💰" },
  { state: "in_escrow", label: "In Escrow", icon: "🔒" },
  { state: "in_transit", label: "In Transit", icon: "📦" },
  { state: "released", label: "Released", icon: "✅" },
];

/** The order the local OrderDetails demo opens with. */
export const mockTransaction: EscrowTransaction = defaultOrderFixture;
