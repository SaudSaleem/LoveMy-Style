"use client";

import * as React from "react";
import { clientSdk } from "@/lib/sharetribe.client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type InboxItem = {
  id: string;
  title?: string;
  counterpartName: string;
  counterpartRole?: string;
  counterpartAvatar?: string;
  bookingLabel?: string;
  status?: string;
  createdAt?: string;
};

type InboxListProps = {
  items: InboxItem[];
  onSelect: (id: string) => void;
  isLoading?: boolean;
  emptyText?: string;
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
];

const getStatusTone = (status?: string) => {
  const normalized = (status || "").toLowerCase();
  if (normalized.includes("accepted")) return "text-amber-700";
  if (normalized.includes("pending")) return "text-gray-500";
  if (normalized.includes("declined") || normalized.includes("canceled")) return "text-red-600";
  if (normalized.includes("completed")) return "text-emerald-700";
  return "text-gray-600";
};

let currentUser: string | null = null;
const fetchCurrentUser = async () => {
  try {
    const response = await clientSdk.currentUser.show();
    currentUser = response.data.data.attributes.profile.publicData?.userType as string | null;
  } catch (error) {
    console.error("Error fetching current user:", error);
  }
};
fetchCurrentUser();

export function InboxList({
  items,
  onSelect,
  isLoading = false,
  emptyText = "No conversations yet.",
}: InboxListProps) {
  const [sortBy, setSortBy] = React.useState(SORT_OPTIONS[0].value);

  const sortedItems = React.useMemo(() => {
    const sorted = [...items].sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return sortBy === "oldest" ? aTime - bTime : bTime - aTime;
    });
    return sorted;
  }, [items, sortBy]);



  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-3">
        <span className="text-sm text-gray-500">Sort by:</span>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[180px] bg-white">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center text-gray-500">
          Loading messages...
        </div>
      ) : sortedItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center text-gray-500">
          {emptyText}
        </div>
      ) : (
        <div className="space-y-4">
          {sortedItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className="w-full text-left"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white px-6 py-5 shadow-sm transition hover:shadow-md">
                <div className="flex items-center gap-4">
                  {item.counterpartAvatar ? (
                    <img
                      src={item.counterpartAvatar}
                      alt={item.counterpartName}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                      {item.counterpartName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="space-y-1">
                    <p className="text-lg font-semibold text-gray-900">
                      {item.counterpartName}
                    </p>
                    {item.counterpartRole && (
                      <p className="text-sm text-gray-500 capitalize">
                        {item.counterpartRole}
                      </p>
                    )}
                    {item.bookingLabel && (
                      <p className="text-sm text-gray-600">{item.bookingLabel}</p>
                    )}
                    {item.title && (
                      <p className="text-sm text-gray-400">{item.title}</p>
                    )}
                  </div>
                </div>
                {item.status && (
                  <span
                    className={cn(
                      "text-sm font-semibold uppercase tracking-wide",
                      getStatusTone(item.status)
                    )}
                  >
                    {item.status}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type InboxSource = "order" | "sale";

const getId = (id: any) => (typeof id === "string" ? id : id?.uuid);

const findIncluded = (included: any[], type: string, id?: string) => {
  if (!id) return null;
  return included.find((item) => item.type === type && getId(item.id) === id) || null;
};

const formatTime = (date: Date) =>
  date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

const formatBookingLabel = (start?: string, end?: string) => {
  if (!start) return "";
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : null;
  const startLabel = `${formatDate(startDate)}, ${formatTime(startDate)}`;
  if (!endDate) return startLabel;
  return `${startLabel} - ${formatTime(endDate)}`;
};

const formatStatusLabel = (lastTransition?: string) => {
  if (!lastTransition) return "Pending";
  const normalized = lastTransition.split("/").pop() || lastTransition;
  if (normalized.includes("accept")) return "Accepted";
  if (normalized.includes("request")) return "Pending";
  if (normalized.includes("decline")) return "Declined";
  if (normalized.includes("cancel")) return "Canceled";
  if (normalized.includes("complete") || normalized.includes("operator-complete") || normalized.startsWith("review")) return "Completed";
  console.log("currentUser", currentUser, normalized);
  if((currentUser === "client" || currentUser === "customer") && normalized.includes("confirm-payment")) return "Pending from Expert";
  return normalized
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

export const mapTransactionsToInboxItems = (
  transactions: any[],
  included: any[],
  source: InboxSource
): InboxItem[] => {
  return transactions.filter((transaction) => !transaction?.attributes?.lastTransition.includes("transition/expire-payment")).map((transaction) => {
    console.log("transaction", transaction);
    const transactionId = getId(transaction?.id) || "";
    const listingId = getId(transaction?.relationships?.listing?.data?.id);
    const bookingId = getId(transaction?.relationships?.booking?.data?.id);
    const providerId = getId(transaction?.relationships?.provider?.data?.id);
    const customerId = getId(transaction?.relationships?.customer?.data?.id);

    const listing = findIncluded(included, "listing", listingId);
    const booking = findIncluded(included, "booking", bookingId);
    const provider = findIncluded(included, "user", providerId);
    const customer = findIncluded(included, "user", customerId);

    const counterpart = source === "sale" ? customer : provider;
    const profile = counterpart?.attributes?.profile || {};
    const role =
      profile.publicData?.category ||
      profile.publicData?.userType ||
      "";

    const profileImageId = getId(counterpart?.relationships?.profileImage?.data?.id);
    const profileImage = findIncluded(included, "image", profileImageId);
    const profileImageUrl = profileImage?.attributes?.variants?.default?.url;

    const displayName =
      profile.displayName ||
      `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
      "User";

    return {
      id: transactionId,
      title: listing?.attributes?.title,
      counterpartName: displayName,
      counterpartRole: role ? role.toString() : undefined,
      counterpartAvatar: profileImageUrl,
      bookingLabel: formatBookingLabel(booking?.attributes?.start, booking?.attributes?.end),
      status: formatStatusLabel(transaction?.attributes?.lastTransition),
      createdAt: transaction?.attributes?.createdAt,
    };
  });
};
