"use client"

import * as React from "react"
import { Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2, CheckCircle2, XCircle } from "lucide-react"
import { clientSdk } from "@/lib/sharetribe.client"

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = React.useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = React.useState("")

  React.useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get("t")

      if (!token) {
        setStatus("error")
        setMessage("No verification token found in the URL")
        toast.error("Invalid verification link")
        return
      }

      try {
        // Call ShareTribe SDK directly from client
        await clientSdk.currentUser.verifyEmail({
          verificationToken: token
        }, {
          expand: true
        })

        setStatus("success")
        setMessage("Email verified successfully!")
        toast.success("Email verified successfully!")
        
        // Redirect to home page after 2 seconds
        setTimeout(() => {
          router.push("/")
        }, 2000)
      } catch (error: any) {
        console.error("Verification error:", error)
        setStatus("error")
        
        // Handle specific errors
        let errorMessage = "Failed to verify email"
        if (error.status === 403) {
          errorMessage = "The verification link is invalid or has expired. Please request a new verification email."
        } else if (error.message) {
          errorMessage = error.message
        }
        
        setMessage(errorMessage)
        toast.error(errorMessage)
      }
    }

    verifyEmail()
  }, [searchParams, router])

  return (
    <div className="min-h-screen bg-foreground flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-[10px] shadow-[0px_4px_64px_0px_rgba(0,0,0,0.5)] p-12">
          <div className="flex flex-col items-center justify-center text-center">
            {/* Icon based on status */}
            {status === "loading" && (
              <Loader2 className="w-16 h-16 text-background animate-spin mb-6" />
            )}
            {status === "success" && (
              <CheckCircle2 className="w-16 h-16 text-green-500 mb-6" />
            )}
            {status === "error" && (
              <XCircle className="w-16 h-16 text-red-500 mb-6" />
            )}

            {/* Title */}
            <h1 className="text-background text-2xl font-bold mb-4">
              {status === "loading" && "Verifying your email..."}
              {status === "success" && "Email Verified!"}
              {status === "error" && "Verification Failed"}
            </h1>

            {/* Message */}
            <p className="text-background/80 text-base leading-relaxed">
              {status === "loading" && "Please wait while we verify your email address."}
              {status === "success" && (
                <>
                  {message}
                  <br />
                  <span className="text-sm mt-2 block">Redirecting to home page...</span>
                </>
              )}
              {status === "error" && message}
            </p>

            {/* Additional actions for error state */}
            {status === "error" && (
              <div className="mt-8 space-y-3 w-full">
                <button
                  onClick={() => router.push("/signup")}
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 px-6 rounded-[10px] transition-colors"
                >
                  Go to Signup
                </button>
                <button
                  onClick={() => router.push("/")}
                  className="w-full bg-background/20 hover:bg-background/30 text-background font-medium py-3 px-6 rounded-[10px] transition-colors"
                >
                  Go to Home
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-foreground flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-[10px] shadow-[0px_4px_64px_0px_rgba(0,0,0,0.5)] p-12">
            <div className="flex flex-col items-center justify-center text-center">
              <Loader2 className="w-16 h-16 text-background animate-spin mb-6" />
              <h1 className="text-background text-2xl font-bold mb-4">Loading...</h1>
              <p className="text-background/80 text-base leading-relaxed">Please wait...</p>
            </div>
          </div>
        </div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  )
}
