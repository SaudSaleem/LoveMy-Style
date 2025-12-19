"use client"

import * as React from "react"
import { Suspense } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { KeyRound } from "lucide-react"
import { clientSdk } from "@/lib/sharetribe.client"
import Link from "next/link"
import { useSearchParams, useRouter } from "next/navigation"

function ResetPasswordContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get('t')
  
  const [isLoading, setIsLoading] = React.useState(false)
  const [showSuccess, setShowSuccess] = React.useState(false)
  const [email, setEmail] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [resetComplete, setResetComplete] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Validate email
      if (!email) {
        toast.error("Email is required")
        return
      }

      // Call ShareTribe SDK to request password reset
      await clientSdk.passwordReset.request({
        email: email
      }, {})

      // Show success screen
      setShowSuccess(true)
      toast.success("Password reset instructions sent!")
    } catch (error: any) {
      console.error("Password reset error:", error)
      
      // Handle specific errors
      const errorMessage = error.status === 409
        ? "No account found with this email address"
        : error.message || "An unexpected error occurred. Please try again."
      
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    setIsLoading(true)

    try {
      await clientSdk.passwordReset.request({
        email: email
      }, {})

      toast.success("Instructions resent successfully!")
    } catch (error: any) {
      console.error("Resend error:", error)
      toast.error(error.message || "Failed to resend instructions. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFixEmail = () => {
    setShowSuccess(false)
    setEmail("")
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Validate inputs
      if (!email) {
        toast.error("Email is required")
        return
      }

      if (!newPassword) {
        toast.error("New password is required")
        return
      }

      if (newPassword.length < 8) {
        toast.error("Password must be at least 8 characters")
        return
      }

      if (newPassword.length > 256) {
        toast.error("Password must be less than 256 characters")
        return
      }

      // Call ShareTribe SDK to reset password
      await clientSdk.passwordReset.reset({
        email: email,
        passwordResetToken: token || "",
        newPassword: newPassword
      } as any, {})

      setResetComplete(true)
      toast.success("Password reset successfully!")
    } catch (error: any) {
      console.error("Password reset error:", error)
      
      // Handle specific errors
      const errorMessage = error.status === 403
        ? "Invalid or expired reset token. Please request a new password reset link."
        : error.message || "An unexpected error occurred. Please try again."
      
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  // If token exists in URL, show the reset password form
  if (token) {
    if (resetComplete) {
      return (
        <div className="bg-foreground">
          <div className="w-full max-w-4xl mx-auto py-18">
            <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-[10px] shadow-[0px_4px_64px_0px_rgba(0,0,0,0.5)] p-12">
              <div className="flex flex-col items-center justify-center py-8 px-6">
                {/* Key Icon */}
                <div className="mb-8">
                  <KeyRound className="w-24 h-24 text-primary" strokeWidth={1.5} />
                </div>

                {/* Title */}
                <h1 className="text-background text-[2.5rem] font-bold leading-tight mb-8 text-center">
                  Password reset successful!
                </h1>

                {/* Message */}
                <p className="text-background/80 text-lg leading-relaxed mb-8 text-center max-w-2xl">
                  Your password has been successfully reset. You can now log in with your new password.
                </p>

                {/* Login Button */}
                <Link href="/login">
                  <Button variant="primary">
                    Go to Login
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="bg-foreground">
        <div className="w-full max-w-4xl mx-auto py-18">
          <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-[10px] shadow-[0px_4px_64px_0px_rgba(0,0,0,0.5)] p-12">
            <div className="flex flex-col py-8 px-6">
              {/* Key Icon */}
              <div className="mb-8">
                <KeyRound className="w-20 h-20 text-primary" strokeWidth={1.5} />
              </div>

              {/* Title */}
              <h1 className="text-background text-[2.5rem] font-bold leading-tight mb-6">
                Reset your password
              </h1>

              {/* Description */}
              <p className="text-background/80 text-lg leading-relaxed mb-8 max-w-2xl">
                Please provide a new password.
              </p>

              {/* Form */}
              <form onSubmit={handleResetPassword} className="flex flex-col gap-6">
                {/* Email Field */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="reset-email" variant="auth">
                    Email
                  </Label>
                  <Input
                    id="reset-email"
                    type="email"
                    variant="transparent"
                    placeholder="jane.doe@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {/* New Password Field */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="new-password" variant="auth">
                    Your new password
                  </Label>
                  <Input
                    id="new-password"
                    type="password"
                    variant="transparent"
                    placeholder="Enter your new password..."
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    maxLength={256}
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isLoading}
                >
                  {isLoading ? "Resetting password..." : "Reset password"}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-foreground">
      <div className="w-full max-w-4xl mx-auto py-18">
        <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-[10px] shadow-[0px_4px_64px_0px_rgba(0,0,0,0.5)] p-12">
          {showSuccess ? (
            // Success Screen - Check your email inbox
            <div className="flex flex-col items-center justify-center py-8 px-6">
              {/* Key Icon */}
              <div className="mb-8">
                <KeyRound className="w-24 h-24 text-primary" strokeWidth={1.5} />
              </div>

              {/* Title */}
              <h1 className="text-background text-[2.5rem] font-bold leading-tight mb-8 text-center">
                Check your email inbox
              </h1>

              {/* Message */}
              <p className="text-background/80 text-lg leading-relaxed mb-2 text-center max-w-2xl">
                Instructions to reset your password have been sent to{" "}
                <span className="font-semibold text-background">
                  {email}
                </span>
                .
              </p>

              {/* Action Links */}
              <div className="mt-12 text-background/70 text-base text-center">
                <p className="mb-2">
                  Didn't get the email?{" "}
                  <button
                    onClick={handleResend}
                    disabled={isLoading}
                    className="text-background font-bold hover:underline disabled:opacity-50"
                  >
                    {isLoading ? "Sending..." : "Send another email."}
                  </button>
                </p>
                <p>
                  Oops, typo in your email?{" "}
                  <button
                    onClick={handleFixEmail}
                    className="text-background font-bold hover:underline"
                  >
                    Fix it.
                  </button>
                </p>
              </div>
            </div>
          ) : (
            // Request Form - Forgot your password?
            <div className="flex flex-col py-8 px-6">
              {/* Key Icon */}
              <div className="mb-8">
                <KeyRound className="w-20 h-20 text-primary" strokeWidth={1.5} />
              </div>

              {/* Title */}
              <h1 className="text-background text-[2.5rem] font-bold leading-tight mb-6">
                Forgot your password?
              </h1>

              {/* Description */}
              <p className="text-background/80 text-lg leading-relaxed mb-8 max-w-2xl">
                No worries! Please enter the email address you used to sign up and we'll send you instructions to set a new password.
              </p>

              {/* Form */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                {/* Email Field */}
                <div className="flex flex-col gap-3">
                  <Label htmlFor="email" variant="auth">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    variant="transparent"
                    placeholder="jane.doe@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {/* Login Link */}
                <div className="flex items-center gap-2 text-base leading-9">
                  <span className="text-[#666] font-medium">
                    Suddenly remembered your password?
                  </span>
                  <Link 
                    href="/login"
                    className="text-[#666] font-bold hover:text-[#999] transition-colors"
                  >
                    Log in.
                  </Link>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isLoading}
                >
                  {isLoading ? "Sending..." : "Send instructions"}
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="bg-foreground">
        <div className="w-full max-w-4xl mx-auto py-18">
          <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-[10px] shadow-[0px_4px_64px_0px_rgba(0,0,0,0.5)] p-12">
            <div className="flex items-center justify-center py-12">
              <div className="text-background text-lg">Loading...</div>
            </div>
          </div>
        </div>
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  )
}
