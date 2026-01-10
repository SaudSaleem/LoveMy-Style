"use client"

import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { LocationCombobox } from "@/components/ui/location-combobox"
import type { MapboxFeature } from "@/lib/geocode"

interface StepLocationProps {
  address?: string
  aptSuite?: string
  onAddressChange?: (value: string, feature?: MapboxFeature) => void
  onAptSuiteChange?: (value: string) => void
}

export const StepLocation = ({
  address,
  aptSuite,
  onAddressChange,
  onAptSuiteChange,
}: StepLocationProps) => {
  return (
    <div className="flex flex-col gap-10 w-full">
      {/* Heading */}
      <h1 className="text-6xl font-bold text-foreground">Location</h1>

      {/* Form Fields */}
      <div className="flex flex-col gap-12 w-full">
        {/* Address with Autocomplete */}
        <Field>
          <FieldLabel className="text-lg font-medium">
            Address <span className="text-destructive">*</span>
          </FieldLabel>
          <LocationCombobox
            value={address}
            onValueChange={onAddressChange}
            placeholder="123 Example Street"
          />
        </Field>

        {/* Apt, Suite, Building # */}
        <Field>
          <FieldLabel className="text-lg font-medium">
            Apt, suite, building # • optional
          </FieldLabel>
          <Input
            type="text"
            value={aptSuite}
            onChange={(e) => onAptSuiteChange?.(e.target.value)}
            placeholder="Enter apartment, suite, or building number..."
            className="h-15 px-6 text-lg font-medium rounded-[0.625rem]"
          />
        </Field>
      </div>
    </div>
  )
}

