import type { ActivityItem } from "@/lib/activityFeed";

export const activityFixtures: ActivityItem[] = [
  {
    id: "act-fixture-1",
    type: "security",
    severity: "success",
    title: "Wallet connected",
    description: "Demo wallet connected for local testing.",
    timestamp: "2026-01-15T10:00:00.000Z",
    href: "/profile",
    isRead: false,
  },
  {
    id: "act-fixture-2",
    type: "order",
    severity: "info",
    title: "Order placed",
    description: "Demo order recorded in the activity feed.",
    timestamp: "2026-01-14T09:30:00.000Z",
    href: "/dashboard/orders",
    isRead: true,
  },
  {
    id: "act-fixture-3",
    type: "listing",
    severity: "success",
    title: "Listing published",
    description: "Demo listing published to the marketplace.",
    timestamp: "2026-01-13T08:15:00.000Z",
    href: "/dashboard/selling",
    isRead: true,
  },
];

export const defaultActivityFixtures = activityFixtures;
