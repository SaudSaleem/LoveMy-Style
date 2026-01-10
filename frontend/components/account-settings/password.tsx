"use client"

import * as React from "react"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { clientSdk } from "@/lib/sharetribe.client"
import { toast } from "sonner"

export function Password() {
  const [isSaving, setIsSaving] = React.useState(false)
  const [passwordData, setPasswordData] = React.useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      // Validate passwords match
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error("New passwords do not match")
        setIsSaving(false)
        return
      }

      // Validate password length
      if (passwordData.newPassword.length < 8) {
        toast.error("Password must be at least 8 characters")
        setIsSaving(false)
        return
      }

      // Change password via SDK
      await clientSdk.currentUser.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      })

      toast.success("Password changed successfully!")
      
      // Clear form
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      })
    } catch (error: any) {
      console.error("Error changing password:", error)
      if (error.status === 403) {
        toast.error("Current password is incorrect")
      } else {
        toast.error(error.message || "Failed to change password")
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-[2.5rem] font-bold leading-normal">Change Password</h1>
        <p className="text-[1rem] text-[#6B7280] leading-normal">
          Update your password to keep your account secure
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        <Field>
          <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
            Current Password
          </FieldLabel>
          <Input
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
            placeholder="Enter current password"
            className="px-6 py-4 text-[1.125rem]"
            required
          />
        </Field>

        <Field>
          <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
            New Password
          </FieldLabel>
          <Input
            type="password"
            value={passwordData.newPassword}
            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
            placeholder="Enter new password"
            className="px-6 py-4 text-[1.125rem]"
            required
          />
          <p className="text-[0.875rem] text-[#6B7280]">
            Must be at least 8 characters long
          </p>
        </Field>

        <Field>
          <FieldLabel className="text-[1.125rem] font-medium text-[#374151]">
            Confirm New Password
          </FieldLabel>
          <Input
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
            placeholder="Confirm new password"
            className="px-6 py-4 text-[1.125rem]"
            required
          />
        </Field>

        <Button
          type="submit"
          variant="primary"
          disabled={isSaving}
          className="w-50"
        >
          {isSaving ? "Changing..." : "Change Password"}
        </Button>
      </form>
    </div>
  )
}

