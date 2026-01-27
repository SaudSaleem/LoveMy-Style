"use client"

import * as React from "react"
import { DashboardTabs } from "@/components/DashboardTabs"
import { clientSdk } from "@/lib/sharetribe.client"
import { Listings } from "@/components/Listings"
import { toast } from "sonner"

export default function ListingsPage() {
  const [activeTab, setActiveTab] = React.useState<"listings" | "profile" | "account">("listings")
  const [userData, setUserData] = React.useState<{
    name: string
    role: string
    avatar?: string
  }>({
    name: "User",
    role: "Member",
  })
  const [isLoading, setIsLoading] = React.useState(true)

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
          name: `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || attributes.email || "User",
          role: (profile.publicData?.userType || profile.publicData?.category || "Member") as string,
          avatar
        })
      } catch (error) {
        console.error("Error fetching user data:", error)
        // Still allow the page to load with default values
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserData()
  }, [])

  const handleTabChange = (tab: "listings" | "profile" | "account") => {
    setActiveTab(tab)
    // You can add navigation logic here if needed
    // For example: router.push(`/dashboard/${tab}`)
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
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      {/* Content Area */}
      <div className="flex-1">
        {activeTab === "listings" && (
          <Listings />
        )}

        {activeTab === "profile" && (
          <div className="flex flex-col gap-6">
            <h1 className="text-4xl font-bold">Profile Settings</h1>
            <p className="text-lg text-muted-foreground">
              Update your profile information.
            </p>
            {/* Add profile settings content here */}
          </div>
        )}

        {activeTab === "account" && (
          <div className="flex flex-col gap-6">
            <h1 className="text-4xl font-bold">Account Settings</h1>
            <p className="text-lg text-muted-foreground">
              Manage your account settings.
            </p>
            {/* Add account settings content here */}
          </div>
        )}
      </div>
    </div>
  )
}

