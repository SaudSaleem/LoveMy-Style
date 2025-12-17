"use client"

import * as React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

interface AuthTabsProps {
  defaultTab?: "login" | "signup"
}

export function AuthTabs({ defaultTab = "login" }: AuthTabsProps) {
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
                <form className="flex flex-col gap-12">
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
                    />
                </div>

                {/* Forgot Password Link */}
                <div className="flex items-center gap-2 text-base leading-9">
                    <span className="text-[#666] font-medium">
                    Forgot your password?
                    </span>
                    <button 
                    type="button"
                    className="text-[#666] font-bold hover:text-[#999] transition-colors"
                    >
                    Reset password
                    </button>
                </div>

                {/* Login Button */}
                <Button
                    type="submit"
                    variant="primary"
                >
                    Log in
                </Button>
                </form>
            </TabsContent>

            {/* Signup Tab Content */}
            <TabsContent value="signup" className="mt-0">
                <form className="flex flex-col gap-12">
                {/* User Type Select */}
                <div className="flex flex-col gap-3">
                    <Label htmlFor="userType" variant="auth">
                    User Type
                    </Label>
                    <Select>
                    <SelectTrigger 
                        id="userType"
                        className="bg-background/20 border border-foreground/10 h-[3.8rem] px-6 py-4 rounded-[10px] text-background text-lg font-medium focus-visible:ring-2 focus-visible:ring-background/40 w-full data-placeholder:text-background/50"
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
                    />
                </div>

                {/* Terms Checkbox */}
                <div className="flex items-start gap-3">
                    <Checkbox 
                    id="terms"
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
                >
                    Sign up
                </Button>
                </form>
            </TabsContent>
            </Tabs>
        </div>
        </div>
    </div>
  )
}
