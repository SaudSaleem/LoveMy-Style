"use client"

import * as React from "react"
import { DashboardTabs } from "@/components/DashboardTabs"
import {
  AccountSettingsTabs,
  type AccountTab,
  ContactDetails,
  Password,
  PayoutDetails,
  PaymentMethods,
} from "@/components/account-settings"
import { clientSdk } from "@/lib/sharetribe.client"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export default function AccountSettingsPage() {
  const router = useRouter()
  const [dashboardTab, setDashboardTab] = React.useState<"listings" | "profile" | "account">("account")
  const [accountTab, setAccountTab] = React.useState<AccountTab>("contact")
  const [userData, setUserData] = React.useState<{
    name: string
    role: string
    avatar?: string
  }>({
    name: "User",
    role: "Member",
  })
  const [isLoading, setIsLoading] = React.useState(true)

  // Contact Details data
  const [contactData, setContactData] = React.useState({
    email: "",
    phoneNumber: "",
  })

  // Fetch current user data
  React.useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await clientSdk.currentUser.show({
          include: ["profileImage"],
        })
        
        const user = response.data.data
        const attributes = user.attributes
        const profile = attributes.profile

        const fullName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim()
        
        // Get profile image URL from included array
        let avatar: string | undefined = undefined
        if (user.relationships?.profileImage?.data?.id) {
          const profileImageId = user.relationships.profileImage.data.id.uuid
          const imageData = response.data.included?.find(
            (item: any) => item.type === 'image' && item.id?.uuid === profileImageId
          )
          const variants = imageData?.attributes?.variants as any
          if (variants?.default?.url) {
            avatar = variants.default.url
          }
        }
        
        setUserData({
          name: fullName || attributes.email || "User",
          role: (profile.publicData?.userType || profile.publicData?.category || "Member") as string,
          avatar,
        })

        setContactData({
          email: attributes.email || "",
          phoneNumber: (profile.protectedData?.phoneNumber as string) || "",
        })

      } catch (error) {
        console.error("Error fetching user data:", error)
        toast.error("Failed to load account data")
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserData()
  }, [])

  const handleDashboardTabChange = (tab: "listings" | "profile" | "account") => {
    setDashboardTab(tab)
    if (tab === "listings") {
      router.push("/my-listings")
    } else if (tab === "profile") {
      router.push("/profile-settings")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 p-10 w-full">
      {/* Dashboard Navigation */}
      <DashboardTabs
        userName={userData.name}
        userRole={userData.role}
        userAvatar={userData.avatar}
        activeTab={dashboardTab}
        onTabChange={handleDashboardTabChange}
      />

      {/* Account Settings Content */}
      <div className="flex gap-16 px-40 w-full">
        {/* Left Sidebar - Tabs */}
        <div className="min-w-110 shrink-0">
          <AccountSettingsTabs
            activeTab={accountTab}
            onTabChange={setAccountTab}
          />
        </div>

        {/* Right Content Area */}
        <div className="flex-1 max-w-4xl">
          {accountTab === "contact" && (
            <ContactDetails
              initialEmail={contactData.email}
              initialPhoneNumber={contactData.phoneNumber}
            />
          )}

          {accountTab === "password" && <Password />}

          {accountTab === "payout" && <PayoutDetails />}

          {accountTab === "payment" && <PaymentMethods />}
        </div>
      </div>
    </div>
  )
}

