"use client"

import * as React from "react"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { clientSdk } from "@/lib/sharetribe.client"
import { toast } from "sonner"

interface ContactDetailsProps {
  initialEmail: string
  initialPhoneNumber: string
}

export function ContactDetails({ initialEmail, initialPhoneNumber }: ContactDetailsProps) {
  const [isSaving, setIsSaving] = React.useState(false)
  const [contactData, setContactData] = React.useState({
    email: initialEmail,
    phoneNumber: initialPhoneNumber,
  })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      // Update phone number in protected data
      await clientSdk.currentUser.updateProfile({
        protectedData: {
          phoneNumber: contactData.phoneNumber,
        },
      })

      toast.success("Contact details updated successfully!")
    } catch (error: any) {
      console.error("Error updating contact details:", error)
      toast.error(error.message || "Failed to update contact details")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-[2.5rem] font-bold leading-normal">Contact Details</h1>
        <p className="text-[1rem] text-[#6B7280] leading-normal">
          Manage your contact information
        </p>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-8">
        <Field>
          <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
            Email Address
          </FieldLabel>
          <Input
            type="email"
            value={contactData.email}
            disabled
            className=" bg-[#F3F4F6] cursor-not-allowed"
          />
          <p className="text-[0.875rem] text-[#6B7280]">
            Email cannot be changed. Contact support if you need to update your email.
          </p>
        </Field>

        <Field>
          <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
            Phone Number
          </FieldLabel>
          <Input
            type="tel"
            value={contactData.phoneNumber}
            onChange={(e) => setContactData({ ...contactData, phoneNumber: e.target.value })}
            placeholder="Enter your phone number"
            className="px-6 py-4 text-[1.125rem]"
          />
        </Field>

        <Button
          type="submit"
          variant="primary"
          disabled={isSaving}
          className="w-50"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  )
}

