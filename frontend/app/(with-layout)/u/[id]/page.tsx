"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { clientSdk } from "@/lib/sharetribe.client";
import { formatPrice } from "@/constants";
import { ReviewCard, ReviewCardData } from "@/components/reviews/review-card";

type UserProfile = {
  id: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  abbreviatedName?: string;
  bio?: string;
  publicData?: Record<string, any>;
  avatarUrl?: string;
};

type ListingCard = {
  id: string;
  title: string;
  description: string;
  price?: { amount: number; currency: string };
  imageUrl?: string;
};

type ReviewItem = ReviewCardData;

export default function UserProfilePage() {
  const params = useParams();
  const userId = params.id as string;

  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);

  const [listings, setListings] = React.useState<ListingCard[]>([]);
  const [reviews, setReviews] = React.useState<ReviewItem[]>([]);
  const [isListingsLoading, setIsListingsLoading] = React.useState(false);
  const [isReviewsLoading, setIsReviewsLoading] = React.useState(false);

  React.useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await clientSdk.currentUser.show();
        const id = response.data.data.id?.uuid || String(response.data.data.id);
        setCurrentUserId(id);
      } catch (error) {
        setCurrentUserId(null);
      }
    };

    fetchCurrentUser();
  }, []);

  React.useEffect(() => {
    const fetchUser = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const response = await clientSdk.users.show({
          id: userId as any,
          include: ["profileImage"],
        });
        const user = response.data.data;
        const included = response.data.included || [];
        const profileData = user.attributes?.profile || {};
        const profileImageId = user.relationships?.profileImage?.data?.id?.uuid;
        const profileImage = included.find(
          (item: any) => item.type === "image" && item.id?.uuid === profileImageId
        );
        const profileVariants = profileImage?.attributes?.variants as any;

        setProfile({
          id: user.id?.uuid || String(user.id),
          displayName:
            profileData.displayName ||
            `${profileData.firstName || ""} ${profileData.lastName || ""}`.trim() ||
            "User",
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          abbreviatedName: profileData.abbreviatedName,
          bio: profileData.bio || "",
          publicData: profileData.publicData || {},
          avatarUrl: profileVariants?.default?.url,
        });
      } catch (error) {
        console.error("Error fetching user profile:", error);
        setErrorMessage("Failed to load user profile.");
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      fetchUser();
    }
  }, [userId]);

  React.useEffect(() => {
    const fetchListings = async () => {
      if (!profile?.publicData?.userType || profile.publicData.userType !== "expert") {
        return;
      }
      setIsListingsLoading(true);
      try {
        const response = await clientSdk.listings.query({
          author_id: userId,
          include: ["images"],
        });
        const data = response.data.data || [];
        const included = response.data.included || [];

        const formattedListings = data.map((listing: any) => {
          const attributes = listing.attributes || {};
          const imageRelationship = listing.relationships?.images?.data?.[0];
          const imageData = imageRelationship
            ? included.find(
                (item: any) =>
                  item.type === "image" &&
                  item.id?.uuid === imageRelationship?.id?.uuid
              )
            : null;
          const imageVariants = imageData?.attributes?.variants as any;

          return {
            id: listing.id.uuid || listing.id,
            title: attributes.title || "Untitled listing",
            description: attributes.description || "",
            price: attributes.price,
            imageUrl: imageVariants?.default?.url,
          };
        });

        setListings(formattedListings);
      } catch (error) {
        console.error("Error fetching listings:", error);
      } finally {
        setIsListingsLoading(false);
      }
    };

    if (profile?.publicData?.userType) {
      fetchListings();
    }
  }, [profile?.publicData?.userType, userId]);

  React.useEffect(() => {
    const fetchReviews = async () => {
    //   if (profile?.publicData?.userType === "expert") {
    //     return;
    //   }
      setIsReviewsLoading(true);
      try {
        const response = await clientSdk.reviews.query({
          subjectId: userId as any,
          include: ["author"],
        });
        console.log('reviews response', response);
        const data = response.data.data || [];
        const included = response.data.included || [];

        const formattedReviews = data.map((review: any) => {
          const attributes = review.attributes || {};
          const authorId = review.relationships?.author?.data?.id?.uuid;
          const author = included.find(
            (item: any) => item.type === "user" && item.id?.uuid === authorId
          );
          const authorProfile = (author?.attributes?.profile || {}) as any;

          return {
            id: review.id.uuid || review.id,
            rating: attributes.rating,
            content: attributes.content,
            authorName:
              authorProfile.displayName ||
              `${authorProfile.firstName || ""} ${authorProfile.lastName || ""}`.trim() ||
              "User",
            createdAt: attributes.createdAt,
          };
        });

        setReviews(formattedReviews);
      } catch (error) {
        console.error("Error fetching reviews:", error);
      } finally {
        setIsReviewsLoading(false);
      }
    };

    if (profile?.publicData?.userType !== undefined) {
      fetchReviews();
    }
  }, [profile?.publicData?.userType, userId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <p className="text-sm text-gray-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <p className="text-sm text-red-600">
            {errorMessage || "Profile not found."}
          </p>
        </div>
      </div>
    );
  }

  const userType = profile.publicData?.userType || "member";
  const publicEntries = Object.entries(profile.publicData || {}).filter(
    ([key]) => key !== "userType"
  );
  const isOwnProfile = currentUserId && profile.id === currentUserId;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              {profile.avatarUrl ? (
                <Image
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  width={96}
                  height={96}
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary text-white text-2xl font-semibold">
                  {profile.abbreviatedName || profile.displayName?.[0] || "U"}
                </div>
              )}
              <div>
                <h1 className="text-3xl font-semibold text-gray-900">
                  {profile.displayName}
                </h1>
                <p className="text-sm text-gray-500">
                  {profile.firstName || profile.lastName
                    ? `${profile.firstName || ""} ${profile.lastName || ""}`.trim()
                    : "Member"}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-gray-100 px-4 py-1 text-xs font-semibold uppercase text-gray-600">
                {String(userType)}
              </span>
              {isOwnProfile && (
                <Link
                  href="/profile-settings"
                  className="rounded-full border border-gray-200 px-4 py-1 text-xs font-semibold text-gray-600 transition hover:border-gray-300 hover:text-gray-800"
                >
                  Edit profile
                </Link>
              )}
            </div>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700">About</p>
              <p className="text-sm text-gray-600">
                {profile.bio || "No bio added yet."}
              </p>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-semibold text-gray-700">Public info</p>
              <div className="flex flex-wrap gap-2">
                {publicEntries.length === 0 ? (
                  <span className="text-sm text-gray-500">No public details.</span>
                ) : (
                  publicEntries.map(([key, value]) => (
                    <span
                      key={key}
                      className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
                    >
                      {key}: {String(value)}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {String(userType) === "expert" && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-gray-900">Listings</h2>
              <p className="text-sm text-gray-500">
                {isListingsLoading ? "Loading listings..." : `${listings.length} total`}
              </p>
            </div>
            {listings.length === 0 && !isListingsLoading ? (
              <div className="rounded-2xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
                No listings found yet.
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((listing) => (
                  <Link
                    key={listing.id}
                    href={`/listing/${listing.id}`}
                    className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:shadow-md"
                  >
                    <div className="relative h-44 w-full bg-gray-100">
                      {listing.imageUrl ? (
                        <Image
                          src={listing.imageUrl}
                          alt={listing.title}
                          fill
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="space-y-2 p-4">
                      <h3 className="text-base font-semibold text-gray-900">
                        {listing.title}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-2">
                        {listing.description || "No description provided."}
                      </p>
                      <p className="text-sm font-semibold text-gray-900">
                        {listing.price ? formatPrice(listing.price) : "Price not set"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-gray-900">Reviews</h2>
            <p className="text-sm text-gray-500">
              {isReviewsLoading ? "Loading reviews..." : `${reviews.length} total`}
            </p>
          </div>
          {reviews.length === 0 && !isReviewsLoading ? (
            <div className="rounded-2xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
              No reviews yet.
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}