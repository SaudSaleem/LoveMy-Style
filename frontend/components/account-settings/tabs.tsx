"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { useUser } from "@/components/auth/user-context"

export type AccountTab = "contact" | "password" | "payout" | "payment"

interface AccountSettingsTabsProps {
  activeTab: AccountTab
  onTabChange: (tab: AccountTab) => void
}

export function AccountSettingsTabs({
  activeTab,
  onTabChange,
}: AccountSettingsTabsProps) {
  const user = useUser()

  return (
    <div className="flex flex-col gap-12 p-16 bg-muted" style={{ height: 'calc(100vh - 200px)' }}>
      {/* Contact Details Tab */}
      <button
        onClick={() => onTabChange("contact")}
        className={cn(
          "flex items-center gap-5 text-[1.875rem] font-bold leading-normal text-left transition-opacity",
          activeTab === "contact" ? "text-black opacity-100" : "text-black opacity-50"
        )}
      >
        Contact Details
        {activeTab === "contact" && (
          <div className="w-3.5 h-3.5 rounded-full bg-primary shrink-0" />
        )}
      </button>

      {/* Password Tab */}
      <button
        onClick={() => onTabChange("password")}
        className={cn(
          "flex items-center gap-5 text-[1.875rem] font-bold leading-normal text-left transition-opacity",
          activeTab === "password" ? "text-black opacity-100" : "text-black opacity-50"
        )}
      >
        Password
        {activeTab === "password" && (
          <div className="w-3.5 h-3.5 rounded-full bg-primary shrink-0" />
        )}
      </button>

      {/* Payout Details Tab */}
      {user?.attributes?.profile?.publicData?.userType !== "client" && (
        <button
          onClick={() => onTabChange("payout")}
          className={cn(
            "flex items-center gap-5 text-[1.875rem] font-bold leading-normal text-left transition-opacity",
            activeTab === "payout" ? "text-black opacity-100" : "text-black opacity-50"
          )}
        >
          Payout Details
          {activeTab === "payout" && (
            <div className="w-3.5 h-3.5 rounded-full bg-primary shrink-0" />
          )}
        </button>
      )}

      {/* Payment Methods Tab */}
      <button
        onClick={() => onTabChange("payment")}
        className={cn(
          "flex items-center gap-5 text-[1.875rem] font-bold leading-normal text-left transition-opacity",
          activeTab === "payment" ? "text-black opacity-100" : "text-black opacity-50"
        )}
      >
        Payment Methods
        {activeTab === "payment" && (
          <div className="w-3.5 h-3.5 rounded-full bg-primary shrink-0" />
        )}
      </button>
    </div>
  )
}

