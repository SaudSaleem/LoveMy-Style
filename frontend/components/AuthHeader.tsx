"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Mail, LogOut, User, Settings, Package, ChevronDown } from "lucide-react";
import { clientSdk } from "@/lib/sharetribe.client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUser } from "@/components/auth/user-context";

interface UserData {
  firstName: string;
  lastName: string;
  displayName: string;
  abbreviatedName: string;
  email: string;
  profileImageUrl?: string;
  userType?: string;
  emailVerified?: boolean;
  stripeConnected: boolean;
}

const navLinks = [
  { href: "/search?q=", label: "Hire Expertise", clientOnly: true },
  { href: "/coming-soon", label: "Self or Managed Service" },
  { href: "/coming-soon", label: "Clients" },
  { href: "/coming-soon", label: "About" },
];

export function AuthHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useUser();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const visibleNavLinks = navLinks.filter(
    (link) => !link.clientOnly || userData?.userType === "client"
  );

  // Fetch current user data
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await clientSdk.currentUser.show({
          include: ["profileImage"],
        });

        const user = response.data.data;
        const attributes = user.attributes;
        const profile = attributes.profile;

        // Get profile image URL from included array
        let profileImageUrl: string | undefined = undefined;
        if (user.relationships?.profileImage?.data?.id) {
          const profileImageId = user.relationships.profileImage.data.id.uuid;
          const imageData = response.data.included?.find(
            (item: any) => item.type === "image" && item.id?.uuid === profileImageId
          );
          const variants = imageData?.attributes?.variants as any;
          if (variants?.default?.url) {
            profileImageUrl = variants.default.url;
          }
        }
        console.log("user", user);
        setUserData({
          firstName: profile.firstName || "",
          lastName: profile.lastName || "",
          displayName: profile.displayName || `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || "User",
          abbreviatedName: profile.abbreviatedName || "",
          email: attributes.email || "",
          stripeConnected: attributes.stripeConnected || false,
          profileImageUrl,
          emailVerified: user.attributes.emailVerified || false,
          userType: (profile.publicData?.userType || profile.publicData?.category || "").toString(),
        });
      } catch (error) {
        console.error("Error fetching user data:", error);
        // If user is not authenticated, they shouldn't see this header
        // The layout component handles the authentication check
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscapeKey);
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await clientSdk.logout();
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  if (isLoading) {
    return (
      <header className="w-full bg-foreground text-white border-b border-gray-800">
        <div className="flex items-center justify-between px-6 py-10 sm:px-12">
          <div className="shrink-0">
            {userData?.userType === "expert" ? (
              <Image
                src="/images/logos/LoveMyFashion-white.png"
                alt="LoveMy Fashion Logo"
                width={215}
                height={114}
                className="w-auto h-[48px] md:h-[60px]"
              />
            ) : (
              <Link href="/">
                <Image
                  src="/images/logos/LoveMyFashion-white.png"
                  alt="LoveMy Fashion Logo"
                  width={215}
                  height={114}
                  className="w-auto h-[48px] md:h-[60px]"
                />
              </Link>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-gray-700 rounded-full animate-pulse" />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="w-full bg-foreground text-white border-b border-gray-800 sticky top-0 z-50">
      <div className="flex items-center justify-between gap-4 px-6 py-10 sm:px-12">
        {/* LOGO - Left */}
        <div className="shrink-0">
          {userData?.userType === "expert" ? (
            <Image
              src="/images/logos/LoveMyFashion-white.png"
              alt="LoveMy Fashion Logo"
              width={215}
              height={114}
              className="w-auto h-[48px] md:h-[60px]"
            />
          ) : (
            <Link href="/">
              <Image
                src="/images/logos/LoveMyFashion-white.png"
                alt="LoveMy Fashion Logo"
                width={215}
                height={114}
                className="w-auto h-[48px] md:h-[60px]"
              />
            </Link>
          )}
        </div>

        {/* NAVIGATION LINKS - Before Search */}
        <nav className="hidden xl:flex items-center gap-6 font-bold text-base shrink-0">
          {visibleNavLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="hover:opacity-75 transition whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* SEARCH BAR - Center */}
        {userData?.userType === "client" && userData?.emailVerified && (
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-2xl mx-6"
          >
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search listings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-background/10 border border-gray-700 rounded-full text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
              />
            </div>
          </form>
        )}

        {/* RIGHT SIDE - Actions & Profile */}
        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          {/* Post a Listing Button - Desktop */}
          {user?.attributes?.profile?.publicData?.userType !== "client" && (
            <>
              <Button
                variant="secondary"
                size="default"
                className="hidden lg:flex"
                asChild
              >
                {userData?.stripeConnected ? (
                  <Link href="/post-listing">Post a new listing</Link>
                ) : (
                  <Link href="/stripe-connect">Connect your Stripe account to post a listing</Link>
                )}
              </Button>

              {/* Post a Listing Button - Tablet/Mobile (Icon + Text on larger screens) */}
              <Button
                variant="secondary"
                size="default"
                className="lg:hidden px-4"
                asChild
              >
                <Link href="/post-listing" className="flex items-center gap-2">
                  <span className="hidden sm:inline">Post listing</span>
                  <span className="sm:hidden">Post</span>
                </Link>
              </Button>
            </>
          )}

          {/* Inbox */}
          <Link
            href={userData?.userType === "expert" ? "/inbox/sales" : "/inbox/orders"}
            className="relative p-2 hover:bg-background/10 rounded-full transition"
            aria-label="Inbox"
          >
            <Mail className="w-12 h-12" />
            {/* Notification badge - you can add logic to show unread count */}
            {/* <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" /> */}
          </Link>

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 p-1 hover:bg-background/10 rounded-full transition"
              aria-label="Profile menu"
              aria-expanded={isDropdownOpen}
            >
              {userData?.profileImageUrl ? (
                <Image
                  src={userData.profileImageUrl}
                  alt={userData.displayName}
                  width={56}
                  height={56}
                  className="w-14 h-14 rounded-full object-cover border-2 border-gray-700"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center font-semibold text-sm border-2 border-gray-700">
                  {userData?.abbreviatedName || "U"}
                </div>
              )}
              <ChevronDown
                className={cn(
                  "hidden sm:block w-8 h-8 transition-transform",
                  isDropdownOpen && "rotate-180"
                )}
              />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-foreground border border-gray-700 rounded-lg shadow-xl overflow-hidden z-50">
                {/* User Info Section */}
                <div className="p-4 border-b border-gray-700">
                  <div className="flex items-center gap-3">
                    {userData?.profileImageUrl ? (
                      <Image
                        src={userData.profileImageUrl}
                        alt={userData.displayName}
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center font-semibold">
                        {userData?.abbreviatedName || "U"}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">
                        {userData?.displayName}
                      </p>
                      <p className="text-sm text-gray-400 truncate">
                        {userData?.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  {user?.attributes?.profile?.publicData?.userType !== "client" && (
                    <Link
                      href="/my-listings"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-background/50 transition text-white"
                    >
                      <Package className="w-5 h-5" />
                      <span>Your listings</span>
                    </Link>
                  )}

                  <Link
                    href="/profile-settings"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-background/50 transition text-white"
                  >
                    <User className="w-5 h-5" />
                    <span>Profile settings</span>
                  </Link>

                  <Link
                    href="/account-settings"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-background/50 transition text-white"
                  >
                    <Settings className="w-5 h-5" />
                    <span>Account settings</span>
                  </Link>
                </div>

                {/* Logout Section */}
                <div className="border-t border-gray-700">
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      handleLogout();
                    }}
                    className="flex items-center gap-3 px-4 py-3 w-full hover:bg-background/50 transition text-red-400"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Log out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <form onSubmit={handleSearch} className="md:hidden px-6 pb-4">
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search listings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-2.5 bg-background/10 border border-gray-700 rounded-full text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
          />
        </div>
      </form>
    </header>
  );
}

