"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface DashboardTabsProps {
  userName?: string
  userRole?: string
  userAvatar?: string
  activeTab?: "listings" | "profile" | "account"
  onTabChange?: (tab: "listings" | "profile" | "account") => void
}

export function DashboardTabs({
  userName = "",
  userRole = "",
  userAvatar,
  activeTab = "listings",
  onTabChange,
}: DashboardTabsProps) {
  const isClient = userRole?.toLowerCase() === "client"

  const handleTabClick = (tab: "listings" | "profile" | "account") => {
    onTabChange?.(tab)
  }

  return (
    <nav className="relative flex items-center justify-between bg-black rounded-[0.625rem] px-10 py-8 w-full h-31.5">
      {/* Left side - User info */}
      <div className="flex items-center gap-6">
        {/* Avatar */}
        <div className="relative w-[3.778rem] h-[3.938rem] shrink-0">
          {userAvatar ? (
            <img 
              src={userAvatar} 
              alt={userName}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <div className="w-full h-full rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-white text-xl font-bold">
                {userName?.charAt(0) || "U"}
              </span>
            </div>
          )}
        </div>

        {/* User details */}
        <div className="flex flex-col gap-0.5">
          <h2 className="text-white text-[1.625rem] font-bold leading-normal">
            {userName}
          </h2>
          <p className="text-white text-[1.125rem] font-medium leading-normal capitalize">
            {userRole}
          </p>
        </div>
      </div>

      {/* Right side - Navigation tabs */}
      <div className="flex items-center gap-15">
        {!isClient && (
          <Link
            href="/my-listings"
            className={cn(
              "text-[1.625rem] text-background font-bold leading-normal transition-colors",
              activeTab === "listings"
                ? "text-primary"
                : "text-white hover:text-primary/80"
            )}
          >
            Your Listings
          </Link>
        )}
        <Link href="/profile-settings" className={cn("text-[1.625rem] text-background font-bold leading-normal transition-colors", activeTab === "profile" ? "text-primary" : "text-white hover:text-primary/80")}>
          Profile Settings
        </Link>
        
        <Link href="/account-settings" className={cn("text-[1.625rem] text-background font-bold leading-normal transition-colors", activeTab === "account" ? "text-primary" : "text-white hover:text-primary/80")}>
          Account Settings
        </Link>
      </div>
    </nav>
  )
}

