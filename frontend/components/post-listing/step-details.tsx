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
              <SelectItem value="hourly">Hourly Booking</SelectItem>
              <SelectItem value="per_person">Booking per person</SelectItem>
              <SelectItem value="retainer_half">1/2 Day Retainer</SelectItem>
              <SelectItem value="retainer_full">Full Day Retainer</SelectItem>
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
              <SelectItem value="executive-strategy">Executive & Strategy</SelectItem>
              <SelectItem value="brand-product-creative">Brand, Product & Creative</SelectItem>
              <SelectItem value="sales-channel-management">Sales & Channel Management</SelectItem>
              <SelectItem value="marketing-brand-growth-pr">Marketing, Brand Growth & PR</SelectItem>
              <SelectItem value="finance-admin-commercial">Finance, Admin & Commercial</SelectItem>
              <SelectItem value="people-culture-esg">People, Culture & ESG</SelectItem>
              <SelectItem value="technology-data">Technology & Data</SelectItem>
              <SelectItem value="emerging-departments">Emerging Departments</SelectItem>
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
              <SelectItem value="ceo">Chief Executive Officer (CEO)</SelectItem>
              <SelectItem value="cfo">Chief Financial Officer (CFO)</SelectItem>
              <SelectItem value="cpo">Chief Product Officer (CPO)</SelectItem>
              <SelectItem value="coo">Chief Operations Officer (COO)</SelectItem>
              <SelectItem value="cto">Chief Technology Officer (CTO)</SelectItem>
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
