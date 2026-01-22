"use client"

import * as React from "react"
import { DashboardTabs } from "@/components/DashboardTabs"
import { clientSdk } from "@/lib/sharetribe.client"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export default function ProfileSettingsPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = React.useState<"listings" | "profile" | "account">("profile")
  const [userData, setUserData] = React.useState<{
    name: string
    role: string
    avatar?: string
  }>({
    name: "User",
    role: "Member",
  })
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [loggedUserId, setLoggedUserId] = React.useState<string | null>(null)
  const [profileData, setProfileData] = React.useState({
    firstName: "",
    lastName: "",
    displayName: "",
    bio: "",
  })
  const [profileImageUrl, setProfileImageUrl] = React.useState<string | undefined>()
  const [profileImageFile, setProfileImageFile] = React.useState<File | null>(null)
  const [profileImagePreview, setProfileImagePreview] = React.useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = React.useState<string>("")
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  // Fetch current user data
  React.useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await clientSdk.currentUser.show({
          include: ["profileImage"],
        })
        console.log('response', response)
        const user = response.data.data
        const attributes = user.attributes
        const profile = attributes.profile

        const fullName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim()
        
        // Get profile image URL from included array (as per image-api-docs.text line 44)
        let avatar: string | undefined = undefined
        if (user.relationships?.profileImage?.data?.id) {
          const profileImageId = user.relationships.profileImage.data.id.uuid
          // Find the image in the included array
          const imageData = response.data.included?.find(
            (item: any) => item.type === 'image' && item.id?.uuid === profileImageId
          )
          // Extract the URL from variants.default (as per image-api-docs.text line 14-18)
          const variants = imageData?.attributes?.variants as any
          if (variants?.default?.url) {
            avatar = variants.default.url
          }
        }
        console.log('avatar', avatar, user.relationships?.profileImage?.data?.id)
        
        const currentUserId = user.id?.uuid ?? user.id
        setLoggedUserId(currentUserId ? String(currentUserId) : null)
        setUserData({
          name: fullName || attributes.email || "User",
          role: (profile.publicData?.userType || profile.publicData?.category || "Member") as string,
          avatar,
        })

        setProfileData({
          firstName: profile.firstName || "",
          lastName: profile.lastName || "",
          displayName: profile.displayName || "",
          bio: profile.bio || "",
        })

        setProfileImageUrl(avatar)

        // Calculate last updated (mock for now, you can use a real timestamp from metadata)
        const updatedAt = attributes.createdAt || new Date()
        const daysAgo = Math.floor((Date.now() - new Date(updatedAt).getTime()) / (1000 * 60 * 60 * 24))
        setLastUpdated(daysAgo === 0 ? "today" : daysAgo === 1 ? "1 day ago" : `${daysAgo} days ago`)

      } catch (error) {
        console.error("Error fetching user data:", error)
        toast.error("Failed to load profile data")
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserData()
  }, [])

  const handleTabChange = (tab: "listings" | "profile" | "account") => {
    setActiveTab(tab)
    if (tab === "listings") {
      router.push("/my-listings")
    } else if (tab === "account") {
      router.push("/account-settings")
    }
  }

  const handleProfileDataChange = (field: string, value: string) => {
    setProfileData(prev => ({ ...prev, [field]: value }))
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file size (max 20MB as per image-api-docs.text line 175)
    if (file.size > 20 * 1024 * 1024) {
      toast.error("File size must be less than 20 MB")
      return
    }

    // Validate file type (JPG, PNG, or non-animated GIF as per image-api-docs.text line 36)
    if (!["image/jpeg", "image/jpg", "image/png", "image/gif"].includes(file.type)) {
      toast.error("Only JPG, PNG, or GIF files are allowed")
      return
    }

    setProfileImageFile(file)
    
    // Create preview URL
    const reader = new FileReader()
    reader.onloadend = () => {
      setProfileImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      // Validate required fields (as per user-api-docs.text line 515-516)
      if (!profileData.firstName.trim()) {
        toast.error("First name is required")
        setIsSaving(false)
        return
      }
      if (!profileData.lastName.trim()) {
        toast.error("Last name is required")
        setIsSaving(false)
        return
      }

      // Validate bio length (max 5000 characters as per user-api-docs.text line 518)
      if (profileData.bio && profileData.bio.length > 5000) {
        toast.error("Bio must be less than 5000 characters")
        setIsSaving(false)
        return
      }

      // Prepare update data
      const updateData: any = {
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        displayName: profileData.displayName || undefined,
        bio: profileData.bio || undefined,
      }

      // Upload profile image first if changed (as per image-api-docs.text)
      if (profileImageFile) {
        try {
          // Upload image with expand: true to get full response (as per image-api-docs.text line 147-153)
          const imageResponse = await clientSdk.images.upload({
            image: profileImageFile,
          }, {
            expand: true
          })
          
          // The response contains data.id as UUID object (as per image-api-docs.text line 159)
          if (imageResponse.data?.data?.id) {
            // Set profileImageId for profile update (as per user-api-docs.text line 433, 522)
            updateData.profileImageId = imageResponse.data.data.id
          }
        } catch (imageError: any) {
          console.error("Image upload error:", imageError)
          // Handle specific errors (as per image-api-docs.text line 184-186)
          if (imageError.status === 400) {
            toast.error("Invalid image format. Please use JPG, PNG, or GIF")
          } else if (imageError.status === 413) {
            toast.error("Image file is too large. Maximum size is 20MB")
          } else {
            toast.error("Failed to upload profile image. Please try again.")
          }
          setIsSaving(false)
          return
        }
      }

      console.log('updateData', updateData)
      // Update profile with all data including image (as per user-api-docs.text line 430-448)
      const profileUpdateResponse = await clientSdk.currentUser.updateProfile(updateData, {
        expand: true
      } as any)

      toast.success("Profile updated successfully!")
      
      // Refresh user data to get updated information
      const response = await clientSdk.currentUser.show({
        include: ["profileImage"],
      })
      const user = response.data.data
      const profile = user.attributes.profile
      const fullName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim()
      
      // Get profile image URL from included array (as per image-api-docs.text line 44)
      let avatar: string | undefined = undefined
      if (user.relationships?.profileImage?.data?.id) {
        const profileImageId = user.relationships.profileImage.data.id.uuid
        // Find the image in the included array
        const imageData = response.data.included?.find(
          (item: any) => item.type === 'image' && item.id?.uuid === profileImageId
        )
        // Extract the URL from variants.default (as per image-api-docs.text line 14-18)
        const variants = imageData?.attributes?.variants as any
        if (variants?.default?.url) {
          avatar = variants.default.url
        }
      }

      setUserData({
        name: fullName || user.attributes.email || "User",
        role: (profile.publicData?.userType || profile.publicData?.category || "Member") as string,
        avatar,
      })
      const currentUserId = user.id?.uuid ?? user.id
      setLoggedUserId(currentUserId ? String(currentUserId) : null)
      
      setProfileImagePreview(null)
      setProfileImageFile(null)
      setLastUpdated("just now")

    } catch (error: any) {
      console.error("Error updating profile:", error)
      // Handle specific errors (as per user-api-docs.text line 524-526)
      if (error.status === 409) {
        toast.error("Image is invalid or already in use. Please upload a new image.")
      } else {
        toast.error(error.message || "Failed to update profile")
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleViewListing = () => {
    if (loggedUserId) {
      router.push(`/u/${loggedUserId}`)
      return
    }
    toast.error("Unable to open your public profile yet.")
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

      {/* Profile Settings Content */}
      <div className="flex flex-col px-40 gap-8 w-full">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-[2.5rem] font-bold leading-normal">Profile Settings</h1>
            <p className="text-[1rem] text-[#6B7280] leading-normal">
              Last updated {lastUpdated}
            </p>
          </div>
          <button
            onClick={handleViewListing}
            className="px-8 py-3 border border-black rounded-lg text-[1.125rem] font-semibold leading-normal hover:bg-black hover:text-white transition-colors"
          >
            View Profile
          </button>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSaveChanges} className="flex flex-col gap-12 justify-between mt-20">
          {/* Profile Picture Section */}
          <div className="flex flex-col gap-6">
            <h2 className="text-[1.5rem] font-bold leading-normal">Profile Picture</h2>
            <div className="flex flex-col gap-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-80 h-80 rounded-full bg-[#E5E7EB] flex flex-col items-center justify-center cursor-pointer hover:bg-[#D1D5DB] transition-colors"
                style={{
                  backgroundImage: profileImagePreview || profileImageUrl 
                    ? `url(${profileImagePreview || profileImageUrl})` 
                    : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                  {!profileImagePreview && !profileImageUrl && (
                    <>
                      <span className="text-[1.125rem] font-semibold leading-normal">+ Add a photo</span>
                      <span className="text-[0.875rem] text-[#6B7280] leading-normal">JPG, PNG or GIF. Max 20 MB</span>
                    </>
                  )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif"
                onChange={handleImageSelect}
                className="hidden"
              />
              <p className="text-[0.875rem] text-[#6B7280] leading-normal">
                Tip: Use a photo where your face is recognisable.
              </p>
            </div>
          </div>

          {/* Your Name Section */}
          <div className="flex flex-col gap-6">
            <h2 className="text-[2rem] font-bold leading-normal text-[#374151]">Your name</h2>
            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col gap-3">
                <label className="text-[1.125rem] font-medium leading-normal text-[#374151]">
                  First name
                </label>
                <input
                  type="text"
                  value={profileData.firstName}
                  onChange={(e) => handleProfileDataChange("firstName", e.target.value)}
                  className="px-6 py-4 border border-[#D1D5DB] rounded-lg text-[1.125rem] leading-normal focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="First name"
                  required
                />
              </div>
              <div className="flex flex-col gap-3">
                <label className="text-[1.125rem] font-medium leading-normal text-[#374151]">
                  Last name
                </label>
                <input
                  type="text"
                  value={profileData.lastName}
                  onChange={(e) => handleProfileDataChange("lastName", e.target.value)}
                  className="px-6 py-4 border border-[#D1D5DB] rounded-lg text-[1.125rem] leading-normal focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="Last name"
                  required
                />
              </div>
            </div>
          </div>

          {/* Your Display Name Section */}
          <div className="flex flex-col gap-6">
            <h2 className="text-[2rem] font-bold leading-normal text-[#374151]">Your display name</h2>
            <div className="flex flex-col gap-3">
              <label className="text-[1.125rem] font-medium leading-normal text-[#374151]">
                Display name
              </label>
              <input
                type="text"
                value={profileData.displayName}
                onChange={(e) => handleProfileDataChange("displayName", e.target.value)}
                className="px-6 py-4 border border-[#D1D5DB] rounded-lg text-[1.125rem] leading-normal focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="Display name"
              />
              <p className="text-[1rem] text-[#6B7280] leading-normal">
                The display name defaults to first name plus initial of last name.
              </p>
            </div>
          </div>

          {/* Your Profile Bio Section */}
          <div className="flex flex-col gap-6">
            <h2 className="text-[2rem] font-bold leading-normal text-[#374151]">Your profile bio</h2>
            <div className="flex flex-col gap-3">
              <label className="text-[1.125rem] font-medium leading-normal text-[#374151]">
                Bio
              </label>
              <textarea
                value={profileData.bio}
                onChange={(e) => handleProfileDataChange("bio", e.target.value)}
                className="px-6 py-4 border border-[#D1D5DB] rounded-lg text-[1.125rem] leading-normal focus:outline-none focus:ring-2 focus:ring-black min-h-48 resize-y"
                placeholder="Tell us a little bit about yourself..."
              />
              <p className="text-[1rem] text-[#6B7280] leading-normal">
                LoveMy Style is built on relationships. Help other people get to know you.
              </p>
            </div>
          </div>

          {/* Save Button */}
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving}
            className="w-50"
          >
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </form>
      </div>
    </div>
  )
}

