"use client"

import * as React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { Mail } from "lucide-react"
import { clientSdk } from "@/lib/sharetribe.client"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface AuthTabsProps {
  defaultTab?: "login" | "signup"
}

export function AuthTabs({ defaultTab = "login" }: AuthTabsProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = React.useState(false)
  const [showVerification, setShowVerification] = React.useState(false)
  const [verificationData, setVerificationData] = React.useState({
    email: "",
    firstName: "",
  })
  const [loginData, setLoginData] = React.useState({
    email: "",
    password: "",
  })
  const [signupData, setSignupData] = React.useState({
    userType: "",
    email: "",
    firstName: "",
    surname: "",
    displayName: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    terms: false,
  })

  const handleLoginChange = (field: string, value: string) => {
    setLoginData(prev => ({ ...prev, [field]: value }))
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Validate inputs
      if (!loginData.email || !loginData.password) {
        toast.error("Email and password are required")
        return
      }

      // Call ShareTribe SDK directly from client
      await clientSdk.login({
        username: loginData.email,
        password: loginData.password
      })
      const response = await clientSdk.currentUser.show();
      console.log(response);
      const userType = response?.data?.data?.attributes?.profile?.publicData?.userType;
      if (userType === "expert") {
        window.location.href = '/my-listings';
      } else {
        window.location.href = '/search?q=';
      }
      toast.success("Login successful!")
    } catch (error: any) {
      console.error("Login error:", error)
      
      // Handle specific errors
      const errorMessage = error.status === 401 
        ? "Invalid email or password"
        : error.message || "An unexpected error occurred. Please try again."
      
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignupChange = (field: string, value: string | boolean) => {
    setSignupData(prev => ({ ...prev, [field]: value }))
  }

  const handleResendVerification = async () => {
    setIsLoading(true)

    try {
      // Call ShareTribe SDK directly from client
      await clientSdk.currentUser.sendVerificationEmail()
      toast.success("Verification email sent successfully!")
    } catch (error: any) {
      console.error("Resend verification error:", error)
      
      // Handle specific errors
      if (error.status === 409) {
        toast.error("Your email has already been verified!")
      } else {
        toast.error(error.message || "Failed to send verification email. Please try again.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Client-side validation
      if (!signupData.userType || !signupData.email || !signupData.firstName || 
          !signupData.surname || !signupData.displayName || !signupData.phoneNumber) {
        toast.error("All fields are required")
        return
      }

      if (signupData.password !== signupData.confirmPassword) {
        toast.error("Passwords do not match")
        return
      }

      if (!signupData.terms) {
        toast.error("You must accept the Terms of Service and Privacy Policy")
        return
      }

      // Call ShareTribe SDK directly from client
      await clientSdk.currentUser.create({
        email: signupData.email,
        password: signupData.password,
        firstName: signupData.firstName,
        lastName: signupData.surname,
        displayName: signupData.displayName,
        publicData: {
          userType: signupData.userType,
        },
        protectedData: {
          phoneNumber: signupData.phoneNumber,
        },
        privateData: {
          termsAcceptedAt: new Date().toISOString(),
        }
      }, {
        expand: true
      })

      await clientSdk.login({
        username: signupData.email,
        password: signupData.password,
      });

      toast.success("Account created successfully! Please check your email to verify your account.")
      
      // Store verification data and show verification UI
      setVerificationData({
        email: signupData.email,
        firstName: signupData.firstName,
      })
      setShowVerification(true)
      
      // Reset form
      setSignupData({
        userType: "",
        email: "",
        firstName: "",
        surname: "",
        displayName: "",
        password: "",
        confirmPassword: "",
        phoneNumber: "",
        terms: false,
      })
    } catch (error: any) {
      console.error("Signup error:", error)
      const errorMessage = error.data?.errors[0]?.title || "An unexpected error occurred. Please try again."
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }
  return (
    <div className="bg-foreground">
        <div className="w-full max-w-4xl mx-auto py-18">
        <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-[10px] shadow-[0px_4px_64px_0px_rgba(0,0,0,0.5)] p-12">
            <Tabs defaultValue={defaultTab} className="w-full">
            {/* Custom Tab List */}
            <TabsList className="flex gap-12 mb-12 border-b-0 bg-transparent p-0 h-auto w-auto">
                <TabsTrigger 
                value="signup" 
                className={cn(
                    "relative bg-transparent border-0 shadow-none h-auto p-0 pb-1",
                    "text-background text-[2.5rem] font-medium leading-15",
                    "data-[state=active]:bg-transparent data-[state=active]:shadow-none",
                    "data-[state=inactive]:opacity-60",
                    "data-[state=active]:font-bold",
                    "data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0",
                    "data-[state=active]:after:h-1 data-[state=active]:after:bg-primary data-[state=active]:after:rounded-full"
                )}
                >
                Sign up
                </TabsTrigger>
                <TabsTrigger 
                value="login"
                className={cn(
                    "relative bg-transparent border-0 shadow-none h-auto p-0 pb-1",
                    "text-background text-[2.5rem] font-medium leading-15",
                    "data-[state=active]:bg-transparent data-[state=active]:shadow-none",
                    "data-[state=inactive]:opacity-60",
                    "data-[state=active]:font-bold",
                    "data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0",
                    "data-[state=active]:after:h-1 data-[state=active]:after:bg-primary data-[state=active]:after:rounded-full"
                )}
                >
                Log in
                </TabsTrigger>
            </TabsList>

            {/* Login Tab Content */}
            <TabsContent value="login" className="mt-0">
                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-6">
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
                    value={loginData.email}
                    onChange={(e) => handleLoginChange("email", e.target.value)}
                    required
                    />
                </div>

                {/* Password Field */}
                <div className="flex flex-col gap-3">
                    <Label htmlFor="password" variant="auth">
                    Password
                    </Label>
                    <Input
                    id="password"
                    type="password"
                    variant="transparent"
                    placeholder="Enter your password..."
                    value={loginData.password}
                    onChange={(e) => handleLoginChange("password", e.target.value)}
                    required
                    />
                </div>

                {/* Forgot Password Link */}
                <div className="flex items-center gap-2 text-base leading-9">
                    <span className="text-[#666] font-medium">
                    Forgot your password?
                    </span>
                    <Link 
                    href="/reset-password"
                    className="text-[#666] font-bold hover:text-[#999] transition-colors"
                    >
                    Reset password
                    </Link>
                </div>

                {/* Login Button */}
                <Button
                    type="submit"
                    variant="primary"
                    disabled={isLoading}
                >
                    {isLoading ? "Logging in..." : "Log in"}
                </Button>
                </form>
            </TabsContent>

            {/* Signup Tab Content */}
            <TabsContent value="signup" className="mt-0">
                {showVerification ? (
                <div className="flex flex-col items-center justify-center py-12 px-6 text-center">

                    {/* Email Icon */}
                    <div className="mb-8">
                    <Mail className="w-24 h-24 text-primary" strokeWidth={1.5} />
                    </div>

                    {/* Title */}
                    <h2 className="text-background text-3xl font-bold mb-6">
                    {verificationData.firstName}, check your email inbox to verify your email address
                    </h2>

                    {/* Message */}
                    <p className="text-background/80 text-lg leading-relaxed mb-2">
                    Thanks for signing up! There's one quick step left. Please verify your email address so we can contact you. Click the link we sent to{" "}
                    <span className="font-semibold text-background">
                        {verificationData.email}
                    </span>
                    .
                    </p>

                    {/* Resend Link */}
                    <div className="mt-12 text-background/70 text-base">
                    Didn't get the email?{" "}
                    <button
                        onClick={handleResendVerification}
                        disabled={isLoading}
                        className="text-background font-bold hover:underline disabled:opacity-50"
                    >
                        {isLoading ? "Sending..." : "Resend email."}
                    </button>
                    <span className="mr-1 block">Or</span>                 {/* Close/Later Button */}
                    <Link
                            href="/"
                            className="text-background font-bold hover:underline disabled:opacity-50"
                            >
                            Do it later
                    </Link>
                    </div>
                </div>
                ) : (
                <form onSubmit={handleSignupSubmit} className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                    <Label htmlFor="userType" variant="auth">User Type</Label>
                    <Select value={signupData.userType} onValueChange={(value) => handleSignupChange("userType", value)}>
                    <SelectTrigger 
                        id="userType"
                        variant="transparent"
                    >
                        <SelectValue placeholder="Select user type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="expert">Expert</SelectItem>
                        <SelectItem value="client">Client</SelectItem>
                    </SelectContent>
                    </Select>
                </div>

                {/* Email Field */}
                <div className="flex flex-col gap-3">
                    <Label htmlFor="signup-email" variant="auth">
                    Email
                    </Label>
                    <Input
                    id="signup-email"
                    type="email"
                    variant="transparent"
                    placeholder="jane.doe@example.com"
                    value={signupData.email}
                    onChange={(e) => handleSignupChange("email", e.target.value)}
                    required
                    />
                </div>

                {/* First Name and Surname - Side by Side */}
                <div className="grid grid-cols-2 gap-6">
                    <div className="flex flex-col gap-3">
                    <Label htmlFor="firstName" variant="auth">
                        First Name
                    </Label>
                    <Input
                        id="firstName"
                        type="text"
                        variant="transparent"
                        placeholder="Jane"
                        value={signupData.firstName}
                        onChange={(e) => handleSignupChange("firstName", e.target.value)}
                        required
                    />
                    </div>

                    <div className="flex flex-col gap-3">
                    <Label htmlFor="surname" variant="auth">
                        Surname
                    </Label>
                    <Input
                        id="surname"
                        type="text"
                        variant="transparent"
                        placeholder="Doe"
                        value={signupData.surname}
                        onChange={(e) => handleSignupChange("surname", e.target.value)}
                        required
                    />
                    </div>
                </div>

                {/* Display Name */}
                <div className="flex flex-col gap-3">
                    <Label htmlFor="displayName" variant="auth">
                    Display Name
                    </Label>
                    <Input
                    id="displayName"
                    type="text"
                    variant="transparent"
                    placeholder="janedoe"
                    value={signupData.displayName}
                    onChange={(e) => handleSignupChange("displayName", e.target.value)}
                    required
                    />
                </div>

                {/* Password and Confirm Password - Side by Side */}
                <div className="grid grid-cols-2 gap-6">
                    <div className="flex flex-col gap-3">
                    <Label htmlFor="signup-password" variant="auth">
                        Password
                    </Label>
                    <Input
                        id="signup-password"
                        type="password"
                        variant="transparent"
                        placeholder="Enter your password..."
                        value={signupData.password}
                        onChange={(e) => handleSignupChange("password", e.target.value)}
                        required
                        minLength={8}
                    />
                    </div>

                    <div className="flex flex-col gap-3">
                    <Label htmlFor="confirmPassword" variant="auth">
                        Confirm Password
                    </Label>
                    <Input
                        id="confirmPassword"
                        type="password"
                        variant="transparent"
                        placeholder="Confirm your password..."
                        value={signupData.confirmPassword}
                        onChange={(e) => handleSignupChange("confirmPassword", e.target.value)}
                        required
                        minLength={8}
                    />
                    </div>
                </div>

                {/* Phone Number */}
                <div className="flex flex-col gap-3">
                    <Label htmlFor="phoneNumber" variant="auth">
                    Phone Number
                    </Label>
                    <Input
                    id="phoneNumber"
                    type="tel"
                    variant="transparent"
                    placeholder="+1 (555) 000-0000"
                    value={signupData.phoneNumber}
                    onChange={(e) => handleSignupChange("phoneNumber", e.target.value)}
                    required
                    />
                </div>

                {/* Terms Checkbox */}
                <div className="flex items-start gap-3">
                    <Checkbox 
                    id="terms"
                    checked={signupData.terms}
                    onCheckedChange={(checked) => handleSignupChange("terms", checked as boolean)}
                    className="mt-1 size-5 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <Label 
                    htmlFor="terms" 
                    variant="large"
                    className="text-background font-normal cursor-pointer"
                    >
                    I accept the Terms of Service and the Privacy Policy
                    </Label>
                </div>

                {/* Signup Button */}
                <Button
                    type="submit"
                    variant="primary"
                    disabled={isLoading}
                >
                    {isLoading ? "Creating account..." : "Sign up"}
                </Button>
                </form>
                )}
            </TabsContent>
            </Tabs>
        </div>
        </div>
    </div>
  )
}
