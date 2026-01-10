"use client"

import * as React from "react"
import { Field, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Combobox } from "@/components/ui/combobox"
import { Button } from "@/components/ui/button"
import { clientSdk } from "@/lib/sharetribe.client"
import { toast } from "sonner"
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";
countries.registerLocale(en);

const COUNTRIES = Object.entries(
    countries.getNames("en", { select: "official" })
  ).map(([code, name]) => ({ value: code, label: name }));

const ACCOUNT_TYPES = [
  { value: "individual", label: "Individual" },
  { value: "company", label: "Company" },
]

export function PayoutDetails() {
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [stripeAccount, setStripeAccount] = React.useState<any>(null)
  const [accountType, setAccountType] = React.useState("individual")
  const [country, setCountry] = React.useState("GB")

  // Fetch Stripe account status
  React.useEffect(() => {
    const fetchStripeAccount = async () => {
      try {
        // First check if user has stripeConnected flag (avoids 404)
        const currentUserResponse = await clientSdk.currentUser.show({
          include: ["stripeAccount"],
        })
        
        const user = currentUserResponse.data.data
        const hasStripeAccount = user.attributes.stripeConnected

        console.log('Current user stripeConnected:', hasStripeAccount)

        // Only fetch Stripe account if user has one
        if (hasStripeAccount) {
          const response = await clientSdk.stripeAccount.fetch()
          console.log('fetchStripeAccount response', response)
          setStripeAccount(response.data.data)
        } else {
          // No Stripe account exists yet
          console.log("No Stripe account connected")
          setStripeAccount(null)
        }
      } catch (error: any) {
        console.error("Error checking Stripe account:", error)
        setStripeAccount(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStripeAccount()
  }, [])

  const handleGetVerified = async () => {
    setIsSaving(true)

    try {
      // If no stripe account exists, we need to create one first
      if (!stripeAccount) {
        // Note: In production, you might want to collect more info before creating account
        // For now, we'll create a basic account with country
        await clientSdk.stripeAccount.create({
          country: country,
          requestedCapabilities: ["card_payments", "transfers"]
        } as any, {
          expand: true
        })
      }

      // Create account link for verification
      const currentUrl = window.location.origin
      const response = await clientSdk.stripeAccountLinks.create({
        failureURL: `${currentUrl}/account-settings?stripe=failed`,
        successURL: `${currentUrl}/account-settings?stripe=success`,
        type: "account_onboarding",
      })

      const accountLink = response.data.data as any
      
      // Redirect to Stripe onboarding
      if (accountLink?.attributes?.url) {
        window.location.href = accountLink.attributes.url
      }
    } catch (error: any) {
      console.error("Error creating account link:", error)
      toast.error(error.message || "Failed to initiate verification")
      setIsSaving(false)
    }
  }

  const handleSaveDetails = async () => {
    setIsSaving(true)

    try {
      // Create Stripe account with selected country
      await clientSdk.stripeAccount.create({
        country: country,
        requestedCapabilities: ["card_payments", "transfers"]
      } as any, {
        expand: true
      })

      toast.success("Payout details saved! Please complete verification.")
      
      // Refresh to show verification prompt
      const response = await clientSdk.stripeAccount.fetch()
      setStripeAccount(response.data.data)
    } catch (error: any) {
      console.error("Error saving payout details:", error)
      toast.error(error.message || "Failed to save payout details")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-[2.5rem] font-bold leading-normal">Payout Details</h1>
          <p className="text-[1rem] text-[#6B7280] leading-normal">
            Manage your payout preferences
          </p>
        </div>
        <div className="flex items-center justify-center py-20">
          <p className="text-[1.125rem] text-[#6B7280]">Loading...</p>
        </div>
      </div>
    )
  }

  // If account exists and is verified
  const isVerified = stripeAccount?.attributes?.stripeAccountData?.charges_enabled
  const stripeAccountData = stripeAccount?.attributes?.stripeAccountData

  const handleEditStripeAccount = async () => {
    setIsSaving(true)
    try {
      // Create account link for editing
      const currentUrl = window.location.origin
      const response = await clientSdk.stripeAccountLinks.create({
        failureURL: `${currentUrl}/account-settings?stripe=failed`,
        successURL: `${currentUrl}/account-settings?stripe=success`,
        type: "account_update",
      })

      const accountLink = response.data.data as any
      
      // Redirect to Stripe for editing
      if (accountLink?.attributes?.url) {
        window.location.href = accountLink.attributes.url
      }
    } catch (error: any) {
      console.error("Error creating edit link:", error)
      toast.error(error.message || "Failed to open Stripe account editor")
      setIsSaving(false)
    }
  }

  if (stripeAccount && isVerified) {
    // Get bank account details if available
    const externalAccount = stripeAccountData?.external_accounts?.data?.[0]
    const last4 = externalAccount?.last4 || "****"
    const accountCountry = stripeAccountData?.country || country
    const accountType = stripeAccountData?.business_type || "individual"

    return (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-[2.5rem] font-bold leading-normal">Payout Details</h1>
          <p className="text-[1rem] text-[#6B7280] leading-normal">
            Your payout account is verified and ready
          </p>
        </div>

        {/* Account Details */}
        <div className="flex flex-col gap-6">
          {/* Account Type */}
          <div className="flex flex-col gap-2">
            <h3 className="text-[1.125rem] font-medium text-[#374151]">Account type</h3>
            <p className="text-[1.25rem] text-black capitalize">{accountType}</p>
          </div>

          {/* Country */}
          <div className="flex flex-col gap-2">
            <h3 className="text-[1.125rem] font-medium text-[#374151]">Country</h3>
            <p className="text-[1.25rem] text-black">
              {COUNTRIES.find(c => c.value === accountCountry)?.label || accountCountry}
            </p>
          </div>

          {/* Bank Account */}
          {externalAccount && (
            <div className="flex flex-col gap-2">
              <h3 className="text-[1.125rem] font-medium text-[#374151]">Bank account</h3>
              <p className="text-[1.25rem] text-black">
                •••••••••••••••••••••• {last4}
              </p>
            </div>
          )}
        </div>

        {/* Success Banner */}
        <div className="flex items-center justify-between gap-6 p-6 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-xl">
              ✓
            </div>
            <p className="text-[1.125rem] font-semibold text-green-900">
              Your Stripe account is up to date!
            </p>
          </div>
          <Button
            onClick={handleEditStripeAccount}
            disabled={isSaving}
            variant="ghost"
            className="flex items-center gap-2 text-[1rem] font-medium text-green-900 hover:text-green-700 hover:bg-green-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              <path d="m15 5 4 4" />
            </svg>
            {isSaving ? "Redirecting..." : "Edit Stripe account"}
          </Button>
        </div>
      </div>
    )
  }

  // If account exists but not verified
  if (stripeAccount && !isVerified) {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-[2.5rem] font-bold leading-normal">Payout Details</h1>
          <p className="text-[1rem] text-[#6B7280] leading-normal">
            Complete verification to receive payments
          </p>
        </div>

        <div className="flex items-center justify-between gap-6 p-8 bg-[#FFFBEB] border border-[#FDE68A] rounded-lg">
          <div className="flex-1">
            <h3 className="text-[1.125rem] font-bold text-black mb-2">
              Complete verification to receive payments
            </h3>
            <p className="text-[1rem] text-[#78716C]">
              Stripe needs some more information from you to verify your account.
            </p>
          </div>
          <Button
            onClick={handleGetVerified}
            disabled={isSaving}
            variant="default"
            className="bg-black text-white hover:bg-black/90 px-8 py-3 text-[1.125rem] font-semibold"
          >
            {isSaving ? "Redirecting..." : "Get Verified"}
          </Button>
        </div>

        <p className="text-[0.875rem] text-[#6B7280]">
          You will be redirected to Stripe to complete the verification process.
        </p>
      </div>
    )
  }

  // No account exists - show creation form
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-[2.5rem] font-bold leading-normal">Payout Details</h1>
        <p className="text-[1rem] text-[#6B7280] leading-normal">
          Set up your payout account to receive payments
        </p>
      </div>

      <form className="flex flex-col gap-8">
        {/* Account Type */}
        <Field>
          <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
            Account type
          </FieldLabel>
          <Combobox
            value={accountType}
            onValueChange={setAccountType}
            options={ACCOUNT_TYPES}
            placeholder="Select account type"
            searchPlaceholder="Search account types..."
            emptyMessage="No account type found."
          />
        </Field>

        {/* Country */}
        <Field>
          <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
            Country
          </FieldLabel>
          <Combobox
            value={country}
            onValueChange={setCountry}
            options={COUNTRIES}
            placeholder="Select country"
            searchPlaceholder="Search countries..."
            emptyMessage="No country found."
          />
        </Field>

        {/* Agreement Text */}
        <p className="text-[0.875rem] text-[#6B7280] leading-normal">
          By clicking "Save Details", you agree to create a Stripe Connected Account. After saving, you'll need to complete verification to receive payments.
        </p>

        {/* Save Button */}
        <Button
          type="button"
          onClick={handleSaveDetails}
          disabled={isSaving}
          variant="primary"
          className="w-50"
        >
          {isSaving ? "Saving..." : "Save Details"}
        </Button>
      </form>
    </div>
  )
}
