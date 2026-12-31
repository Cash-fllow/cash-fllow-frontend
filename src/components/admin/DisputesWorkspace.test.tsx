import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { fetchDisputeQueue } from "@/lib/admin/client";
import type { DisputeQueue } from "@/lib/admin/server";
import type { DisputeRow } from "@/lib/admin/disputeQuery";
import DisputesWorkspace from "./DisputesWorkspace";

vi.mock("next/navigation", () => {
  const params = new URLSearchParams();
  return {
    usePathname: () => "/dashboard/admin/disputes",
    useSearchParams: () => params,
  };
});

vi.mock("@/components/dashboard/DashboardSubnav", () => ({ default: () => null }));
vi.mock("./DisputeDetailView", () => ({ default: () => null }));
vi.mock("@/lib/admin/client", () => ({ fetchDisputeQueue: vi.fn() }));

const mockFetchQueue = vi.mocked(fetchDisputeQueue);

function row(over: Partial<DisputeRow> = {}): DisputeRow {
  return {
    chainEscrowId: "1",
    status: "open",
    recorded: true,
    productName: "Mechanical Keyboard",
    image: null,
    buyerName: "Tunde Bello",
    sellerName: "Amara Okafor",
    amountStroops: "1800000000",
    reason: "ProductNotReceived",
    openedAt: "2026-11-20T09:00:00.000Z",
    shippedAt: null,
    outcome: null,
    resolvedAt: null,
    adminName: null,
    note: null,
    txHash: null,
    ...over,
  };
}

function queue(over: Partial<DisputeQueue> = {}): DisputeQueue {
  return {
    rows: [row(), row({ chainEscrowId: "2", productName: "Vintage Film Camera", reason: "ProductDefective" })],
    total: 2,
    page: 1,
    pageCount: 1,
    counts: { open: 2, resolved: 0, all: 2 },
    summary: {
      openCount: 2,
      lockedStroops: "150000000",
      oldestOpenAt: "2026-11-20T09:00:00.000Z",
      resolvedThisWeek: 0,
    },
    syncedAt: "2026-12-04T09:00:00.000Z",
    chainError: null,
    ...over,
  };
}

describe("DisputesWorkspace", () => {
  beforeEach(() => {
    mockFetchQueue.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads the default open queue and renders its summary and rows", async () => {
    mockFetchQueue.mockResolvedValue(queue());

    render(<DisputesWorkspace />);

    expect(await screen.findByText("Mechanical Keyboard")).toBeInTheDocument();
    expect(screen.getByText("Vintage Film Camera")).toBeInTheDocument();
    expect(screen.getByText("Open")).toBeInTheDocument();
    expect(screen.getByText("Resolved this week")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /open/i })).toHaveAttribute("aria-selected", "true");
    expect(mockFetchQueue.mock.calls[0][0]).toMatchObject({ tab: "open", page: 1 });
  });

  it("pushes a row deep link when a dispute is opened", async () => {
    mockFetchQueue.mockResolvedValue(queue());
    const push = vi.spyOn(window.history, "pushState");

    render(<DisputesWorkspace />);
    fireEvent.click(await screen.findByText("Mechanical Keyboard"));

    expect(push).toHaveBeenCalledWith(null, "", "/dashboard/admin/disputes/1");
  });

  it("writes the selected tab into the URL", async () => {
    mockFetchQueue.mockResolvedValue(queue());
    const replace = vi.spyOn(window.history, "replaceState");

    render(<DisputesWorkspace />);
    fireEvent.click(await screen.findByRole("tab", { name: /resolved/i }));

    expect(replace).toHaveBeenCalledWith(null, "", "/dashboard/admin/disputes?tab=resolved");
  });

  it("shows the empty state when there are no open disputes", async () => {
    mockFetchQueue.mockResolvedValue(
      queue({
        rows: [],
        total: 0,
        counts: { open: 0, resolved: 0, all: 0 },
        summary: { openCount: 0, lockedStroops: "0", oldestOpenAt: null, resolvedThisWeek: 0 },
      }),
    );

    render(<DisputesWorkspace />);

    expect(await screen.findByText("No open disputes")).toBeInTheDocument();
  });

  it("surfaces a load failure instead of rendering a blank page", async () => {
    mockFetchQueue.mockRejectedValue(new Error("The queue is unavailable."));

    render(<DisputesWorkspace />);

    expect(await screen.findByRole("alert")).toHaveTextContent("The queue is unavailable.");
  });
});
