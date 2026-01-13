"use client"

import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { LISTING_TYPES, CATEGORIES, SUBCATEGORIES, type CategoryValue } from "@/constants"

interface StepDetailsProps {
  listingType?: string
  category?: string
  subcategory?: string
  listingTitle?: string
  description?: string
  videoUrl?: string
  onListingTypeChange?: (value: string) => void
  onCategoryChange?: (value: string) => void
  onSubcategoryChange?: (value: string) => void
  onListingTitleChange?: (value: string) => void
  onDescriptionChange?: (value: string) => void
  onVideoUrlChange?: (value: string) => void
}

export const StepDetails = ({
  listingType,
  category,
  subcategory,
  listingTitle,
  description,
  videoUrl,
  onListingTypeChange,
  onCategoryChange,
  onSubcategoryChange,
  onListingTitleChange,
  onDescriptionChange,
  onVideoUrlChange,
}: StepDetailsProps) => {
  return (
    <div className="flex flex-col gap-10 w-full">
      {/* Heading */}
      <h1 className="text-6xl font-bold text-foreground">Listing Details</h1>

      {/* Form Fields */}
      <div className="flex flex-col gap-4 4xl:gap-12 w-full">
        {/* Listing Type */}
        <Field>
          <FieldLabel className="text-lg font-medium">
            Listing Type <span className="text-destructive">*</span>
          </FieldLabel>
          <Select value={listingType} onValueChange={onListingTypeChange}>
            <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem]">
              <SelectValue placeholder="Select a listing type" />
            </SelectTrigger>
            <SelectContent>
              {LISTING_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        {/* Category */}
        <Field>
          <FieldLabel className="text-lg font-medium">
            Category <span className="text-destructive">*</span>
          </FieldLabel>
          <Select value={category} onValueChange={onCategoryChange}>
            <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem]">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        {/* Subcategory */}
        <Field>
          <FieldLabel className="text-lg font-medium">
            Subcategory <span className="text-destructive">*</span>
          </FieldLabel>
          <Select value={subcategory} onValueChange={onSubcategoryChange}>
            <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem]">
              <SelectValue placeholder="Select a subcategory" />
            </SelectTrigger>
            <SelectContent>
              {category && SUBCATEGORIES[category as CategoryValue]?.map((subcat) => (
                <SelectItem key={subcat.value} value={subcat.value}>
                  {subcat.label}
                </SelectItem>
              ))}
              {!category && (
                <SelectItem value="placeholder" disabled>
                  Please select a category first
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </Field>

        {/* Listing Title */}
        <Field>
          <FieldLabel className="text-lg font-medium">
            Listing Title <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            value={listingTitle}
            onChange={(e) => onListingTitleChange?.(e.target.value)}
            placeholder="Enter a title for your listing..."
            className="h-15 px-6 text-lg font-medium rounded-[0.625rem]"
          />
        </Field>

        {/* Listing Description */}
        <Field>
          <FieldLabel className="text-lg font-medium">
            Listing Description <span className="text-destructive">*</span>
          </FieldLabel>
          <Textarea
            value={description}
            onChange={(e) => onDescriptionChange?.(e.target.value)}
            placeholder="Describe your listing in more detail..."
            className="min-h-50 4xl:min-h-97 px-6 py-5 text-lg font-medium rounded-[0.625rem] resize-none"
          />
        </Field>

        {/* Video URL */}
        <Field>
          <FieldLabel className="text-lg font-medium">
          Video Introduction (optional)
          </FieldLabel>
          <Input
            value={videoUrl}
            onChange={(e) => onVideoUrlChange?.(e.target.value)}
            placeholder="Enter a video URL (e.g., YouTube, Vimeo)..."
            className="h-15 px-6 text-lg font-medium rounded-[0.625rem]"
          />
        </Field>
      </div>
    </div>
  )
}
