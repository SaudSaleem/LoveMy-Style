"use client";

import * as React from "react";
import { CardElement } from "@stripe/react-stripe-js";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Combobox } from "@/components/ui/combobox";
import { Checkbox } from "@/components/ui/checkbox";

type CountryOption = { value: string; label: string };

type PaymentCardFieldsProps = {
  title?: string;
  description?: string;
  cardElementOptions?: Record<string, unknown>;
  onCardChange?: (event: any) => void;
  showSaveCard?: boolean;
  saveCard?: boolean;
  onSaveCardChange?: (checked: boolean) => void;
  authText?: string;
  variant?: "checkout" | "account";
};

export function PaymentCardFields({
  title = "Payment",
  description,
  cardElementOptions,
  onCardChange,
  showSaveCard = false,
  saveCard = false,
  onSaveCardChange,
  authText,
  variant = "checkout",
}: PaymentCardFieldsProps) {
  const titleClass =
    variant === "account"
      ? "text-[1.5rem] font-bold text-[#111827]"
      : "text-lg font-semibold text-gray-900";
  const descriptionClass =
    variant === "account"
      ? "text-[1rem] text-[#6B7280] leading-normal"
      : "text-sm font-medium text-gray-700";
  const cardContainerClass =
    variant === "account"
      ? "border border-input rounded-md p-4 bg-background shadow-xs focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]"
      : "rounded-lg border border-gray-200 px-4 py-3";
  const authTextClass =
    variant === "account"
      ? "text-[1rem] text-[#6B7280] leading-normal"
      : "text-sm text-gray-600";

  return (
    <div className="space-y-4">
      <h2 className={titleClass}>{title}</h2>

      <div className="space-y-2">
        {description ? <p className={descriptionClass}>{description}</p> : null}
        <div className={cardContainerClass}>
          <CardElement options={cardElementOptions} onChange={onCardChange} />
        </div>
      </div>

      {showSaveCard && (
        <label className="flex items-start gap-3 text-sm text-gray-700">
          <Checkbox
            checked={saveCard}
            onCheckedChange={(checked) => onSaveCardChange?.(Boolean(checked))}
          />
          <span>Save card details for future orders</span>
        </label>
      )}

      {authText ? <p className={authTextClass}>{authText}</p> : null}
    </div>
  );
}

type BillingDetailsFieldsProps = {
  variant?: "checkout" | "account";
  cardholderName: string;
  streetAddress: string;
  aptNumber: string;
  postalCode: string;
  city: string;
  state: string;
  country: string;
  onCardholderNameChange: (value: string) => void;
  onStreetAddressChange: (value: string) => void;
  onAptNumberChange: (value: string) => void;
  onPostalCodeChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onStateChange: (value: string) => void;
  onCountryChange: (value: string) => void;
  countryOptions: CountryOption[];
};

export function BillingDetailsFields({
  variant = "checkout",
  cardholderName,
  streetAddress,
  aptNumber,
  postalCode,
  city,
  state,
  country,
  onCardholderNameChange,
  onStreetAddressChange,
  onAptNumberChange,
  onPostalCodeChange,
  onCityChange,
  onStateChange,
  onCountryChange,
  countryOptions,
}: BillingDetailsFieldsProps) {
  const labelClass =
    variant === "account"
      ? "text-[1.125rem] font-medium text-[#374151]"
      : "text-sm font-medium text-gray-700";
  const inputClass =
    variant === "account"
      ? "h-15 text-[1.25rem] placeholder:text-[#9CA3AF]"
      : "";
  const gridClass =
    variant === "account"
      ? "grid grid-cols-2 gap-6"
      : "grid grid-cols-1 gap-4 md:grid-cols-2";
  const titleClass =
    variant === "account"
      ? "text-[1.5rem] font-bold text-[#111827]"
      : "text-lg font-semibold text-gray-900";

  return (
    <div className="space-y-6">
      <h2 className={titleClass}>Billing details</h2>

      <Field>
        <FieldLabel className={labelClass}>Card holder&apos;s name</FieldLabel>
        <Input
          type="text"
          placeholder="Name on card"
          value={cardholderName}
          onChange={(event) => onCardholderNameChange(event.target.value)}
          className={inputClass}
        />
      </Field>

      <div className={gridClass}>
        <Field>
          <FieldLabel className={labelClass}>Street address</FieldLabel>
          <Input
            type="text"
            placeholder="123 Example Street"
            value={streetAddress}
            onChange={(event) => onStreetAddressChange(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field>
          <FieldLabel className={labelClass}>Apt # · optional</FieldLabel>
          <Input
            type="text"
            placeholder="A 42"
            value={aptNumber}
            onChange={(event) => onAptNumberChange(event.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <div className={gridClass}>
        <Field>
          <FieldLabel className={labelClass}>Postal code</FieldLabel>
          <Input
            type="text"
            placeholder="00100"
            value={postalCode}
            onChange={(event) => onPostalCodeChange(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field>
          <FieldLabel className={labelClass}>City</FieldLabel>
          <Input
            type="text"
            placeholder="Helsinki"
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <div className={gridClass}>
        <Field>
          <FieldLabel className={labelClass}>State · optional</FieldLabel>
          <Input
            type="text"
            placeholder="Enter your state"
            value={state}
            onChange={(event) => onStateChange(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field>
          <FieldLabel className={labelClass}>Country</FieldLabel>
          <Combobox
            value={country}
            onValueChange={onCountryChange}
            options={countryOptions}
            placeholder="Select a country..."
            searchPlaceholder="Search countries..."
            emptyMessage="No country found."
          />
        </Field>
      </div>
    </div>
  );
}
