"use client"

import { useState } from "react"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Button } from "@/components/ui/button"
import { Plus, Trash2 } from "lucide-react"

export interface PriceVariation {
  id: string
  name: string
  price: string
  hours: string
  minutes: string
}

interface StepPricingProps {
  listingType?: string
  pricePerSession?: string
  sessionHours?: string
  sessionMinutes?: string
  bookingStartInterval?: string
  variations?: PriceVariation[]
  onPricePerSessionChange?: (value: string) => void
  onSessionHoursChange?: (value: string) => void
  onSessionMinutesChange?: (value: string) => void
  onBookingStartIntervalChange?: (value: string) => void
  onVariationsChange?: (variations: PriceVariation[]) => void
}

// Generate hour options (0-23)
const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => i.toString())

// Minute options
const MINUTE_OPTIONS = ["0", "15", "30", "45"]

export const StepPricing = ({
  listingType,
  pricePerSession,
  sessionHours,
  sessionMinutes,
  bookingStartInterval,
  variations = [],
  onPricePerSessionChange,
  onSessionHoursChange,
  onSessionMinutesChange,
  onBookingStartIntervalChange,
  onVariationsChange,
}: StepPricingProps) => {
  const isBookingPerPerson = listingType === "per_person"
  const isRetainer = listingType === "retainer_half" || listingType === "retainer_full"

  const addVariation = () => {
    const newVariation: PriceVariation = {
      id: Date.now().toString(),
      name: "",
      price: "",
      hours: "1",
      minutes: "0",
    }
    onVariationsChange?.([...variations, newVariation])
  }

  const removeVariation = (id: string) => {
    onVariationsChange?.(variations.filter((v) => v.id !== id))
  }

  const updateVariation = (id: string, field: keyof PriceVariation, value: string) => {
    onVariationsChange?.(
      variations.map((v) => (v.id === id ? { ...v, [field]: value } : v))
    )
  }

  return (
    <div className="flex flex-col gap-10 w-full">
      {/* Heading */}
      <h1 className="text-6xl font-bold text-foreground">Pricing</h1>

      {/* Form Fields */}
      <div className="flex flex-col gap-12 w-full">
        {/* Retainer Types - Show Variations */}
        {isRetainer ? (
          <>
            {variations.map((variation, index) => (
              <div key={variation.id} className="flex flex-col gap-12">
                {/* Variation Name */}
                <Field>
                  <FieldLabel className="text-lg font-medium">
                    Variation name <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Input
                    type="text"
                    value={variation.name}
                    onChange={(e) => updateVariation(variation.id, "name", e.target.value)}
                    placeholder="Enter variation name..."
                    className="h-15 px-6 text-lg font-medium rounded-[0.625rem]"
                  />
                </Field>

                {/* Price Per Session */}
                <Field>
                  <FieldLabel className="text-lg font-medium">
                    Price per session <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Input
                    type="number"
                    value={variation.price}
                    onChange={(e) => updateVariation(variation.id, "price", e.target.value)}
                    placeholder="Add a price..."
                    className="h-15 px-6 text-lg font-medium rounded-[0.625rem]"
                    min="0"
                    step="0.01"
                  />
                </Field>

                {/* Session Length */}
                <Field>
                  <FieldLabel className="text-lg font-medium">
                    Session length
                  </FieldLabel>
                  <div className="flex gap-4">
                    {/* Hours Select */}
                    <Select
                      value={variation.hours}
                      onValueChange={(value) => updateVariation(variation.id, "hours", value)}
                    >
                      <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem] flex-1">
                        <SelectValue placeholder="1 hour" />
                      </SelectTrigger>
                      <SelectContent>
                        {HOUR_OPTIONS.map((hour) => (
                          <SelectItem key={hour} value={hour}>
                            {hour} {parseInt(hour) === 1 ? "hour" : "hours"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Minutes Select */}
                    <Select
                      value={variation.minutes}
                      onValueChange={(value) => updateVariation(variation.id, "minutes", value)}
                    >
                      <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem] flex-1">
                        <SelectValue placeholder="0 minutes" />
                      </SelectTrigger>
                      <SelectContent>
                        {MINUTE_OPTIONS.map((minute) => (
                          <SelectItem key={minute} value={minute}>
                            {minute} {parseInt(minute) === 1 ? "minute" : "minutes"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </Field>

                {/* Delete Button - Show when more than 1 variation */}
                {variations.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeVariation(variation.id)}
                    className="flex items-center gap-2 text-base font-bold text-destructive hover:text-destructive/80 transition-colors self-start"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete variation</span>
                  </button>
                )}

                {/* Separator between variations */}
                {index < variations.length - 1 && (
                  <div className="border-t border-border" />
                )}
              </div>
            ))}

            {/* Separator before Add button */}
            {variations.length > 0 && (
              <div className="border-t border-border" />
            )}

            {/* Add Variation Button */}
            <button
              type="button"
              onClick={addVariation}
              className="flex items-center gap-2 text-lg font-bold text-primary hover:text-primary/80 transition-colors self-start"
            >
              <Plus className="w-3 h-3" />
              <span>Add a price variation</span>
            </button>

            {/* Separator before booking interval */}
            <div className="border-t border-border" />

            {/* Allowed booking start times */}
            <Field>
              <FieldLabel className="text-lg font-medium mb-6">
              Allowed booking start times
              </FieldLabel>
              <RadioGroup
                value={bookingStartInterval}
                onValueChange={onBookingStartIntervalChange}
                className="flex flex-col gap-5"
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem
                    value="every-hour"
                    id="every-hour"
                    className="w-6 h-6"
                  />
                  <label
                    htmlFor="every-hour"
                    className="text-lg font-normal text-foreground cursor-pointer"
                  >
                    Every hour
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <RadioGroupItem
                    value="every-half-hour"
                    id="every-half-hour"
                    className="w-6 h-6"
                  />
                  <label
                    htmlFor="every-half-hour"
                    className="text-lg font-normal text-foreground cursor-pointer"
                  >
                    Every half hour
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <RadioGroupItem
                    value="every-quarter-hour"
                    id="every-quarter-hour"
                    className="w-6 h-6"
                  />
                  <label
                    htmlFor="every-quarter-hour"
                    className="text-lg font-normal text-foreground cursor-pointer"
                  >
                    Every quarter hour
                  </label>
                </div>
              </RadioGroup>
            </Field>
          </>
        ) : (
          <>
            {/* Non-Retainer Types - Single Price Field */}
            <Field>
              <FieldLabel className="text-lg font-medium">
                {isBookingPerPerson ? "Price per session" : "Price Per Hour (£)"} <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                type="number"
                value={pricePerSession}
                onChange={(e) => onPricePerSessionChange?.(e.target.value)}
                placeholder="Add a price..."
                className="h-15 px-6 text-lg font-medium rounded-[0.625rem]"
                min="0"
                step="0.01"
              />
            </Field>


            {/* Booking-per-person session controls are hidden for now. */}
            {false && (
              <>
                {/* Session Length - Only for Booking Per Person */}
                {isBookingPerPerson && (
                  <Field>
                    <FieldLabel className="text-lg font-medium">
                      Session length
                    </FieldLabel>
                    <div className="flex gap-4">
                      {/* Hours Select */}
                      <Select value={sessionHours} onValueChange={onSessionHoursChange}>
                        <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem] flex-1">
                          <SelectValue placeholder="1 hour" />
                        </SelectTrigger>
                        <SelectContent>
                          {HOUR_OPTIONS.map((hour) => (
                            <SelectItem key={hour} value={hour}>
                              {hour} {parseInt(hour) === 1 ? "hour" : "hours"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {/* Minutes Select */}
                      <Select value={sessionMinutes} onValueChange={onSessionMinutesChange}>
                        <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem] flex-1">
                          <SelectValue placeholder="0 minutes" />
                        </SelectTrigger>
                        <SelectContent>
                          {MINUTE_OPTIONS.map((minute) => (
                            <SelectItem key={minute} value={minute}>
                              {minute} {parseInt(minute) === 1 ? "minute" : "minutes"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </Field>
                )}

                {/* Separator - Only for Booking Per Person */}
                {isBookingPerPerson && (
                  <div className="border-t border-border" />
                )}

                {/* Allowed booking start times - Only for Booking Per Person */}
                {isBookingPerPerson && (
                  <Field>
                    <FieldLabel className="text-lg font-medium mb-6">
                    Allowed booking start times
                    </FieldLabel>
                    <RadioGroup
                      value={bookingStartInterval}
                      onValueChange={onBookingStartIntervalChange}
                      className="flex flex-col gap-5"
                    >
                      <div className="flex items-center gap-3">
                        <RadioGroupItem
                          value="every-hour"
                          id="every-hour"
                          className="w-6 h-6"
                        />
                        <label
                          htmlFor="every-hour"
                          className="text-lg font-normal text-foreground cursor-pointer"
                        >
                          Every hour
                        </label>
                      </div>
                      <div className="flex items-center gap-3">
                        <RadioGroupItem
                          value="every-half-hour"
                          id="every-half-hour"
                          className="w-6 h-6"
                        />
                        <label
                          htmlFor="every-half-hour"
                          className="text-lg font-normal text-foreground cursor-pointer"
                        >
                          Every half hour
                        </label>
                      </div>
                      <div className="flex items-center gap-3">
                        <RadioGroupItem
                          value="every-quarter-hour"
                          id="every-quarter-hour"
                          className="w-6 h-6"
                        />
                        <label
                          htmlFor="every-quarter-hour"
                          className="text-lg font-normal text-foreground cursor-pointer"
                        >
                          Every quarter hour
                        </label>
                      </div>
                    </RadioGroup>
                  </Field>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
