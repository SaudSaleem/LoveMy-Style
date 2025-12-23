"use client"

import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

interface StepPricingProps {
  pricePerHour?: string
  onPricePerHourChange?: (value: string) => void
}

export const StepPricing = ({
  pricePerHour,
  onPricePerHourChange,
}: StepPricingProps) => {
  return (
    <div className="flex flex-col gap-10 w-full">
      {/* Heading */}
      <h1 className="text-6xl font-bold text-foreground">Pricing</h1>

      {/* Form Fields */}
      <div className="flex flex-col gap-4 4xl:gap-12 w-full">
        {/* Price Per Hour */}
        <Field>
          <FieldLabel className="text-lg font-medium">
            Price Per Hour (£)
          </FieldLabel>
          <Input
            type="number"
            value={pricePerHour}
            onChange={(e) => onPricePerHourChange?.(e.target.value)}
            placeholder="Add a value..."
            className="h-15 px-6 text-lg font-medium rounded-[0.625rem]"
            min="0"
            step="0.01"
          />
        </Field>
      </div>
    </div>
  )
}
