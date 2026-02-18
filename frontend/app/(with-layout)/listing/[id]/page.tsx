"use client";

import * as React from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { clientSdk } from "@/lib/sharetribe.client";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin, Calendar as CalendarIcon, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { ReviewCard, ReviewCardData } from "@/components/reviews/review-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  formatPrice,
  getCategoryLabel,
  getSubcategoryLabel,
  formatListingTypeLabel,
  getPriceSuffix,
} from "@/constants";
import { hourlyLineItems } from "@/lib/utils";

// Import UUID type
type UUID = { uuid: string };

// TimeSlot type from API
interface TimeSlot {
  id: UUID;
  type: string;
  attributes: {
    type: "time-slot/day" | "time-slot/time";
    seats: number;
    start: Date;
    end: Date;
  };
}

const getYouTubeEmbedUrl = (videoUrl?: string): string | null => {
  if (!videoUrl) return null;

  try {
    const parsedUrl = new URL(videoUrl);
    const hostname = parsedUrl.hostname.replace("www.", "");
    let videoId: string | null = null;

    if (hostname === "youtube.com" || hostname === "m.youtube.com") {
      videoId = parsedUrl.searchParams.get("v");
    } else if (hostname === "youtu.be") {
      videoId = parsedUrl.pathname.slice(1);
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return null;
    }

    return `https://www.youtube.com/embed/${videoId}`;
  } catch {
    return null;
  }
};

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const listingId = params.id as string;
  const [listing, setListing] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);
  const [isOwner, setIsOwner] = React.useState(false);
  
  // Booking state
  const [timeSlots, setTimeSlots] = React.useState<TimeSlot[]>([]);
  const [isLoadingTimeSlots, setIsLoadingTimeSlots] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = React.useState<string>("");
  const [endTime, setEndTime] = React.useState<string>("");
  const [currentMonth, setCurrentMonth] = React.useState<Date>(new Date());
  const [bookingBreakdown, setBookingBreakdown] = React.useState<any>(null);
  const [isLoadingBreakdown, setIsLoadingBreakdown] = React.useState(false);
  const [selectedSeats, setSelectedSeats] = React.useState<number>(1);
  const [reviews, setReviews] = React.useState<ReviewCardData[]>([]);
  const [isReviewsLoading, setIsReviewsLoading] = React.useState(false);

  // Fetch current user
  React.useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await clientSdk.currentUser.show();
        setCurrentUserId(response.data.data.id.uuid);
      } catch (err) {
        // User is not logged in
        console.log("User not logged in");
      }
    };

    fetchCurrentUser();
  }, []);

  React.useEffect(() => {
    const fetchListing = async () => {
      try {
        // Create UUID object
        const uuid: UUID = { uuid: listingId };
        
        const response = await clientSdk.listings.show({
          id: listingId  as any,
          include: ["author", "author.profileImage", "images"],
        });
        console.log('listing response', response);
        setListing(response.data);

        // Check if current user is the owner
        const authorId = response.data.data.relationships?.author?.data?.id?.uuid;
        if (currentUserId && authorId && currentUserId === authorId) {
          setIsOwner(true);
        }
      } catch (err: any) {
        console.error("Error fetching listing:", err);
        setError("Failed to load listing");
      } finally {
        setIsLoading(false);
      }
    };

    if (listingId) {
      fetchListing();
    }
  }, [listingId, currentUserId]);

  React.useEffect(() => {
    const fetchListingReviews = async () => {
      setIsReviewsLoading(true);
      try {
        const response = await clientSdk.reviews.query({
          listingId: listingId as any,
          include: ["author"],
        });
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
            subjectName: listing?.data?.attributes?.title,
          };
        });

        setReviews(formattedReviews);
      } catch (error) {
        console.error("Error fetching listing reviews:", error);
      } finally {
        setIsReviewsLoading(false);
      }
    };

    if (listingId) {
      fetchListingReviews();
    }
  }, [listingId, listing?.data?.attributes?.title]);

  // Function to fetch timeslots for a specific month
  const fetchTimeSlotsForMonth = React.useCallback(async (month: Date) => {
    if (!listing || !listing.data?.attributes?.publicData?.listingType) return;
    
    const listingType = listing.data.attributes.publicData.listingType;
    
    // Only fetch timeslots for supported booking types
    if (listingType !== "hourly" && listingType !== "per_person") return;
    
    setIsLoadingTimeSlots(true);
    try {
      // Get start of the month
      const startOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
      
      // Get end of the month (first day of next month)
      const endOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1);
      
      // Don't fetch past dates
      const now = new Date();
      const queryStart = startOfMonth < now ? now : startOfMonth;
      
      const response = await clientSdk.timeslots.query({
        listingId: listingId as any,
        start: queryStart.toISOString() as any,
        end: endOfMonth.toISOString() as any,
      });

      setTimeSlots(response.data.data as any || []);
    } catch (err: any) {
      console.error("Error fetching timeslots:", err);
    } finally {
      setIsLoadingTimeSlots(false);
    }
  }, [listing, listingId]);

  // Fetch time slots when listing is loaded or current month changes
  React.useEffect(() => {
    const listingType = listing?.data?.attributes?.publicData?.listingType;
    if (listingType === "hourly" || listingType === "per_person") {
      fetchTimeSlotsForMonth(currentMonth);
    }
  }, [listing, currentMonth, fetchTimeSlotsForMonth]);

  // Handle month change in calendar
  const handleMonthChange = (newMonth: Date) => {
    setCurrentMonth(newMonth);
  };

  // Fetch booking breakdown when date and times are selected
  React.useEffect(() => {
    const fetchBookingBreakdown = async () => {
      if (!selectedDate || !startTime || !endTime) {
        setBookingBreakdown(null);
        return;
      }

      setIsLoadingBreakdown(true);
      try {
        // Combine date with time to create full timestamps
        const [startHours, startMinutes] = startTime.split(":").map(Number);
        const [endHours, endMinutes] = endTime.split(":").map(Number);

        const bookingStart = new Date(selectedDate);
        bookingStart.setHours(startHours, startMinutes, 0, 0);

        const bookingEnd = new Date(selectedDate);
        bookingEnd.setHours(endHours, endMinutes, 0, 0);

      
        // Call secure API endpoint that will use trusted context
        const hourlyRate = (listing?.data?.attributes?.price?.amount ?? 0) / 100;
        const hours = calculateBookingHours(startTime, endTime);
        const lineItems = hourlyLineItems({
          hourlyRate,
          hours,
          currency: listing?.data?.attributes?.price?.currency,
          seats:
            listing?.data?.attributes?.publicData?.listingType === "per_person"
              ? selectedSeats
              : undefined,
        });

        const response = await fetch("/api/booking-breakdown", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            params:{
              listingId: listingId,
              bookingStart: bookingStart.toISOString(),
              bookingEnd: bookingEnd.toISOString(),
              seats:
              listing?.data?.attributes?.publicData?.listingType === "per_person"
                ? selectedSeats
                : undefined,
              lineItems
            },
            transition: 'transition/request-payment',
            processAlias: listing.data.attributes.publicData.transactionProcessAlias || "default-booking/release-1",
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error('API error:', errorData);
          throw new Error(errorData.error || "Failed to fetch booking breakdown");
        }

        const data = await response.json();
        setBookingBreakdown(data);
      } catch (err: any) {
        console.error("Error fetching booking breakdown:", err);
        setBookingBreakdown(null);
      } finally {
        setIsLoadingBreakdown(false);
      }
    };

    fetchBookingBreakdown();
  }, [selectedDate, startTime, endTime, listingId, listing, selectedSeats]);

  // Handle actual booking confirmation
  const handleBookNow = async () => {
    if (!selectedDate || !startTime || !endTime) return;

    try {

      // Combine date with time to create full timestamps
      const [startHours, startMinutes] = startTime.split(":").map(Number);
      const [endHours, endMinutes] = endTime.split(":").map(Number);

      const bookingStart = new Date(selectedDate);
      bookingStart.setHours(startHours, startMinutes, 0, 0);

      const bookingEnd = new Date(selectedDate);
      bookingEnd.setHours(endHours, endMinutes, 0, 0);

      const hourlyRate = (listing?.data?.attributes?.price?.amount ?? 0) / 100;
      const hours = calculateBookingHours(startTime, endTime);
      const lineItems = hourlyLineItems({
        hourlyRate,
        hours,
        currency: listing?.data?.attributes?.price?.currency,
        seats: selectedSeats ? selectedSeats : 1,
      });

      console.log('Calling initiate-booking API...');

      // Call secure API endpoint that will use trusted context
      const response = await fetch("/api/initiate-booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          params:{
            listingId: listingId,
            bookingStart: bookingStart.toISOString(),
            bookingEnd: bookingEnd.toISOString(),
            seats: selectedSeats ? selectedSeats : 1,
            lineItems
          },
          transition: 'transition/request-payment',
          processAlias: listing.data.attributes.publicData.transactionProcessAlias || "default-booking/release-1",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API error:', errorData);
        throw new Error(errorData.error || "Failed to initiate booking");
      }

      const data = await response.json();

      // TODO: Handle successful booking (redirect to confirmation page, etc.)
      console.log("Booking successful:", data);
      const transactionId =
        data?.data?.id?.uuid ||
        data?.id?.uuid ||
        data?.data?.id ||
        data?.id;
      if (transactionId) {
        router.push(
          `/listing/${listingId}/checkout?transactionId=${encodeURIComponent(
            transactionId
          )}`
        );
      }
    } catch (err: any) {
      console.error("Error initiating booking:", err);
      alert("Failed to complete booking. Please try again.");
    }
  };

  // Helper function to calculate booking duration in hours
  const calculateBookingHours = (start: string, end: string): number => {
    const [startHours, startMinutes] = start.split(":").map(Number);
    const [endHours, endMinutes] = end.split(":").map(Number);
    
    const startTotalMinutes = startHours * 60 + startMinutes;
    const endTotalMinutes = endHours * 60 + endMinutes;
    
    return (endTotalMinutes - startTotalMinutes) / 60;
  };

  const getLineItemTotals = (lineItems: any[]) => {
    const customerSubtotal = lineItems
      .filter(
        (item: any) =>
          item.includeFor?.includes("customer") &&
          !item.code?.includes("commission")
      )
      .reduce((sum: number, item: any) => sum + (item.lineTotal?.amount || 0), 0);

    const customerFee = lineItems
      .filter(
        (item: any) =>
          item.code?.includes("commission") &&
          item.includeFor?.includes("customer")
      )
      .reduce((sum: number, item: any) => sum + (item.lineTotal?.amount || 0), 0);

    const hourItem = lineItems.find(
      (item: any) => item.code === "line-item/hour"
    );
    console.log("customerSubtotal:", customerSubtotal);
    console.log("customerFee:", customerFee);
    return { customerSubtotal, customerFee, hourItem };
  };

  // Helper function to format date and time for display
  const formatBookingDateTime = (date: Date | undefined, time: string): string => {
    if (!date) return "";
    
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
    const day = date.getDate();
    const month = date.toLocaleDateString("en-US", { month: "short" });
    
    return `${dayName} ${time}\n${day} ${month}`;
  };

  const toLocalDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, "0");
    const day = `${date.getDate()}`.padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Helper function to get available dates from timeslots (local date)
  const availableDateKeys = React.useMemo(() => {
    const dates = new Set<string>();
    timeSlots.forEach((slot) => {
      const startDate = new Date(slot.attributes.start);
      dates.add(toLocalDateKey(startDate));
    });
    return dates;
  }, [timeSlots]);

  // Helper function to check if a date is available
  const isDateAvailable = (date: Date) => {
    return availableDateKeys.has(toLocalDateKey(date));
  };

  // Get available time slots for selected date
  const getAvailableTimesForDate = React.useMemo(() => {
    if (!selectedDate) return [];
    
    const selectedDateString = toLocalDateKey(selectedDate);
    const slotsForDate = timeSlots.filter((slot) => {
      const slotDateString = toLocalDateKey(new Date(slot.attributes.start));
      return slotDateString === selectedDateString;
    });

    return slotsForDate;
  }, [selectedDate, timeSlots]);

  // Generate time options based on available slots
  const getTimeOptions = (isEndTime: boolean = false) => {
    if (getAvailableTimesForDate.length === 0) return [];
    
    const times: string[] = [];
    getAvailableTimesForDate.forEach((slot) => {
      const start = new Date(slot.attributes.start);
      const end = new Date(slot.attributes.end);
      
      // Generate hourly intervals
      let current = new Date(start);
      current.setSeconds(0, 0);
      const minuteRemainder = current.getMinutes() % 5;
      if (minuteRemainder !== 0) {
        current.setMinutes(current.getMinutes() + (5 - minuteRemainder));
      }
      while (current < end) {
        const hours = current.getHours().toString().padStart(2, "0");
        const minutes = current.getMinutes().toString().padStart(2, "0");
        const timeString = `${hours}:${minutes}`;
        
        if (!times.includes(timeString)) {
          times.push(timeString);
        }
        
        current.setMinutes(current.getMinutes() + 30); // 30-minute intervals
      }
    });
    
    return times.sort();
  };

  const availableSeatsForSelection = React.useMemo(() => {
    if (!selectedDate || !startTime || !endTime) return null;

    const [startHours, startMinutes] = startTime.split(":").map(Number);
    const [endHours, endMinutes] = endTime.split(":").map(Number);

    const selectionStart = new Date(selectedDate);
    selectionStart.setHours(startHours, startMinutes, 0, 0);

    const selectionEnd = new Date(selectedDate);
    selectionEnd.setHours(endHours, endMinutes, 0, 0);

    const overlappingSlots = getAvailableTimesForDate.filter((slot) => {
      const slotStart = new Date(slot.attributes.start);
      const slotEnd = new Date(slot.attributes.end);
      return slotStart < selectionEnd && slotEnd > selectionStart;
    });

    if (overlappingSlots.length === 0) return 0;

    return Math.max(
      0,
      Math.min(...overlappingSlots.map((slot) => slot.attributes.seats ?? 0))
    );
  }, [selectedDate, startTime, endTime, getAvailableTimesForDate]);

  React.useEffect(() => {
    if (availableSeatsForSelection === null) return;
    if (availableSeatsForSelection <= 0) {
      setSelectedSeats(1);
      return;
    }
    setSelectedSeats((current) =>
      Math.min(Math.max(current || 1, 1), availableSeatsForSelection)
    );
  }, [availableSeatsForSelection]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Listing not found</h1>
          <Link href="/search">
            <Button variant="secondary">Back to search</Button>
          </Link>
        </div>
      </div>
    );
  }

  const attributes = listing.data.attributes;
  const publicData = attributes.publicData || {};
  const youtubeEmbedUrl = getYouTubeEmbedUrl(publicData.videoUrl);
  const price = attributes.price;
  const listingImageIds =
    listing.data.relationships?.images?.data?.map((img: any) => img.id?.uuid) || [];
  const images =
    listing.included?.filter(
      (item: any) => item.type === "image" && listingImageIds.includes(item.id?.uuid)
    ) || [];
  const author = listing.included?.find((item: any) => item.type === "user");
  const authorId = listing.data.relationships?.author?.data?.id?.uuid;
  const authorProfile = author?.attributes?.profile;
  const authorImage = listing.included?.find(
    (item: any) => item.type === "image" && item.id?.uuid === author?.relationships?.profileImage?.data?.id?.uuid
  );

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-8 sm:px-12">
        {/* Back Button */}
        <Link
          href="/search"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to search</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Images */}
          <div className="space-y-4">
            {images.length > 0 ? (
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative">
                <Image
                  src={images[0].attributes?.variants?.default?.url}
                  alt={attributes.title}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                <User className="w-24 h-24 text-gray-400" />
              </div>
            )}
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {images.slice(1, 5).map((image: any, index: number) => (
                  <div key={index} className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative">
                    <Image
                      src={image.attributes?.variants?.default?.url}
                      alt={`${attributes.title} ${index + 2}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
            {youtubeEmbedUrl && (
              <div className="space-y-2">
                <h2 className="text-xl font-semibold text-gray-900">Video</h2>
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <iframe
                    src={youtubeEmbedUrl}
                    title={`${attributes.title} video`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Details */}
          <div className="space-y-6">
            <div>
              <p className="text-3xl font-bold text-primary mb-2">
                {formatPrice(price)} <span className="text-lg text-gray-600">{getPriceSuffix(publicData.listingType)}</span>
              </p>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{attributes.title}</h1>
              
              {/* Author Info */}
              <Link
                href={authorId ? `/u/${authorId}` : "#"}
                className="flex items-center gap-3 py-4 border-y border-gray-200"
              >
                {authorImage ? (
                  <Image
                    src={authorImage.attributes?.variants?.default?.url}
                    alt={authorProfile?.displayName || "Author"}
                    width={48}
                    height={48}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white font-semibold">
                    {authorProfile?.abbreviatedName || "U"}
                  </div>
                )}
                <div>
                  <p className="font-semibold text-gray-900">
                    {authorProfile?.displayName || `${authorProfile?.firstName || ""} ${authorProfile?.lastName || ""}`.trim()}
                  </p>
                  <p className="text-sm text-gray-600">Expert</p>
                </div>
              </Link>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Description</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{attributes.description}</p>
            </div>

            {/* Details */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Details</h2>
              <div className="space-y-3">
                {publicData.category && (
                  <div className="flex items-start gap-3">
                    <span className="text-gray-600 min-w-[120px]">Category:</span>
                    <span className="text-gray-900 font-medium">
                      {getCategoryLabel(publicData.category)}
                    </span>
                  </div>
                )}
                {publicData.subcategory && (
                  <div className="flex items-start gap-3">
                    <span className="text-gray-600 min-w-[120px]">Subcategory:</span>
                    <span className="text-gray-900 font-medium">
                      {getSubcategoryLabel(publicData.subcategory)}
                    </span>
                  </div>
                )}
                {publicData.listingType && (
                  <div className="flex items-start gap-3">
                    <span className="text-gray-600 min-w-[120px]">Type:</span>
                    <span className="text-gray-900 font-medium">
                      {formatListingTypeLabel(publicData.listingType)}
                    </span>
                  </div>
                )}
                {publicData.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-600 mt-0.5" />
                    <span className="text-gray-900">{publicData.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Booking Section */}
            <div className="space-y-4 pt-4">
              {isOwner ? (
                <>
                  {/* Owner View */}
                  <div className="bg-primary/10 border border-primary rounded-lg p-4 mb-4">
                    <p className="text-primary font-semibold text-center">
                      ✓ You are the owner of this listing
                    </p>
                  </div>
                  <Button variant="default" size="lg" className="w-full" asChild>
                    <Link href={`/post-listing?id=${listingId}`}>
                      Edit Listing
                    </Link>
                  </Button>
                  <Button variant="secondary" size="lg" className="w-full" asChild>
                    <Link href="/my-listings">
                      View All My Listings
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  {/* Visitor View - Booking Interface */}
                  {publicData.listingType === "hourly" || publicData.listingType === "per_person" ? (
                    <div className="border border-gray-200 rounded-lg p-6 space-y-6">
                      <h3 className="text-lg font-semibold text-gray-900">Book this service</h3>
                      
                      {isLoadingTimeSlots ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                      ) : (
                        <>
                          {/* Calendar */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Pick a date
                            </label>
                            <div className="border border-gray-200 rounded-lg p-4">
                              <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                month={currentMonth}
                                onMonthChange={handleMonthChange}
                                disabled={(date) => {
                                  const today = new Date();
                                  today.setHours(0, 0, 0, 0);
                                  return date < today || !isDateAvailable(date);
                                }}
                                className="mx-auto"
                              />
                            </div>
                          </div>

                          {/* Time Selection */}
                          {selectedDate && (
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Start time
                                </label>
                                <Select value={startTime} onValueChange={setStartTime}>
                                  <SelectTrigger className="w-full">
                                    <div className="flex items-center gap-2">
                                      <Clock className="w-4 h-4 text-gray-500" />
                                      <SelectValue placeholder="00:00" />
                                    </div>
                                  </SelectTrigger>
                                  <SelectContent>
                                    {getTimeOptions().map((time) => (
                                      <SelectItem key={time} value={time}>
                                        {time}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  End time
                                </label>
                                <Select value={endTime} onValueChange={setEndTime}>
                                  <SelectTrigger className="w-full">
                                    <div className="flex items-center gap-2">
                                      <Clock className="w-4 h-4 text-gray-500" />
                                      <SelectValue placeholder="00:00" />
                                    </div>
                                  </SelectTrigger>
                                  <SelectContent>
                                    {getTimeOptions(true)
                                      .filter((time) => !startTime || time > startTime)
                                      .map((time) => (
                                        <SelectItem key={time} value={time}>
                                          {time}
                                        </SelectItem>
                                      ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          )}

                          {publicData.listingType === "per_person" &&
                            selectedDate &&
                            startTime &&
                            endTime &&
                            availableSeatsForSelection &&
                            availableSeatsForSelection > 0 && (
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Number of seats
                                </label>
                                <Select
                                  value={String(selectedSeats)}
                                  onValueChange={(value) =>
                                    setSelectedSeats(
                                      Math.max(1, Number.parseInt(value, 10) || 1)
                                    )
                                  }
                                >
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select seats" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {Array.from(
                                      { length: availableSeatsForSelection },
                                      (_, index) => {
                                        const seatCount = index + 1;
                                        return (
                                          <SelectItem
                                            key={seatCount}
                                            value={String(seatCount)}
                                          >
                                            {seatCount}
                                          </SelectItem>
                                        );
                                      }
                                    )}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}

                          {/* Booking Breakdown - Show when all fields are selected */}
                          {selectedDate && startTime && endTime && (
                            <div className="border-t border-gray-200 pt-4 space-y-4">
                              <h3 className="text-lg font-semibold text-gray-900 uppercase tracking-wide">
                                Booking Breakdown
                              </h3>

                              {isLoadingBreakdown ? (
                                <div className="flex items-center justify-center py-8">
                                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                                </div>
                              ) : bookingBreakdown ? (
                                <>
                                  {/* Booking Times */}
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-sm text-gray-600 mb-1">Booking start</p>
                                      <p className="font-bold text-gray-900 text-lg">{startTime}</p>
                                      <p className="text-sm text-gray-600">
                                        {selectedDate?.toLocaleDateString("en-US", { 
                                          day: "numeric", 
                                          month: "short" 
                                        })}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-600 mb-1">Booking end</p>
                                      <p className="font-bold text-gray-900 text-lg">{endTime}</p>
                                      <p className="text-sm text-gray-600">
                                        {selectedDate?.toLocaleDateString("en-US", { 
                                          day: "numeric", 
                                          month: "short" 
                                        })}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="border-t border-gray-200 pt-4 space-y-3">
                                    {(() => {
                                      const lineItems =
                                        bookingBreakdown?.data?.attributes
                                          ?.lineItems || [];
                                      const { customerSubtotal, customerFee, hourItem } =
                                        getLineItemTotals(lineItems);

                                      return (
                                        <>
                                    {/* Hourly Calculation */}
                                    <div className="flex items-center justify-between">
                                      <span className="text-gray-700">
                                        {formatPrice(price)} x {calculateBookingHours(startTime, endTime)} hours
                                        {publicData.listingType === "per_person" && selectedSeats
                                          ? ` x ${selectedSeats} seats`
                                          : ""}
                                      </span>
                                      <span className="font-semibold text-gray-900">
                                        {formatPrice({
                                          amount: hourItem?.lineTotal?.amount || 0,
                                          currency: price.currency,
                                        })}
                                      </span>
                                    </div>

                                    {/* Subtotal */}
                                    <div className="flex items-center justify-between">
                                      <span className="text-gray-700">Subtotal</span>
                                      <span className="font-semibold text-gray-900">
                                        {formatPrice({
                                          amount: customerSubtotal,
                                          currency: price.currency,
                                        })}
                                      </span>
                                    </div>

                                    {/* Platform Fee */}
                                    {customerFee !== 0 && (
                                      <div className="flex items-center justify-between">
                                        <span className="text-gray-700">LoveMy Style fee *</span>
                                        <span className="font-semibold text-gray-900">
                                          {formatPrice({
                                            amount: customerFee,
                                            currency: price.currency,
                                          })}
                                        </span>
                                      </div>
                                    )}
                                        </>
                                      );
                                    })()}
                                  </div>

                                  {/* Total */}
                                  <div className="border-t border-gray-200 pt-4">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xl font-bold text-gray-900">Total price</span>
                                      <span className="text-2xl font-bold text-gray-900">
                                        {formatPrice(bookingBreakdown.data.attributes.payinTotal)}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Fee Note */}
                                  <p className="text-sm text-gray-600">
                                    * The fee helps us run this platform and provide the best possible service to you!
                                  </p>
                                </>
                              ) : null}
                            </div>
                          )}

                          {/* Book Now Button - Show when breakdown is available */}
                          {bookingBreakdown && !isLoadingBreakdown && (
                            <>
                              <Button 
                                variant="default" 
                                size="lg" 
                                className="w-full"
                                onClick={handleBookNow}
                              >
                                Book Now
                              </Button>
                              <span className="text-sm text-gray-600 text-center block">
                                You won't be charged yet
                              </span>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  ) : (
                    /* Other listing types - Coming Soon */
                    <div className="border border-gray-200 rounded-lg p-6 space-y-4">
                      <div className="text-center py-8">
                        <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          Booking Coming Soon
                        </h3>
                        <p className="text-gray-600">
                          Booking for {formatListingTypeLabel(publicData.listingType)} will be available soon.
                        </p>
                      </div>
                    </div>
                  )}

                </>
              )}
            </div>
          </div>
        </div>
        <section className="mx-auto pb-14 mt-14">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-gray-900">Reviews</h2>
            <p className="text-sm text-gray-500">
              {isReviewsLoading ? "Loading reviews..." : `${reviews.length} total`}
            </p>
          </div>
          {reviews.length === 0 && !isReviewsLoading ? (
            <div className="mt-6 rounded-2xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
              No reviews for this listing yet.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} variant="listing" />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
