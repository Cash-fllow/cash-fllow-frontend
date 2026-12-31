import type { ActivityItem } from "@/lib/activityFeed";

/**
 * Typed sample activity used when a browser has no stored feed yet.
 *
 * The activity feed persists to local storage, so these are only the first
 * entries a new visitor sees. Keeping them typed means a new `ActivityType` or
 * severity fails the build here rather than producing an item the panel cannot
 * render.
 */
export const activityFixtures: ActivityItem[] = [
  {
    id: "act-fixture-1",
    type: "security",
    severity: "success",
    title: "Wallet connected",
    description: "Your Freighter wallet was linked to this session.",
    timestamp: "2026-11-25T10:25:00.000Z",
    href: "/profile",
    isRead: false,
  },
  {
    id: "act-fixture-2",
    type: "order",
    severity: "info",
    title: "Order updated",
    description: "Order #2001 moved to in transit and awaits buyer confirmation.",
    timestamp: "2026-11-19T14:35:00.000Z",
    href: "/dashboard/orders",
    isRead: true,
  },
  {
    id: "act-fixture-3",
    type: "listing",
    severity: "success",
    title: "Listing published",
    description: "Your listing is now visible in the marketplace.",
    timestamp: "2026-11-18T08:20:00.000Z",
    href: "/dashboard/selling",
    isRead: true,
  },
];
