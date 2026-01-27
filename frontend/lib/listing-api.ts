import { clientSdk } from "@/lib/sharetribe.client"
import type { DaySchedule } from '@/components/post-listing/schedule-dialog'
import type { PriceVariation } from '@/components/post-listing'
import { LISTING_TYPE_CONFIG } from '@/constants/listing.constants'

interface CreateDraftListingParams {
  title: string
  description?: string
  geolocation?: { lat: number; lng: number }
  price?: { amount: number; currency: string }
  publicData?: Record<string, any>
  privateData?: Record<string, any>
}

interface UpdateListingParams {
  id: string
  title?: string
  description?: string
  geolocation?: { lat: number; lng: number }
  price?: { amount: number; currency: string }
  availabilityPlan?: any
  publicData?: Record<string, any>
  privateData?: Record<string, any>
  images?: string[]
}

// Create draft listing
export async function createDraftListing(params: CreateDraftListingParams) {
  try {
    const response = await clientSdk.ownListings.createDraft(params, {
      expand: true,
    })
    return response.data
  } catch (error) {
    console.error('Error creating draft listing:', error)
    throw error
  }
}

// Update listing
export async function updateListing(params: UpdateListingParams) {
  try {
    const response = await clientSdk.ownListings.update(params as any, {
      expand: true,
    })
    return response.data
  } catch (error) {
    console.error('Error updating listing:', error)
    throw error
  }
}

// Publish draft listing
export async function publishDraftListing(listingId: string) {
  try {
    const response = await clientSdk.ownListings.publishDraft(
      { id: listingId as any },
      { expand: true }
    )
    return response.data
  } catch (error) {
    console.error('Error publishing listing:', error)
    throw error
  }
}

// Fetch single listing
export async function fetchListing(listingId: string) {
  try {
    // Use query to get the listing with images included
    const response = await clientSdk.ownListings.query({
      ids: [listingId as any],
      include: ['images'],
    } as any)
    
    // Extract the first (and only) listing from results
    if (response.data.data && response.data.data.length > 0) {
      return {
        data: response.data.data[0],
        included: response.data.included || []
      }
    } else {
      throw new Error('Listing not found')
    }
  } catch (error) {
    console.error('Error fetching listing:', error)
    throw error
  }
}

// Upload image
export async function uploadImage(file: File) {
  try {
    const response = await clientSdk.images.upload({ image: file })
    return response.data
  } catch (error) {
    console.error('Error uploading image:', error)
    throw error
  }
}

// Helper: Convert schedule to availability plan
export function convertScheduleToAvailabilityPlan(
  schedules: DaySchedule[],
  timezone: string,
  listingType: string,
  seats: number = 1
) {
  const seatsValue = listingType === 'per_person' ? Math.max(1, seats) : 1
  const entries = schedules
    .filter((schedule) => schedule.enabled && schedule.timeSlots.length > 0)
    .flatMap((schedule) => {
      const dayOfWeek = schedule.day.toLowerCase().slice(0, 3) // "Monday" -> "mon"
      
      return schedule.timeSlots.map((slot) => ({
        dayOfWeek,
        startTime: slot.start,
        endTime: slot.end,
        seats: seatsValue,
      }))
    })

  return {
    type: 'availability-plan/time',
    timezone,
    entries,
  }
}

// Helper: Build public data from form
export function buildPublicData(formData: {
  listingType: string
  category: string
  subcategory: string
  videoUrl?: string
  address?: string
  aptSuite?: string
  pricePerSession?: string
  sessionHours?: string
  sessionMinutes?: string
  bookingStartInterval?: string
  variations?: PriceVariation[]
}) {
  const publicData: Record<string, any> = {
    listingType: formData.listingType,
    category: formData.category,
    subcategory: formData.subcategory,
  }

  // Add video URL if present
  if (formData.videoUrl) {
    publicData.videoUrl = formData.videoUrl
  }

  // Add location data if present
  if (formData.address) {
    publicData.address = formData.address
    if (formData.aptSuite) {
      publicData.aptSuite = formData.aptSuite
    }
  }

  // Add pricing data based on listing type
  const isHourly = formData.listingType === 'hourly'
  const isBookingPerPerson = formData.listingType === 'per_person'
  const isRetainer = formData.listingType === 'retainer_half' || formData.listingType === 'retainer_full'
  
  if (isRetainer && formData.variations && formData.variations.length > 0) {
    publicData.variations = formData.variations
  } 
  else if(!isHourly) {
    if (formData.pricePerSession) {
      publicData.pricePerSession = formData.pricePerSession
    }
    if (formData.sessionHours) {
      publicData.sessionHours = formData.sessionHours
    }
    if (formData.sessionMinutes) {
      publicData.sessionMinutes = formData.sessionMinutes
    }
  }

  if (formData.bookingStartInterval && !isHourly) {
    publicData.bookingStartInterval = formData.bookingStartInterval
  }

  // Add listing type specific configuration
  const listingTypeKey = formData.listingType as keyof typeof LISTING_TYPE_CONFIG
  const config = LISTING_TYPE_CONFIG[listingTypeKey]
  
  if (config) {
    // Only add fields if they have defined values (not undefined)
    if (config.priceVariationsEnabled !== undefined) {
      publicData.priceVariationsEnabled = config.priceVariationsEnabled
    }
    if (config.transactionProcessAlias !== undefined) {
      publicData.transactionProcessAlias = config.transactionProcessAlias
    }
    if (config.unitType !== undefined) {
      publicData.unitType = config.unitType
    }
  }

  return publicData
}

// Availability Exceptions API

export async function createAvailabilityException(params: {
  listingId: string
  start: Date
  end: Date
  seats: number
}) {
  try {
    const response = await clientSdk.availabilityExceptions.create({
      listingId: params.listingId as any,
      start: params.start,
      end: params.end,
      seats: params.seats
    } as any, {
      expand: true
    })
    return response.data
  } catch (error) {
    console.error('Error creating availability exception:', error)
    throw error
  }
}

export async function queryAvailabilityExceptions(params: {
  listingId: string
  start: Date
  end: Date
}) {
  try {
    const response = await clientSdk.availabilityExceptions.query({
      listingId: params.listingId as any,
      start: params.start,
      end: params.end
    } as any)
    return response.data
  } catch (error) {
    console.error('Error querying availability exceptions:', error)
    throw error
  }
}

export async function deleteAvailabilityException(exceptionId: string) {
  try {
    const response = await clientSdk.availabilityExceptions.delete({
      id: exceptionId as any
    } as any, {
      expand: false
    })
    return response.data
  } catch (error) {
    console.error('Error deleting availability exception:', error)
    throw error
  }
}

