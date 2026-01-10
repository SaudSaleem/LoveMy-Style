"use client"

import * as React from "react"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Combobox } from "@/components/ui/combobox"
import { Button } from "@/components/ui/button"
import { clientSdk } from "@/lib/sharetribe.client"
import { toast } from "sonner"
import { loadStripe } from "@stripe/stripe-js"
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js"
import countries from "i18n-iso-countries"
import en from "i18n-iso-countries/langs/en.json"

countries.registerLocale(en)

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "")

const COUNTRIES = Object.entries(
  countries.getNames("en", { select: "official" })
).map(([code, name]) => ({ value: code, label: name }))

interface PaymentMethodData {
  brand: string
  last4Digits: string
  expirationMonth: number
  expirationYear: number
}

// Card Element styling to match your design
const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '16px',
      color: '#000000',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      '::placeholder': {
        color: '#9CA3AF',
      },
      padding: '15px',
    },
    invalid: {
      color: '#ef4444',
    },
  },
}

// Inner form component that uses Stripe hooks
function PaymentMethodsForm() {
  const stripe = useStripe()
  const elements = useElements()
  
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethodData | null>(null)

  // Billing details form fields
  const [cardholderName, setCardholderName] = React.useState("")
  const [streetAddress, setStreetAddress] = React.useState("")
  const [aptNumber, setAptNumber] = React.useState("")
  const [postalCode, setPostalCode] = React.useState("")
  const [city, setCity] = React.useState("")
  const [state, setState] = React.useState("")
  const [country, setCountry] = React.useState("GB")

  // Fetch current payment method
  React.useEffect(() => {
    const fetchPaymentMethod = async () => {
      try {
        const response = await clientSdk.currentUser.show({
          include: ["stripeCustomer.defaultPaymentMethod"],
        })

        const included = response.data.included || []
        const paymentMethodData = included.find(
          (item: any) => item.type === "stripePaymentMethod"
        )

        if (paymentMethodData?.attributes?.card) {
          const card = paymentMethodData.attributes.card as any
          setPaymentMethod({
            brand: card.brand,
            last4Digits: card.last4Digits,
            expirationMonth: card.expirationMonth,
            expirationYear: card.expirationYear,
          })
        }
      } catch (error: any) {
        console.error("Error fetching payment method:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchPaymentMethod()
  }, [])

  const handleAddTestDetails = () => {
    // Only fill billing details - Stripe test card will be entered manually
    setCardholderName("Test User")
    setStreetAddress("123 Test Street")
    setAptNumber("42")
    setPostalCode("12345")
    setCity("Test City")
    setState("Test State")
    setCountry("US")
    toast.success("Test billing details filled! Use card: 4242 4242 4242 4242, any future date, any CVC")
  }

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements) {
      toast.error("Stripe is not loaded yet")
      return
    }

    // Validate required fields
    if (!cardholderName || !streetAddress || !postalCode || !city || !country) {
      toast.error("Please fill in all required fields")
      return
    }

    const cardElement = elements.getElement(CardElement)
    if (!cardElement) {
      toast.error("Card element not found")
      return
    }

    setIsSaving(true)

    try {
      // 1. Create Stripe Setup Intent via Sharetribe SDK
      const setupIntentResponse = await clientSdk.stripeSetupIntents.create({}, {
        expand: true
      })

      const setupIntent = setupIntentResponse.data.data as any
      const clientSecret = setupIntent.attributes.clientSecret

      // 2. Confirm card setup with Stripe (secure, no raw card data sent)
      const { error, setupIntent: confirmedSetupIntent } = await stripe.confirmCardSetup(
        clientSecret,
        {
          payment_method: {
            card: cardElement, // Stripe Elements handles the card data securely
            billing_details: {
              name: cardholderName,
              address: {
                line1: streetAddress,
                line2: aptNumber || undefined,
                city: city,
                state: state || undefined,
                postal_code: postalCode,
                country: country,
              },
            },
          },
        }
      )

      if (error) {
        throw new Error(error.message)
      }

      const paymentMethodId = confirmedSetupIntent?.payment_method

      if (!paymentMethodId) {
        throw new Error("Failed to create payment method")
      }

      // 3. Check if customer exists and add/create payment method
      const currentUserResponse = await clientSdk.currentUser.show({
        include: ["stripeCustomer"],
      })

      const stripeCustomer = currentUserResponse.data.included?.find(
        (item: any) => item.type === "stripeCustomer"
      )

      if (stripeCustomer) {
        // Add payment method to existing customer
        await clientSdk.stripeCustomer.addPaymentMethod(
          {
            stripePaymentMethodId: paymentMethodId as string,
          },
          {
            expand: true,
          }
        )
      } else {
        // Create new customer with payment method
        await clientSdk.stripeCustomer.create(
          {
            stripePaymentMethodId: paymentMethodId as string,
          },
          {
            expand: true,
          }
        )
      }

      toast.success("Payment method saved successfully!")

      // 4. Refresh payment method
      const updatedResponse = await clientSdk.currentUser.show({
        include: ["stripeCustomer.defaultPaymentMethod"],
      })

      const included = updatedResponse.data.included || []
      const paymentMethodData = included.find(
        (item: any) => item.type === "stripePaymentMethod"
      )

      if (paymentMethodData?.attributes?.card) {
        const card = paymentMethodData.attributes.card as any
        setPaymentMethod({
          brand: card.brand,
          last4Digits: card.last4Digits,
          expirationMonth: card.expirationMonth,
          expirationYear: card.expirationYear,
        })
      }

      // Clear form
      cardElement.clear()
      setCardholderName("")
      setStreetAddress("")
      setAptNumber("")
      setPostalCode("")
      setCity("")
      setState("")
    } catch (error: any) {
      console.error("Error saving payment method:", error)
      toast.error(error.message || "Failed to save payment method")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeletePaymentMethod = async () => {
    setIsSaving(true)
    try {
      await clientSdk.stripeCustomer.deletePaymentMethod({
        expand: true
      } as any)

      setPaymentMethod(null)
      toast.success("Payment method removed successfully!")
    } catch (error: any) {
      console.error("Error deleting payment method:", error)
      toast.error(error.message || "Failed to remove payment method")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-[2.5rem] font-bold leading-normal">Payment Methods</h1>
          <p className="text-[1rem] text-[#6B7280] leading-normal">
            Manage your payment methods
          </p>
        </div>
        <div className="flex items-center justify-center py-20">
          <p className="text-[1.125rem] text-[#6B7280]">Loading...</p>
        </div>
      </div>
    )
  }

  // If payment method exists, show it
  if (paymentMethod) {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-[2.5rem] font-bold leading-normal">Payment Methods</h1>
          <p className="text-[1rem] text-[#6B7280] leading-normal">
            Your saved payment method
          </p>
        </div>

        {/* Saved Card Details */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h3 className="text-[1.125rem] font-medium text-[#374151]">Card</h3>
            <p className="text-[1.25rem] text-black capitalize">
              {paymentMethod.brand} •••• {paymentMethod.last4Digits}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-[1.125rem] font-medium text-[#374151]">Expires</h3>
            <p className="text-[1.25rem] text-black">
              {String(paymentMethod.expirationMonth).padStart(2, "0")} / {paymentMethod.expirationYear}
            </p>
          </div>
        </div>

        {/* Success Banner */}
        <div className="flex items-center justify-between gap-6 p-6 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-xl">
              ✓
            </div>
            <p className="text-[1.125rem] font-semibold text-green-900">
              Payment method saved
            </p>
          </div>
          <Button
            onClick={handleDeletePaymentMethod}
            disabled={isSaving}
            variant="ghost"
            className="flex items-center gap-2 text-[1rem] font-medium text-red-900 hover:text-red-700 hover:bg-red-100"
          >
            {isSaving ? "Removing..." : "Remove card"}
          </Button>
        </div>
      </div>
    )
  }

  // Show form to add payment method
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-[2.5rem] font-bold leading-normal">Payment Methods</h1>
        <p className="text-[1rem] text-[#6B7280] leading-normal">
          Add a payment method for purchases
        </p>
      </div>

      <form onSubmit={handleSaveDetails} className="flex flex-col gap-8">
        {/* Payment Card Details */}
        <div className="flex flex-col gap-4">
          <h2 className="text-[1.5rem] font-bold text-[#111827]">Payment card details</h2>

          {/* Stripe Card Element - Replaces manual card inputs */}
          <div className="border border-input rounded-md p-4 bg-background shadow-xs focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]">
            <CardElement options={CARD_ELEMENT_OPTIONS} />
          </div>

          {/* Authorization Text */}
          <p className="text-[1rem] text-[#6B7280] leading-normal">
            I authorise LoveMy Style to send instructions to the financial institution that issued
            my card to take payments from my card account in accordance with the terms of my
            agreement with you.
          </p>
        </div>

        {/* Billing Details */}
        <div className="flex flex-col gap-6">
          <h2 className="text-[1.5rem] font-bold text-[#111827]">Billing details</h2>

          {/* Card holder's name */}
          <Field>
            <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
              Card holder's name
            </FieldLabel>
            <Input
              type="text"
              placeholder="saud salee"
              value={cardholderName}
              onChange={(e) => setCardholderName(e.target.value)}
              className="h-15 text-[1.25rem] placeholder:text-[#9CA3AF]"
            />
          </Field>

          {/* Street address and Apt # */}
          <div className="grid grid-cols-2 gap-6">
            <Field>
              <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
                Street address
              </FieldLabel>
              <Input
                type="text"
                placeholder="123 Example Street"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                className="h-15 text-[1.25rem] placeholder:text-[#9CA3AF]"
              />
            </Field>

            <Field>
              <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
                Apt # • optional
              </FieldLabel>
              <Input
                type="text"
                placeholder="A 42"
                value={aptNumber}
                onChange={(e) => setAptNumber(e.target.value)}
                className="h-15 text-[1.25rem] placeholder:text-[#9CA3AF]"
              />
            </Field>
          </div>

          {/* Postal code and City */}
          <div className="grid grid-cols-2 gap-6">
            <Field>
              <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
                Postal code
              </FieldLabel>
              <Input
                type="text"
                placeholder="00100"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="h-15 text-[1.25rem] placeholder:text-[#9CA3AF]"
              />
            </Field>

            <Field>
              <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
                City
              </FieldLabel>
              <Input
                type="text"
                placeholder="Helsinki"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-15 text-[1.25rem] placeholder:text-[#9CA3AF]"
              />
            </Field>
          </div>

          {/* State and Country */}
          <div className="grid grid-cols-2 gap-6">
            <Field>
              <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
                State • optional
              </FieldLabel>
              <Input
                type="text"
                placeholder="Enter your state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="h-15 text-[1.25rem] placeholder:text-[#9CA3AF]"
              />
            </Field>

            <Field>
              <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
                Country
              </FieldLabel>
              <Combobox
                value={country}
                onValueChange={setCountry}
                options={COUNTRIES}
                placeholder="Select a country..."
                searchPlaceholder="Search countries..."
                emptyMessage="No country found."
              />
            </Field>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-4">
          <Button
            type="submit"
            disabled={isSaving || !stripe}
            variant="primary"
            className="w-fit"
          >
            {isSaving ? "Saving..." : "Save Details"}
          </Button>

          <Button
            type="button"
            onClick={handleAddTestDetails}
            disabled={isSaving}
            variant="outline"
            className="w-fit"
          >
            Add Test Details
          </Button>
        </div>
      </form>
    </div>
  )
}

// Main wrapper component with Stripe Elements provider
export function PaymentMethods() {
  return (
    <Elements stripe={stripePromise}>
      <PaymentMethodsForm />
    </Elements>
  )
}
