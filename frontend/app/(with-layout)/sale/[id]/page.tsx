"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useParams } from "next/navigation";
import { formatPrice } from "@/constants";
import { Button } from "@/components/ui/button";
import { clientSdk } from "@/lib/sharetribe.client";
import { MessagesThread } from "@/components/messages/messages-thread";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const formatTimeLabel = (date: Date) => {
  const day = date.toLocaleDateString("en-US", { weekday: "short" });
  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${day} ${time}`;
};

const formatDateLabel = (date: Date) => {
  return date.toLocaleDateString("en-US", { day: "2-digit", month: "short" });
};

const formatMessageTime = (date: Date) =>
  date.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

const getQuantityValue = (quantity: any) => {
  if (typeof quantity === "number") return quantity;
  if (typeof quantity === "string") return Number(quantity);
  if (quantity && typeof quantity === "object" && "value" in quantity) {
    return Number(quantity.value);
  }
  return 0;
};

const getProviderLineItemTotals = (lineItems: any[]) => {
  const providerSubtotal = lineItems
    .filter(
      (item: any) =>
        item.includeFor?.includes("provider") &&
        !item.code?.includes("commission")
    )
    .reduce((sum: number, item: any) => sum + (item.lineTotal?.amount || 0), 0);

  const providerFee = lineItems
    .filter(
      (item: any) =>
        item.code?.includes("commission") &&
        item.includeFor?.includes("provider")
    )
    .reduce((sum: number, item: any) => sum + (item.lineTotal?.amount || 0), 0);

  const hourItem = lineItems.find((item: any) => item.code === "line-item/hour");
  return { providerSubtotal, providerFee, hourItem };
};

export default function SalePage() {
  const params = useParams();
  const transactionId = params.id as string;

  const [transaction, setTransaction] = React.useState<any | null>(null);
  const [seats, setSeats] = React.useState<number | null>(null);
  const [messages, setMessages] = React.useState<any[]>([]);
  const [messageText, setMessageText] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSending, setIsSending] = React.useState(false);
  const [isTransitioning, setIsTransitioning] = React.useState(false);
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);
  const [reviewRating, setReviewRating] = React.useState<number | null>(null);
  const [reviewContent, setReviewContent] = React.useState("");
  const [reviewError, setReviewError] = React.useState("");
  const [reviewSubmitted, setReviewSubmitted] = React.useState(false);
  const [isReviewSubmitting, setIsReviewSubmitting] = React.useState(false);

  React.useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await clientSdk.currentUser.show();
        setCurrentUserId(response.data.data.id.uuid);
      } catch (error) {
        console.error("Error fetching current user:", error);
      }
    };

    fetchCurrentUser();
  }, []);

  React.useEffect(() => {
    const fetchTransaction = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/transaction-show?transactionId=${encodeURIComponent(transactionId)}`
        );
        if (!response.ok) {
          const errorData = await response.json();
          console.error("API error:", errorData);
          throw new Error(errorData.error || "Failed to load transaction");
        }
        const data = await response.json();
        console.log('transaction data', data);
        const seats = data?.included?.find((item: any) => item.type === "booking")?.attributes?.seats || 1;
        setSeats(seats);
        setTransaction(data);
        const includedMessages = (data.included || []).filter(
          (item: any) => item.type === "message"
        );
        const sortedMessages = includedMessages.sort(
          (a: any, b: any) =>
            new Date(a.attributes.createdAt).getTime() -
            new Date(b.attributes.createdAt).getTime()
        );
        setMessages(sortedMessages);
      } catch (error) {
        console.error("Error fetching transaction:", error);
        setTransaction(null);
      } finally {
        setIsLoading(false);
      }
    };

    if (transactionId) {
      fetchTransaction();
    }
  }, [transactionId]);

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    setIsSending(true);
    try {
      const response = await fetch("/api/messages-send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transactionId,
          content: messageText.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("API error:", errorData);
        throw new Error(errorData.error || "Failed to send message");
      }

      const data = await response.json();
      const newMessage = data.data;
      setMessages((prev) =>
        [...prev, newMessage].sort(
          (a, b) =>
            new Date(a.attributes.createdAt).getTime() -
            new Date(b.attributes.createdAt).getTime()
        )
      );
      setMessageText("");
    } catch (error: any) {
      console.error("Error sending message:", error);
      alert(error?.message || "Failed to send message.");
    } finally {
      setIsSending(false);
    }
  };

  const handleTransition = async (transition: "transition/accept" | "transition/decline") => {
    setIsTransitioning(true);
    try {
      const response = await fetch("/api/transaction-transition", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: transactionId,
          transition,
          params: {},
        }),
      });
      // refresh the page on response success
      if (response.ok) {
        window.location.reload();
      }
      if (!response.ok) {
        const errorData = await response.json();
        console.error("API error:", errorData);
        throw new Error(errorData.error || "Failed to update request");
      }
    } catch (error: any) {
      console.error("Error updating request:", error);
      toast.error(error?.message || "Failed to update request.", {
        position: "top-center"
      });
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleReviewTransition = async () => {
    if (!reviewRating || reviewContent.trim().length === 0) {
      setReviewError("Please add a rating and a review to continue.");
      return;
    }

    setReviewError("");
    setIsReviewSubmitting(true);
    try {
      const response = await fetch("/api/transaction-transition", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: transactionId,
          transition: "transition/review-1-by-provider",
          params: {
            reviewRating: reviewRating,
            reviewContent: reviewContent.trim(),
          },
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        console.error("API error:", errorData);
        throw new Error(errorData.error || "Failed to submit review");
      }
      const data = await response.json();
      setTransaction(data);
      setReviewSubmitted(true);
      toast.success("Review submitted successfully.", {
        position: "top-center",
        duration: Infinity,
        closeButton: true,
      });
    } catch (error: any) {
      console.error("Error submitting review:", error);
      toast.error(error?.message || "Failed to submit review.", {
        position: "top-center",
        duration: Infinity,
        closeButton: true,
      });
    } finally {
      setIsReviewSubmitting(false);
    }
  };

  const listing = transaction?.included?.find((item: any) => item.type === "listing");
  const images = transaction?.included?.filter((item: any) => item.type === "image") || [];
  const customerId = transaction?.data?.relationships?.customer?.data?.id?.uuid;
  const customer = transaction?.included?.find(
    (item: any) => item.type === "user" && item.id?.uuid === customerId
  );
  const customerProfile = customer?.attributes?.profile;
  const customerImage = transaction?.included?.find(
    (item: any) =>
      item.type === "image" &&
      item.id?.uuid === customer?.relationships?.profileImage?.data?.id?.uuid
  );
  const booking = transaction?.included?.find((item: any) => item.type === "booking");
  const bookingStart = booking?.attributes?.start ? new Date(booking.attributes.start) : null;
  const bookingEnd = booking?.attributes?.end ? new Date(booking.attributes.end) : null;

  const transitions = transaction?.data?.attributes?.transitions || [];
  console.log("transitions", transitions);
  const lastTransition = transaction?.data?.attributes?.lastTransition;
  const isPendingApproval = lastTransition === "transition/confirm-payment";
  const isReviewRequired =
    !reviewSubmitted &&
    typeof lastTransition === "string" &&
    (lastTransition.includes("transition/operator-complete") ||
      lastTransition.includes("complete"));

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-10">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                {customerImage ? (
                  <Image
                    src={customerImage.attributes?.variants?.default?.url}
                    alt={customerProfile?.displayName || "Customer"}
                    width={64}
                    height={64}
                    className="rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white text-xl font-semibold">
                    {customerProfile?.abbreviatedName || "U"}
                  </div>
                )}
                <div>
                  <h1 className="text-3xl font-semibold text-gray-900">
                    You received a booking request from{" "}
                    {customerProfile?.displayName || "a customer"}.
                  </h1>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">Activity</h2>
              {transitions.length === 0 ? (
                <p className="text-sm text-gray-600">No activity yet.</p>
              ) : (
                <ul className="space-y-3 text-sm text-gray-700">
                  {transitions.map((transition: any, index: number) => (
                    <li key={`${transition.transition}-${index}`} className="space-y-1">
                      <p className="font-medium capitalize">
                        {transition.transition.replace("transition/", "")} by {transition.by == "provider" ? "provider (you)" : transition.by}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatMessageTime(new Date(transition.createdAt))}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <MessagesThread
              messages={messages}
              currentUserId={currentUserId}
              messageText={messageText}
              onMessageChange={setMessageText}
              onSend={handleSendMessage}
              isSending={isSending}
              placeholder="Send a message to the customer..."
            />
          </div>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              {images[0] ? (
                <div className="relative h-64 w-full">
                  <Image
                    src={images[0].attributes?.variants?.default?.url}
                    alt={listing?.attributes?.title || "Listing image"}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="h-64 w-full bg-gray-100" />
              )}

              <div className="p-6 space-y-6">
                <Link href={`/u/${customer?.id?.uuid}`} className="flex items-center gap-3 cursor-pointer">
                  {customerImage ? (
                    <Image
                      src={customerImage.attributes?.variants?.default?.url}
                      alt={customerProfile?.displayName || "Customer"}
                      width={44}
                      height={44}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-700">
                      {customerProfile?.abbreviatedName || "U"}
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-500">Customer</p>
                    <p className="text-base font-semibold text-gray-900">
                      {customerProfile?.displayName ||
                        `${customerProfile?.firstName || ""} ${customerProfile?.lastName || ""}`.trim()}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-3">
                  {images[0] ? (
                    <Image
                      src={images[0].attributes?.variants?.default?.url}
                      alt={listing?.attributes?.title || "Listing"}
                      width={44}
                      height={44}
                      className="rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-500">
                      N/A
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-500">Listing</p>
                    {listing?.id ? (
                      <Link
                        href={`/listing/${listing.id?.uuid || listing.id}`}
                        className="text-base font-semibold text-gray-900 hover:underline"
                      >
                        {listing?.attributes?.title || "View listing"}
                      </Link>
                    ) : (
                      <p className="text-base font-semibold text-gray-900">
                        {listing?.attributes?.title || "Listing"}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-sm font-semibold text-gray-700">BOOKING BREAKDOWN</p>

                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-700">
                    <div>
                      <p className="text-xs uppercase text-gray-400">Booking start</p>
                      <p className="font-semibold text-gray-900">
                        {bookingStart ? formatTimeLabel(bookingStart) : "--"}
                      </p>
                      <p>{bookingStart ? formatDateLabel(bookingStart) : ""}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase text-gray-400">Booking end</p>
                      <p className="font-semibold text-gray-900">
                        {bookingEnd ? formatTimeLabel(bookingEnd) : "--"}
                      </p>
                      <p>{bookingEnd ? formatDateLabel(bookingEnd) : ""}</p>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4 space-y-3 text-sm">
                    {(() => {
                      const lineItems = transaction?.data?.attributes?.lineItems || [];
                      const { providerSubtotal, providerFee, hourItem } =
                        getProviderLineItemTotals(lineItems);
                      const currency =
                        transaction?.data?.attributes?.payoutTotal?.currency || "GBP";

                      return (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-700">
                              {formatPrice({
                                amount: hourItem?.unitPrice?.amount || 0,
                                currency,
                              })}{" "}
                              x {getQuantityValue(hourItem?.quantity)} hour
                              {seats && seats > 1 ? ` x ${seats} seats` : ""}
                            </span>
                            <span className="font-semibold text-gray-900">
                              {formatPrice({
                                amount: hourItem?.lineTotal?.amount || 0,
                                currency,
                              })}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-gray-700">Subtotal</span>
                            <span className="font-semibold text-gray-900">
                              {formatPrice({
                                amount: providerSubtotal,
                                currency,
                              })}
                            </span>
                          </div>

                          {providerFee !== 0 && (
                            <div className="flex items-center justify-between">
                              <span className="text-gray-700">LoveMy Style fee *</span>
                              <span className="font-semibold text-gray-900">
                                {formatPrice({
                                  amount: providerFee,
                                  currency,
                                })}
                              </span>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex items-center justify-between text-lg font-semibold text-gray-900">
                      <span>You&apos;ll earn</span>
                      <span>
                        {transaction
                          ? formatPrice(transaction.data.attributes.payoutTotal)
                          : "--"}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500">
                    * The fee helps us run this platform and provide the best possible service to you!
                  </p>
                </div>
              </div>
            </div>
            {!isLoading && isPendingApproval && (
              <div className="flex flex-col gap-4 items-center">
                <Button
                  type="button"
                  className="w-fit"
                  variant="primary"
                  onClick={() => handleTransition("transition/accept")}
                  disabled={isTransitioning}
                >
                  {isTransitioning ? "Processing..." : "Accept request"}
                </Button>
                <Button
                  type="button"
                  className="w-fit"
                  variant="secondary"
                  onClick={() => handleTransition("transition/decline")}
                  disabled={isTransitioning}
                >
                  Decline request
                </Button>
              </div>
            )}
          </aside>
        </div>
        {isLoading && (
          <div className="text-sm text-gray-500 mt-6">Loading order details...</div>
        )}
      </div>
      <Dialog open={isReviewRequired} onOpenChange={() => {}}>
        <DialogContent className="max-w-[500px]" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Leave a review</DialogTitle>
            <DialogDescription>
              Please add a rating and review before continuing.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700">Rating</p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <Button
                    key={rating}
                    type="button"
                    variant={reviewRating === rating ? "primary" : "outline"}
                    onClick={() => setReviewRating(rating)}
                    className="h-9 w-9 p-0"
                  >
                    {rating}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700">Review</p>
              <textarea
                className="w-full rounded-md border border-gray-200 p-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary"
                rows={4}
                placeholder="Share your experience..."
                value={reviewContent}
                onChange={(event) => setReviewContent(event.target.value)}
              />
            </div>
            {reviewError && (
              <p className="text-sm text-red-600">{reviewError}</p>
            )}
          </div>
          <DialogFooter className="flex items-center gap-4 pt-6">
            <Button
              type="button"
              variant="primary"
              onClick={handleReviewTransition}
              disabled={isReviewSubmitting}
            >
              {isReviewSubmitting ? "Submitting..." : "Submit review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}