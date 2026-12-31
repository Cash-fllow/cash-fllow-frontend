import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  adminFrom: vi.fn(),
  sessionUser: null as { id: string } | null,
  readEscrow: vi.fn(),
  readAllEscrows: vi.fn(),
  readClaimableAt: vi.fn(),
  readContractAdmin: vi.fn(),
  readInvocation: vi.fn(),
  readLatestLedger: vi.fn(),
  readMediation: vi.fn(),
  readRefundRequests: vi.fn(),
  isConfirmedTx: vi.fn(),
  findEscrowRow: vi.fn(),
  applyChainState: vi.fn(),
  notify: vi.fn(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ from: h.adminFrom }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: h.sessionUser }, error: null }),
    },
  }),
}));

vi.mock("@/lib/stellar/chain", () => ({
  readEscrow: h.readEscrow,
  readAllEscrows: h.readAllEscrows,
  readClaimableAt: h.readClaimableAt,
  readContractAdmin: h.readContractAdmin,
  readInvocation: h.readInvocation,
  readLatestLedger: h.readLatestLedger,
  readMediation: h.readMediation,
  readRefundRequests: h.readRefundRequests,
  isConfirmedTx: h.isConfirmedTx,
}));

vi.mock("@/lib/orders/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/orders/server")>();
  return {
    ...actual,
    findEscrowRow: h.findEscrowRow,
    applyChainState: h.applyChainState,
    notify: h.notify,
  };
});

import { recordPayout, recordResolution, requireAdmin } from "./server";
import { parseChainId, type EscrowRow } from "@/lib/orders/server";
import { STELLAR } from "@/lib/stellar/config";
import type { OnChainEscrow } from "@/lib/stellar/chain";

const TX = "a".repeat(64);
const CONTRACT = STELLAR.escrowContractId;

const ROW = {
  id: "row-1",
  order_id: "order-1",
  buyer_id: "buyer-1",
  seller_id: "seller-1",
  asset_name: "Bike",
  price_xlm: "10",
  current_state: "disputed",
  chain_escrow_id: 7,
} as EscrowRow;

const CHAIN: OnChainEscrow = {
  id: BigInt(7),
  buyer: "GBUYER",
  seller: "GSELLER",
  token: STELLAR.xlmTokenId,
  amount: BigInt(100_000_000),
  status: "Refunded",
  metadata: null,
  arbiter: null,
};

type Result = { data?: unknown; error?: { code?: string; message?: string } | null };
type Handler = (
  table: string,
  op: "select" | "update" | "insert",
  payload: unknown,
  filters: [string, string, unknown][],
) => Result;

function makeAdmin(handler: Handler) {
  h.adminFrom.mockImplementation((table: string) => {
    let op: "select" | "update" | "insert" = "select";
    let payload: unknown;
    const filters: [string, string, unknown][] = [];
    const result = () => handler(table, op, payload, filters);
    const builder = {
      select: vi.fn(() => builder),
      eq: vi.fn((col: string, val: unknown) => {
        filters.push(["eq", col, val]);
        return builder;
      }),
      is: vi.fn((col: string, val: unknown) => {
        filters.push(["is", col, val]);
        return builder;
      }),
      or: vi.fn(() => builder),
      order: vi.fn(() => builder),
      limit: vi.fn(() => builder),
      in: vi.fn(() => builder),
      update: vi.fn((p: unknown) => {
        op = "update";
        payload = p;
        return builder;
      }),
      insert: vi.fn((p: unknown) => {
        op = "insert";
        payload = p;
        return builder;
      }),
      maybeSingle: vi.fn(async () => result()),
      single: vi.fn(async () => result()),
      then: (
        resolve: (value: Result) => unknown,
        reject?: (reason: unknown) => unknown,
      ) => Promise.resolve(result()).then(resolve, reject),
    };
    return builder;
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  h.sessionUser = null;
  h.readEscrow.mockResolvedValue(CHAIN);
  h.readClaimableAt.mockResolvedValue(null);
  h.readContractAdmin.mockResolvedValue("GADMIN");
  h.readInvocation.mockResolvedValue(null);
  h.findEscrowRow.mockResolvedValue(ROW);
  h.applyChainState.mockResolvedValue("refunded");
  h.notify.mockResolvedValue(undefined);
});

describe("parseChainId", () => {
  it("rejects malformed escrow ids", () => {
    expect(() => parseChainId(undefined)).toThrow(/valid escrow number/);
    expect(() => parseChainId("abc")).toThrow(/valid escrow number/);
    expect(() => parseChainId("-1")).toThrow(/valid escrow number/);
    expect(() => parseChainId("1000000000000000000")).toThrow(/valid escrow number/);
    expect(parseChainId("7")).toBe(BigInt(7));
  });
});

describe("recordPayout", () => {
  it("rejects invalid input before touching the database or chain", async () => {
    await expect(recordPayout("buyer-1", BigInt(7), "not-a-tx")).rejects.toMatchObject({
      status: 400,
    });
    expect(h.adminFrom).not.toHaveBeenCalled();
    expect(h.readEscrow).not.toHaveBeenCalled();
  });

  it("rejects a user who is not the buyer, seller or an admin", async () => {
    makeAdmin((table) =>
      table === "profiles" ? { data: { role: "USER" } } : { data: null },
    );
    await expect(recordPayout("stranger", BigInt(7), TX)).rejects.toMatchObject({
      status: 403,
    });
    expect(h.readEscrow).not.toHaveBeenCalled();
  });

  it("rejects a non-admin when the escrow isn't recorded yet", async () => {
    h.findEscrowRow.mockResolvedValue(null);
    makeAdmin((table) =>
      table === "profiles" ? { data: { role: "USER" } } : { data: null },
    );
    await expect(recordPayout("stranger", BigInt(7), TX)).rejects.toMatchObject({
      status: 404,
    });
  });

  it("rejects an unresolved or still-disputed escrow", async () => {
    h.readEscrow.mockResolvedValue({ ...CHAIN, status: "Disputed" });
    makeAdmin(() => ({ data: null }));
    await expect(recordPayout("buyer-1", BigInt(7), TX)).rejects.toMatchObject({
      status: 409,
    });
  });

  it("rejects a payout before the appeal window has ended", async () => {
    h.readClaimableAt.mockResolvedValue(1234);
    makeAdmin(() => ({ data: null }));
    await expect(recordPayout("buyer-1", BigInt(7), TX)).rejects.toMatchObject({
      status: 409,
    });
  });

  it("rejects a transaction that isn't on the chain or isn't the right call", async () => {
    makeAdmin(() => ({ data: null }));
    await expect(recordPayout("buyer-1", BigInt(7), TX)).rejects.toMatchObject({
      status: 422,
    });

    h.readInvocation.mockResolvedValue({
      source: "GBUYER",
      contractId: CONTRACT,
      fn: "claim_disputed_funds",
      args: [BigInt(8)],
    });
    await expect(recordPayout("buyer-1", BigInt(7), TX)).rejects.toMatchObject({
      status: 422,
    });

    h.readInvocation.mockResolvedValue({
      source: "GBUYER",
      contractId: CONTRACT,
      fn: "resolve_dispute",
      args: [BigInt(7), 1],
    });
    await expect(recordPayout("buyer-1", BigInt(7), TX)).rejects.toMatchObject({
      status: 422,
    });
  });

  it("records a verified payout and notifies the buyer on a refund", async () => {
    h.readInvocation.mockResolvedValue({
      source: "GBUYER",
      contractId: CONTRACT,
      fn: "claim_disputed_funds",
      args: [BigInt(7)],
    });
    let escrowUpdate: unknown;
    let paymentEvent: unknown;
    makeAdmin((table, op, payload) => {
      if (table === "escrows" && op === "update") {
        escrowUpdate = payload;
        return { data: [{ id: "row-1" }], error: null };
      }
      if (table === "payment_events" && op === "insert") {
        paymentEvent = payload;
        return { error: null };
      }
      return { data: null, error: null };
    });

    const result = await recordPayout("buyer-1", BigInt(7), TX);
    expect(result).toEqual({ outcome: "refund", txHash: TX });
    expect(escrowUpdate).toMatchObject({ payout_tx_hash: TX });
    expect(paymentEvent).toMatchObject({ user_id: "buyer-1", step: "funds_claimed" });
    expect(h.notify).toHaveBeenCalledWith(
      expect.anything(),
      "buyer-1",
      expect.objectContaining({ title: expect.stringContaining("Refund paid") }),
    );
  });

  it("is idempotent on a repeated payout request and does not notify twice", async () => {
    h.readInvocation.mockResolvedValue({
      source: "GBUYER",
      contractId: CONTRACT,
      fn: "claim_disputed_funds",
      args: [BigInt(7)],
    });
    makeAdmin((table, op, payload) => {
      if (table === "escrows" && op === "update") {
        expect(payload).toMatchObject({ payout_tx_hash: TX });
        return { data: [], error: null };
      }
      return { data: null, error: null };
    });

    const result = await recordPayout("buyer-1", BigInt(7), TX);
    expect(result).toEqual({ outcome: "refund", txHash: TX });
    expect(h.notify).not.toHaveBeenCalled();
  });
});

describe("requireAdmin", () => {
  it("rejects a signed-out caller with 401", async () => {
    h.sessionUser = null;
    await expect(requireAdmin()).rejects.toMatchObject({ status: 401 });
  });

  it("rejects a signed-in non-admin with 403", async () => {
    h.sessionUser = { id: "user-1" };
    makeAdmin((table) =>
      table === "profiles" ? { data: { role: "USER", display_name: "Sam" } } : { data: null },
    );
    await expect(requireAdmin()).rejects.toMatchObject({ status: 403 });
  });

  it("returns the admin session based on profiles.role", async () => {
    h.sessionUser = { id: "user-1" };
    makeAdmin((table) =>
      table === "profiles"
        ? { data: { role: "ADMIN", display_name: "Ada" } }
        : { data: null },
    );
    await expect(requireAdmin()).resolves.toEqual({
      userId: "user-1",
      displayName: "Ada",
    });
  });
});

describe("recordResolution", () => {
  const session = { userId: "admin-1", displayName: "Ada" };
  const valid = { outcome: "refund", note: "Item never arrived.", txHash: TX };

  it("rejects invalid input before touching the database or chain", async () => {
    await expect(recordResolution(session, BigInt(7), { ...valid, outcome: "split" }))
      .rejects.toMatchObject({ status: 400 });
    await expect(recordResolution(session, BigInt(7), { ...valid, note: "x" }))
      .rejects.toMatchObject({ status: 400 });
    await expect(recordResolution(session, BigInt(7), { ...valid, txHash: "bad" }))
      .rejects.toMatchObject({ status: 400 });
    expect(h.adminFrom).not.toHaveBeenCalled();
  });

  it("returns early for a repeated resolution without re-reading the chain", async () => {
    makeAdmin((table) =>
      table === "dispute_resolutions"
        ? { data: { outcome: "refund", tx_hash: TX } }
        : { data: null },
    );
    await expect(recordResolution(session, BigInt(7), valid)).resolves.toEqual({
      outcome: "refund",
      txHash: TX,
      alreadyRecorded: true,
    });
    expect(h.readEscrow).not.toHaveBeenCalled();
  });

  it("rejects a ruling while the chain still shows the escrow as disputed", async () => {
    h.readEscrow.mockResolvedValue({ ...CHAIN, status: "Disputed" });
    makeAdmin(() => ({ data: null }));
    await expect(recordResolution(session, BigInt(7), valid)).rejects.toMatchObject({
      status: 409,
    });
  });

  it("rejects a chosen outcome that doesn't match the chain", async () => {
    makeAdmin(() => ({ data: null }));
    await expect(
      recordResolution(session, BigInt(7), { ...valid, outcome: "release" }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("rejects a transaction that isn't the expected resolve_dispute call", async () => {
    makeAdmin(() => ({ data: null }));

    await expect(recordResolution(session, BigInt(7), valid)).rejects.toMatchObject({
      status: 422,
    });

    h.readInvocation.mockResolvedValue({
      source: "GADMIN",
      contractId: CONTRACT,
      fn: "resolve_dispute",
      args: [BigInt(7), 1],
    });
    await expect(
      recordResolution(session, BigInt(7), { ...valid, txHash: "b".repeat(64) }),
    ).resolves.toMatchObject({ alreadyRecorded: false });
  });

  it("rejects a transaction sent by someone other than the required signer", async () => {
    h.readInvocation.mockResolvedValue({
      source: "GOTHER",
      contractId: CONTRACT,
      fn: "resolve_dispute",
      args: [BigInt(7), 1],
    });
    makeAdmin(() => ({ data: null }));
    await expect(recordResolution(session, BigInt(7), valid)).rejects.toMatchObject({
      status: 422,
    });
  });

  it("rejects a resolve_dispute call with the wrong escrow or outcome", async () => {
    makeAdmin(() => ({ data: null }));
    h.readInvocation.mockResolvedValue({
      source: "GADMIN",
      contractId: CONTRACT,
      fn: "resolve_dispute",
      args: [BigInt(8), 1],
    });
    await expect(recordResolution(session, BigInt(7), valid)).rejects.toMatchObject({
      status: 422,
    });

    h.readInvocation.mockResolvedValue({
      source: "GADMIN",
      contractId: CONTRACT,
      fn: "resolve_dispute",
      args: [BigInt(7), 0],
    });
    await expect(recordResolution(session, BigInt(7), valid)).rejects.toMatchObject({
      status: 422,
    });
  });

  it("records the ruling, updates the escrow and writes the timeline", async () => {
    h.readInvocation.mockResolvedValue({
      source: "GADMIN",
      contractId: CONTRACT,
      fn: "resolve_dispute",
      args: [BigInt(7), 1],
    });
    h.readClaimableAt.mockResolvedValue(5555);
    let escrowUpdate: unknown;
    let resolutionInsert: unknown;
    makeAdmin((table, op, payload) => {
      if (table === "dispute_resolutions" && op === "select") return { data: null };
      if (table === "escrows" && op === "update") {
        escrowUpdate = payload;
        return { error: null };
      }
      if (table === "dispute_resolutions" && op === "insert") {
        resolutionInsert = payload;
        return { error: null };
      }
      return { error: null };
    });

    await expect(recordResolution(session, BigInt(7), valid)).resolves.toEqual({
      outcome: "refund",
      txHash: TX,
      alreadyRecorded: false,
    });
    expect(h.applyChainState).toHaveBeenCalledWith(expect.anything(), ROW, CHAIN);
    expect(escrowUpdate).toMatchObject({
      resolution: "refund",
      resolve_tx_hash: TX,
      claimable_at_ledger: 5555,
    });
    expect(resolutionInsert).toMatchObject({
      escrow_id: "row-1",
      chain_escrow_id: "7",
      admin_id: "admin-1",
      admin_address: "GADMIN",
      outcome: "refund",
      note: "Item never arrived.",
      tx_hash: TX,
      claimable_at_ledger: 5555,
    });
    expect(h.notify).not.toHaveBeenCalled();
  });

  it("uses the escrow's arbiter as the required signer when one is set", async () => {
    h.readEscrow.mockResolvedValue({ ...CHAIN, arbiter: "GARBITER" });
    h.readInvocation.mockResolvedValue({
      source: "GARBITER",
      contractId: CONTRACT,
      fn: "resolve_dispute",
      args: [BigInt(7), 1],
    });
    h.findEscrowRow.mockResolvedValue(null);
    makeAdmin((table, op) => {
      if (table === "dispute_resolutions" && op === "select") return { data: null };
      return { error: null };
    });

    await expect(recordResolution(session, BigInt(7), valid)).resolves.toMatchObject({
      alreadyRecorded: false,
    });
    expect(h.readInvocation).toHaveBeenCalledWith(TX);
  });

  it("treats a concurrent duplicate insert as an already-recorded ruling", async () => {
    h.readInvocation.mockResolvedValue({
      source: "GADMIN",
      contractId: CONTRACT,
      fn: "resolve_dispute",
      args: [BigInt(7), 1],
    });
    makeAdmin((table, op) => {
      if (table === "dispute_resolutions" && op === "select") return { data: null };
      if (table === "dispute_resolutions" && op === "insert") {
        return { error: { code: "23505", message: "duplicate key" } };
      }
      return { error: null };
    });

    await expect(recordResolution(session, BigInt(7), valid)).resolves.toEqual({
      outcome: "refund",
      txHash: TX,
      alreadyRecorded: true,
    });
  });
});
