"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";
import { clientSdk } from "@/lib/sharetribe.client";
import { formatPrice } from "@/constants";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BillingDetailsFields, PaymentCardFields } from "@/components/payments/payment-fields";

countries.registerLocale(en);

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

const COUNTRIES = Object.entries(
  countries.getNames("en", { select: "official" })
).map(([code, name]) => ({ value: code, label: name }));

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: "16px",
      color: "#111827",
      fontFamily: "system-ui, -apple-system, sans-serif",
      "::placeholder": {
        color: "#9CA3AF",
      },
    },
    invalid: {
      color: "#ef4444",
    },
  },
};

interface TransactionData {
  data: any;
  included?: any[];
}

interface PaymentMethodData {
  stripePaymentMethodId: string;
  brand: string;
  last4Digits: string;
  expirationMonth: number;
  expirationYear: number;
}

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

const getLineItemTotals = (lineItems: any[]) => {
  const customerSubtotal = lineItems
    .filter(
      (item: any) =>
        item.includeFor?.includes("customer") &&
        !item.code?.includes("commission")
    )
    .reduce((sum: number, item: any) => sum + (item.lineTotal?.amount || 0), 0);

  const customerFee = lineItems
    .filter(
      (item: any) =>
        item.code?.includes("commission") &&
        item.includeFor?.includes("customer")
    )
    .reduce((sum: number, item: any) => sum + (item.lineTotal?.amount || 0), 0);

  const hourItem = lineItems.find((item: any) => item.code === "line-item/hour");
  return { customerSubtotal, customerFee, hourItem };
};

const getQuantityValue = (quantity: any) => {
  if (typeof quantity === "number") return quantity;
  if (typeof quantity === "string") return Number(quantity);
  if (quantity && typeof quantity === "object" && "value" in quantity) {
    return Number(quantity.value);
  }
  return 0;
};

function CheckoutContent({
  transaction,
  bookingStart,
  bookingEnd,
  bookingSeats,
}: {
  transaction: TransactionData | null;
  bookingStart: Date | null;
  bookingEnd: Date | null;
  bookingSeats: number | null;
}) {
  const router = useRouter();
  const stripe = useStripe();
  const elements = useElements();

  const [cardholderName, setCardholderName] = React.useState("");
  const [streetAddress, setStreetAddress] = React.useState("");
  const [aptNumber, setAptNumber] = React.useState("");
  const [postalCode, setPostalCode] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("");
  const [country, setCountry] = React.useState("GB");
  const [additionalInfo, setAdditionalInfo] = React.useState("");
  const [saveCard, setSaveCard] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethodData | null>(null);
  const [isCardComplete, setIsCardComplete] = React.useState(false);

  const images = transaction?.included?.filter((item: any) => item.type === "image") || [];
  const listing = transaction?.included?.find((item: any) => item.type === "listing");
  const author = transaction?.included?.find((item: any) => item.type === "user");
  const authorProfile = author?.attributes?.profile;
  const authorImage = transaction?.included?.find(
    (item: any) =>
      item.type === "image" && item.id?.uuid === author?.relationships?.profileImage?.data?.id?.uuid
  );

  React.useEffect(() => {
    const fetchPaymentMethod = async () => {
      try {
        const response = await clientSdk.currentUser.show({
          include: ["stripeCustomer.defaultPaymentMethod"],
        });

        const included = response.data.included || [];
        const paymentMethodData = included.find(
          (item: any) => item.type === "stripePaymentMethod"
        );

        if (paymentMethodData?.attributes?.card) {
          const card = paymentMethodData.attributes.card as any;
          const stripePaymentMethodId =
            paymentMethodData.attributes?.stripePaymentMethodId ||
            paymentMethodData?.attributes?.paymentMethodId;
          if (stripePaymentMethodId) {
            setPaymentMethod({
              stripePaymentMethodId: String(stripePaymentMethodId),
              brand: card.brand,
              last4Digits: card.last4Digits,
              expirationMonth: card.expirationMonth,
              expirationYear: card.expirationYear,
            });
          }
        }
      } catch (error: any) {
        console.error("Error fetching payment method:", error);
      }
    };

    fetchPaymentMethod();
  }, []);

  const handleFillTestDetails = () => {
    setCardholderName("Test User");
    setStreetAddress("123 Example Street");
    setAptNumber("A 42");
    setPostalCode("00100");
    setCity("Helsinki");
    setState("Test State");
    setCountry("FI");
  };

  const handleConfirmBooking = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    if (!transaction) return;
    const paymentIntentSecret =
      transaction?.data?.attributes?.protectedData?.stripePaymentIntents?.default
        ?.stripePaymentIntentClientSecret;
    if (!paymentIntentSecret) {
      alert("Payment information is missing. Please try again.");
      return;
    }

    const cardElement = elements.getElement(CardElement);

    setIsProcessing(true);
    try {
      let paymentIntentResult;
      if (paymentMethod?.stripePaymentMethodId) {
        paymentIntentResult = await stripe.confirmCardPayment(paymentIntentSecret, {
          payment_method: paymentMethod.stripePaymentMethodId,
        });
      } else {
        if (!isCardComplete || !cardElement) {
          throw new Error("Please enter card details.");
        }
        paymentIntentResult = await stripe.confirmCardPayment(paymentIntentSecret, {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: cardholderName,
              address: {
                line1: streetAddress,
                line2: aptNumber || undefined,
                city: city || undefined,
                state: state || undefined,
                postal_code: postalCode || undefined,
                country: country || undefined,
              },
            },
          },
        });
      }

      const { error, paymentIntent } = paymentIntentResult;

      if (error) {
        throw new Error(error.message);
      }

      if (!paymentMethod?.stripePaymentMethodId && saveCard && isCardComplete) {
        if (!cardElement) {
          throw new Error("Card details are missing.");
        }
        const setupIntentResponse = await clientSdk.stripeSetupIntents.create({}, {
          expand: true,
        });

        const setupIntent = setupIntentResponse.data.data as any;
        const setupClientSecret = setupIntent.attributes.clientSecret;

        const { error: setupError, setupIntent: confirmedSetupIntent } =
          await stripe.confirmCardSetup(setupClientSecret, {
            payment_method: {
              card: cardElement,
              billing_details: {
                name: cardholderName,
                address: {
                  line1: streetAddress,
                  line2: aptNumber || undefined,
                  city: city || undefined,
                  state: state || undefined,
                  postal_code: postalCode || undefined,
                  country: country || undefined,
                },
              },
            },
          });

        if (setupError) {
          throw new Error(setupError.message);
        }

        const paymentMethodId = confirmedSetupIntent?.payment_method;
        if (paymentMethodId) {
          const currentUserResponse = await clientSdk.currentUser.show({
            include: ["stripeCustomer"],
          });

          const stripeCustomer = currentUserResponse.data.included?.find(
            (item: any) => item.type === "stripeCustomer"
          );

          if (stripeCustomer) {
            await clientSdk.stripeCustomer.addPaymentMethod(
              {
                stripePaymentMethodId: paymentMethodId as string,
              },
              { expand: true }
            );
          } else {
            await clientSdk.stripeCustomer.create(
              {
                stripePaymentMethodId: paymentMethodId as string,
              },
              { expand: true }
            );
          }
        }
      }

      const transactionId =
        transaction?.data?.id?.uuid || transaction?.data?.id || null;
      const stripePaymentIntentId =
        paymentIntent?.id ||
        transaction?.data?.attributes?.protectedData?.stripePaymentIntents?.default
          ?.stripePaymentIntentId;

      const transitionResponse = await fetch("/api/transaction-transition", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: transactionId,
          transition: "transition/confirm-payment",
          params: stripePaymentIntentId ? { stripePaymentIntentId } : {},
        }),
      });

      if (!transitionResponse.ok) {
        const errorData = await transitionResponse.json();
        console.error("API error:", errorData);
        throw new Error(errorData.error || "Failed to confirm payment");
      }

      if (additionalInfo.trim()) {
        const messageResponse = await fetch("/api/messages-send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            transactionId,
            content: additionalInfo.trim(),
          }),
        });

        if (!messageResponse.ok) {
          const errorData = await messageResponse.json();
          console.error("Message API error:", errorData);
          throw new Error(errorData.error || "Failed to send message");
        }
      }

      if (transactionId) {
        router.push(`/order/${transactionId}`);
      }
    } catch (err: any) {
      console.error("Error confirming payment:", err);
      alert(err?.message || "Failed to confirm payment. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveCard = async () => {
    setIsProcessing(true);
    try {
      await clientSdk.stripeCustomer.deletePaymentMethod({
        expand: true,
      } as any);
      setPaymentMethod(null);
    } catch (error: any) {
      console.error("Error removing payment method:", error);
      alert(error?.message || "Failed to remove card.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <form className="space-y-8" onSubmit={handleConfirmBooking}>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold text-gray-900">
                Complete booking request
              </h1>
            </div>

            {!paymentMethod && (
              <Button
                type="button"
                variant="default"
                className="w-full bg-fuchsia-500 text-white hover:bg-fuchsia-600"
                onClick={handleFillTestDetails}
              >
                Fill in test details
              </Button>
            )}

            {paymentMethod ? (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-lg font-semibold text-gray-900">Payment Methods</h2>
                  <p className="text-sm text-gray-500">Your saved payment method</p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-gray-500">Card</h3>
                    <p className="text-lg font-semibold text-gray-900">
                      {paymentMethod.brand} •••• {paymentMethod.last4Digits}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-gray-500">Expires</h3>
                    <p className="text-lg font-semibold text-gray-900">
                      {String(paymentMethod.expirationMonth).padStart(2, "0")} /{" "}
                      {paymentMethod.expirationYear}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-green-200 bg-green-50 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-white text-lg">
                      ✓
                    </div>
                    <p className="text-base font-semibold text-green-900">
                      Payment method saved
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-red-700 hover:text-red-800"
                    onClick={handleRemoveCard}
                    disabled={isProcessing}
                  >
                    Remove card
                  </Button>
                </div>
              </div>
            ) : (
              <PaymentCardFields
                cardElementOptions={CARD_ELEMENT_OPTIONS}
                description="Payment card details"
                onCardChange={(event: any) => setIsCardComplete(Boolean(event?.complete))}
                showSaveCard
                saveCard={saveCard}
                onSaveCardChange={setSaveCard}
                authText="I authorise LoveMy Style to send instructions to the financial institution that issued my card to take payments from my card account in accordance with the terms of my agreement with you."
              />
            )}

            {!paymentMethod && (
              <BillingDetailsFields
                variant="checkout"
                cardholderName={cardholderName}
                streetAddress={streetAddress}
                aptNumber={aptNumber}
                postalCode={postalCode}
                city={city}
                state={state}
                country={country}
                onCardholderNameChange={setCardholderName}
                onStreetAddressChange={setStreetAddress}
                onAptNumberChange={setAptNumber}
                onPostalCodeChange={setPostalCode}
                onCityChange={setCity}
                onStateChange={setState}
                onCountryChange={setCountry}
                countryOptions={COUNTRIES}
              />
            )}

            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">Additional information</h2>
              <p className="text-sm text-gray-600">
                Is there something the listing owner should know? (optional)
              </p>
              <Textarea
                value={additionalInfo}
                onChange={(event) => setAdditionalInfo(event.target.value)}
                placeholder="Hello! You should know that..."
                className="min-h-[140px]"
              />
            </div>

            <div className="flex flex-col items-center justify-center">
              <Button
                type="submit"
                variant="primary"
                disabled={!transaction || isProcessing}
              >
                {isProcessing ? "Processing..." : "Confirm booking request"}
              </Button>
              <p className="text-sm text-gray-600 mt-2">
                Your card will only be charged when the provider accepts the booking request.
              </p>
            </div>
          </form>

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
                <div className="flex items-center gap-3">
                  {authorImage ? (
                    <Image
                      src={authorImage.attributes?.variants?.default?.url}
                      alt={authorProfile?.displayName || "Provider"}
                      width={44}
                      height={44}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-700">
                      {authorProfile?.abbreviatedName || "U"}
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-500">Provider</p>
                    <p className="text-base font-semibold text-gray-900">
                      {authorProfile?.displayName ||
                        `${authorProfile?.firstName || ""} ${authorProfile?.lastName || ""}`.trim()}
                    </p>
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
                  <div className="flex items-center justify-between text-sm text-gray-700">
                    <span className="text-xs uppercase text-gray-400">Seats</span>
                    <span className="font-semibold text-gray-900">
                      {bookingSeats ?? "--"}
                    </span>
                  </div>

                  <div className="border-t border-gray-200 pt-4 space-y-3 text-sm">
                    {transaction ? (
                      <>
                        {(() => {
                          const lineItems = transaction?.data?.attributes?.lineItems || [];
                          const { customerSubtotal, customerFee, hourItem } =
                            getLineItemTotals(lineItems);
                          const currency =
                            transaction?.data?.attributes?.payinTotal?.currency || "GBP";

                          return (
                            <>
                              <div className="flex items-center justify-between">
                                <span className="text-gray-700">
                                  {formatPrice({
                                    amount: hourItem?.unitPrice?.amount || 0,
                                    currency,
                                  })}{" "}
                                  x {getQuantityValue(hourItem?.quantity)} hour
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
                                    amount: customerSubtotal,
                                    currency,
                                  })}
                                </span>
                              </div>

                              {customerFee !== 0 && (
                                <div className="flex items-center justify-between">
                                  <span className="text-gray-700">LoveMy Style fee *</span>
                                  <span className="font-semibold text-gray-900">
                                    {formatPrice({
                                      amount: customerFee,
                                      currency,
                                    })}
                                  </span>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </>
                    ) : (
                      <p className="text-gray-500">Transaction details unavailable.</p>
                    )}
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex items-center justify-between text-lg font-semibold text-gray-900">
                      <span>Total price</span>
                      <span>
                        {transaction
                          ? formatPrice(transaction.data.attributes.payinTotal)
                          : "--"}
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const [transaction, setTransaction] = React.useState<TransactionData | null>(null);
  const [isLoadingTransaction, setIsLoadingTransaction] = React.useState(false);

  const transactionId = React.useMemo(() => {
    const idParam = searchParams.get("transactionId");
    return idParam || null;
  }, [searchParams]);

  const parseDate = (value: any) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const bookingStart = React.useMemo(() => {
    const booking = transaction?.included?.find((item: any) => item.type === "booking");
    return (
      parseDate(booking?.attributes?.start) ||
      parseDate(transaction?.data?.attributes?.protectedData?.bookingStart)
    );
  }, [transaction]);

  const bookingEnd = React.useMemo(() => {
    const booking = transaction?.included?.find((item: any) => item.type === "booking");
    return (
      parseDate(booking?.attributes?.end) ||
      parseDate(transaction?.data?.attributes?.protectedData?.bookingEnd)
    );
  }, [transaction]);

  const bookingSeats = React.useMemo(() => {
    const booking = transaction?.included?.find((item: any) => item.type === "booking");
    const seats = booking?.attributes?.seats;
    return typeof seats === "number" ? seats : null;
  }, [transaction]);

  React.useEffect(() => {
    const fetchTransaction = async () => {
      if (!transactionId) return;
      setIsLoadingTransaction(true);
      try {
        const response = await fetch(
          `/api/transaction-show?transactionId=${encodeURIComponent(transactionId)}`
        );
        if (!response.ok) {
          const errorData = await response.json();
          console.error("API error:", errorData);
          throw new Error(errorData.error || "Failed to fetch transaction");
        }
        const data = await response.json();
        setTransaction(data);
      } catch (error) {
        console.error("Error fetching transaction:", error);
        setTransaction(null);
      } finally {
        setIsLoadingTransaction(false);
      }
    };

    fetchTransaction();
  }, [transactionId]);

  return (
    <Elements stripe={stripePromise}>
      <CheckoutContent
        transaction={isLoadingTransaction ? null : transaction}
        bookingStart={bookingStart}
        bookingEnd={bookingEnd}
        bookingSeats={bookingSeats}
      />
    </Elements>
  );
}