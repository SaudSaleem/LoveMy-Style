"use client"

import { StepperSidebar, Step, StepNavigation, StepDetails, StepLocation, StepPricing, StepAvailability, StepPhotos } from "@/components/post-listing"
import type { PriceVariation, PhotoFile } from "@/components/post-listing"
import type { MapboxFeature } from "@/lib/geocode"
import { toast } from "sonner"
import { FileText, Images, DollarSign, Calendar, MapPin } from "lucide-react"
import { useState, useEffect, useMemo, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import {
    createDraftListing,
    updateListing,
    publishDraftListing,
    uploadImage,
    convertScheduleToAvailabilityPlan,
    buildPublicData,
    fetchListing
} from "@/lib/listing-api"

function PostListingContent() {
    const searchParams = useSearchParams()
    const editListingId = searchParams.get('id')
    const targetStep = searchParams.get('step') // Get the target step from URL
    
    const [activeStep, setActiveStep] = useState(1)
    const [listingId, setListingId] = useState<string | null>(editListingId)
    const [isLoading, setIsLoading] = useState(false)
    const [isFetchingListing, setIsFetchingListing] = useState(!!editListingId)
    const [selectedFeature, setSelectedFeature] = useState<MapboxFeature | null>(null)
    
    // Form state
    const [listingType, setListingType] = useState("")
    const [category, setCategory] = useState("")
    const [subcategory, setSubcategory] = useState("")
    const [listingTitle, setListingTitle] = useState("")
    const [description, setDescription] = useState("")
    const [videoUrl, setVideoUrl] = useState("")
    const [address, setAddress] = useState("")
    const [aptSuite, setAptSuite] = useState("")
    const [pricePerSession, setPricePerSession] = useState("")
    const [sessionHours, setSessionHours] = useState("1")
    const [sessionMinutes, setSessionMinutes] = useState("0")
    const [bookingStartInterval, setBookingStartInterval] = useState("every-hour")
    const [variations, setVariations] = useState<PriceVariation[]>([])
    const [defaultSchedule, setDefaultSchedule] = useState<any>(null)
    const [photos, setPhotos] = useState<PhotoFile[]>([])

    const isRetainer = listingType === "retainer_half" || listingType === "retainer_full"

    // Fetch existing listing data if editing
    useEffect(() => {
        const loadExistingListing = async () => {
            if (!editListingId) {
                setIsFetchingListing(false)
                return
            }

            try {
                setIsFetchingListing(true)
                const response = await fetchListing(editListingId)
                const listing = response.data
                console.log("Listing Response:", listing)
                const attributes = listing.attributes
                const publicData = (attributes.publicData || {}) as Record<string, any>

                // Prefill form fields
                setListingTitle(attributes.title || "")
                setDescription(attributes.description || "")
                setListingType((publicData.listingType as string) || "")
                setCategory((publicData.category as string) || "")
                setSubcategory((publicData.subcategory as string) || "")
                setVideoUrl((publicData.videoUrl as string) || "")
                setAddress((publicData.address as string) || "")
                setAptSuite((publicData.aptSuite as string) || "")
                
                // Price data
                if (attributes.price) {
                    setPricePerSession((attributes.price.amount / 100).toString())
                }
                
                if (publicData.sessionHours) {
                    setSessionHours(String(publicData.sessionHours))
                }
                if (publicData.sessionMinutes) {
                    setSessionMinutes(String(publicData.sessionMinutes))
                }
                if (publicData.bookingStartInterval) {
                    setBookingStartInterval(String(publicData.bookingStartInterval))
                }
                if (publicData.variations && Array.isArray(publicData.variations)) {
                    setVariations(publicData.variations)
                }

                // Availability plan
                if (attributes.availabilityPlan) {
                    console.log("Raw availability plan:", attributes.availabilityPlan)
                    const plan = attributes.availabilityPlan
                    
                    // Handle both time-based and day-based availability plans
                    if (plan.entries && Array.isArray(plan.entries) && plan.entries.length > 0) {
                        const schedules = convertAvailabilityPlanToSchedule(plan)
                        console.log("Converted schedules:", schedules)
                        const seatsFromPlan =
                            plan.entries.find((entry: any) => typeof entry.seats === "number")?.seats ?? 1

                        const scheduleData = {
                            schedules,
                            timezone: plan.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
                            seats: seatsFromPlan,
                        }
                        console.log("Setting default schedule:", scheduleData)
                        setDefaultSchedule(scheduleData)
                    }
                } else {
                    console.log("No availability plan found")
                }

                // Photos - convert existing images to PhotoFile format
                console.log("Listing Response:", response)
                console.log("Images relationship:", listing.relationships?.images)
                console.log("Included array:", response.included)
                
                if (listing.relationships?.images?.data && Array.isArray(listing.relationships.images.data)) {
                    const imageRelationships = listing.relationships.images.data
                    const included = response.included || []
                    
                    const photoFiles: PhotoFile[] = imageRelationships.map((imgRef: any, index: number) => {
                        // Find the full image data in the included array
                        const imageData = included.find(
                            (item: any) => item.type === 'image' && item.id?.uuid === imgRef.id?.uuid
                        )
                        
                        const variants = (imageData?.attributes as any)?.variants
                        const defaultVariant = variants?.default
                        
                        console.log(`Image ${index}:`, {
                            ref: imgRef,
                            found: imageData,
                            url: defaultVariant?.url
                        })
                        
                        return {
                            id: imgRef.id?.uuid,
                            file: null as any,
                            preview: defaultVariant?.url || '',
                            name: `existing-image-${index + 1}`
                        }
                    }).filter(photo => photo.preview) // Only include images with valid URLs
                    
                    console.log("Converted photo files:", photoFiles)
                    setPhotos(photoFiles)
                } else {
                    console.log("No images found in relationships")
                }

                toast.success("Listing data loaded successfully")
            } catch (error) {
                console.error("Error fetching listing:", error)
                toast.error("Failed to load listing data")
            } finally {
                setIsFetchingListing(false)
            }
        }

        loadExistingListing()
    }, [editListingId])

    // Helper function to convert availability plan to schedule
    const convertAvailabilityPlanToSchedule = (plan: any) => {
        const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        const dayMap: { [key: string]: string } = {
            mon: 'Monday',
            tue: 'Tuesday',
            wed: 'Wednesday',
            thu: 'Thursday',
            fri: 'Friday',
            sat: 'Saturday',
            sun: 'Sunday'
        }

        const scheduleMap: { [key: string]: any[] } = {}
        
        if (plan.entries && Array.isArray(plan.entries)) {
            plan.entries.forEach((entry: any) => {
                const dayName = dayMap[entry.dayOfWeek]
                if (!scheduleMap[dayName]) {
                    scheduleMap[dayName] = []
                }
                scheduleMap[dayName].push({
                    id: crypto.randomUUID(), // Add unique ID for each time slot
                    start: entry.startTime || '',
                    end: entry.endTime || ''
                })
            })
        }

        return daysOfWeek.map(day => ({
            day,
            enabled: !!scheduleMap[day] && scheduleMap[day].length > 0,
            timeSlots: scheduleMap[day] || []
        }))
    }

    // Initialize variations when retainer type is selected
    useEffect(() => {
        if (isRetainer && variations.length === 0) {
            setVariations([
                {
                    id: Date.now().toString(),
                    name: "",
                    price: "",
                    hours: "1",
                    minutes: "0",
                }
            ])
        } else if (!isRetainer && variations.length > 0) {
            setVariations([])
        }
    }, [isRetainer, variations.length])

    // Navigate to target step after data is loaded
    useEffect(() => {
        // Only navigate if we're editing a listing and data has been loaded
        if (editListingId && !isFetchingListing && targetStep && listingType) {
            const stepMap: { [key: string]: number } = {
                'details': 1,
                'location': isRetainer ? 2 : -1,
                'pricing': isRetainer ? 3 : 2,
                'availability': isRetainer ? 4 : 3,
                'photos': isRetainer ? 5 : 4,
            }

            const targetStepNumber = stepMap[targetStep.toLowerCase()]
            if (targetStepNumber && targetStepNumber > 0) {
                console.log(`Navigating to step: ${targetStep} (${targetStepNumber})`)
                setActiveStep(targetStepNumber)
            }
        }
    }, [editListingId, isFetchingListing, targetStep, listingType, isRetainer])

    // Sync pricePerSession with first variation for retainers
    useEffect(() => {
        if (isRetainer && variations.length > 0 && variations[0].price) {
            // Update pricePerSession with the first variation's price
            setPricePerSession(variations[0].price)
        }
    }, [isRetainer, variations])

    // Validation function for current step
    const validateCurrentStep = (): string | null => {
        // Step 1: Details
        if (activeStep === 1) {
            if (!listingType) return "Please select a listing type"
            if (!category) return "Please select a category"
            if (!subcategory) return "Please select a subcategory"
            if (!listingTitle) return "Please enter a listing title"
            if (!description) return "Please enter a listing description"
        }

        // Step 2: Location (only for retainers)
        if (isRetainer && activeStep === 2) {
            if (!address) return "Please enter an address"
        }

        // Pricing Step
        if (activeStep === (isRetainer ? 3 : 2)) {
            if (isRetainer) {
                // For retainers, validate at least 1 variation
                if (variations.length === 0) {
                    return "Please add at least one price variation"
                }
                // Validate first variation has required fields
                const firstVariation = variations[0]
                if (!firstVariation.name) {
                    return "Please enter a variation name"
                }
                if (!firstVariation.price || parseFloat(firstVariation.price) <= 0) {
                    return "Please enter a valid price for the variation"
                }
            } else {
                // For non-retainers, validate price
                if (!pricePerSession || parseFloat(pricePerSession) <= 0) {
                    return "Please enter a valid price"
                }
            }
        }

        // Availability Step
        if (activeStep === (isRetainer ? 4 : 3)) {
            if (!defaultSchedule || !defaultSchedule.schedules) {
                return "Please set a default schedule"
            }
            // Check if at least one day is enabled
            const hasEnabledDay = defaultSchedule.schedules.some(
                (schedule: any) => schedule.enabled && schedule.timeSlots.length > 0
            )
            if (!hasEnabledDay) {
                return "Please enable at least one day in your schedule"
            }
        }

        // Photos Step
        if (activeStep === (isRetainer ? 5 : 4)) {
            if (photos.length === 0) {
                return "Please upload at least one photo"
            }
        }

        return null // No validation errors
    }

    // Dynamic steps based on listing type
    const steps: Step[] = useMemo(() => {
        const baseSteps: Step[] = [
            {
                id: 1,
                title: "Details",
                description: "Add information such as; Listing Type & Category.",
                icon: <FileText className="w-5 h-5" />,
            },
        ]

        // Add Location step for retainer types
        if (isRetainer) {
            baseSteps.push({
                id: 2,
                title: "Location",
                description: "Add your location details.",
                icon: <MapPin className="w-5 h-5" />,
            })
        }

        // Add remaining steps
        baseSteps.push(
            {
                id: isRetainer ? 3 : 2,
                title: "Pricing",
                description: "Set the pricing of your listing.",
                icon: <DollarSign className="w-5 h-5" />,
            },
            {
                id: isRetainer ? 4 : 3,
                title: "Availability",
                description: "Let customers know when you are available.",
                icon: <Calendar className="w-5 h-5" />,
            },
            {
                id: isRetainer ? 5 : 4,
                title: "Photos",
                description: "Add additional photos.",
                icon: <Images className="w-5 h-5" />,
            },
            // {
            //     id: isRetainer ? 5 : 4,
            //     title: "Links",
            //     description: "Add additional listing details.",
            //     icon: <FileText className="w-5 h-5" />,
            // }
        )

        return baseSteps
    }, [isRetainer])

    const handleNext = async () => {
        if (isLoading) return

        // Validate current step before proceeding
        const validationError = validateCurrentStep()
        if (validationError) {
            toast.error(validationError)
            return
        }

        setIsLoading(true)
        try {
            // Step 1: Create draft listing (only if not editing)
            if (activeStep === 1 && !listingId) {
                // Use user-provided title or generate from listing type and category
                const title = listingTitle || `${listingType} - ${category}`
                
                const publicData = buildPublicData({
                    listingType,
                    category,
                    subcategory,
                    videoUrl,
                })

                const result = await createDraftListing({
                    title,
                    description: description || undefined,
                    publicData,
                })
                console.log("Public data:", publicData, 'listingType', listingType) 
                setListingId(result.data.id.uuid)
                console.log("Draft listing created:", result.data.id.uuid)
            }
            // Update listing - either from step 1 when editing, or subsequent steps
            else if (listingId && activeStep === 1) {
                // Update basic details when editing
                const title = listingTitle || `${listingType} - ${category}`
                const updateParams: any = {
                    id: listingId,
                    title,
                    description: description || undefined,
                    publicData: buildPublicData({
                        listingType,
                        category,
                        subcategory,
                        videoUrl,
                    })
                }
                await updateListing(updateParams)
                console.log("Listing details updated")
            }
            // Update listing for subsequent steps
            else if (listingId) {
                const updateParams: any = {
                    id: listingId,
                }

                // Step 2 (Location for retainers): Update location
                if (isRetainer && activeStep === 2) {
                    if (selectedFeature?.center) {
                        const [lng, lat] = selectedFeature.center
                        updateParams.geolocation = { lat, lng }
                    }

                    const publicData = buildPublicData({
                        listingType,
                        category,
                        subcategory,
                        videoUrl,
                        address,
                        aptSuite,
                    })
                    updateParams.publicData = publicData
                }
                // Pricing Step
                else if (activeStep === (isRetainer ? 3 : 2)) {
                    // Convert price to cents (minor unit)
                    const priceAmount = pricePerSession
                        ? Math.round(parseFloat(pricePerSession) * 100)
                        : undefined

                    if (priceAmount) {
                        updateParams.price = {
                            amount: priceAmount,
                            currency: "GBP",
                        }
                    }

                    const publicData = buildPublicData({
                        listingType,
                        category,
                        subcategory,
                        videoUrl,
                        address,
                        aptSuite,
                        pricePerSession,
                        sessionHours,
                        sessionMinutes,
                        bookingStartInterval,
                        variations,
                    })
                    updateParams.publicData = publicData
                }
                // Availability Step
                else if (activeStep === (isRetainer ? 4 : 3)) {
                    if (defaultSchedule?.schedules && defaultSchedule?.timezone) {
                        updateParams.availabilityPlan = convertScheduleToAvailabilityPlan(
                            defaultSchedule.schedules,
                            defaultSchedule.timezone,
                            listingType,
                            defaultSchedule.seats
                        )
                        console.log("Availability plan:", updateParams.availabilityPlan)
                    }
                }
                // Photos Step
                else if (activeStep === (isRetainer ? 5 : 4)) {
                    if (photos.length > 0) {
                        const imageIds: string[] = []
                        
                        // Handle both new and existing images
                        for (const photo of photos) {
                            if (photo.file) {
                                // Upload new images
                                const result = await uploadImage(photo.file)
                                imageIds.push(result.data.id.uuid)
                            } else if (photo.id) {
                                // Keep existing images
                                imageIds.push(photo.id)
                            }
                        }
                        
                        if (imageIds.length > 0) {
                            updateParams.images = imageIds
                        }
                    }
                }

                await updateListing(updateParams)
                console.log("Listing updated")
            }

            // Move to next step
            if (activeStep < steps.length) {
                setActiveStep(activeStep + 1)
            }
        } catch (error) {
            console.error("Error saving listing:", error)
            toast.error("Failed to save listing. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const handlePublish = async () => {
        if (!listingId || isLoading) return
        await handleNext()
        setIsLoading(true)
        try {
            await publishDraftListing(listingId)
            toast.success("Listing published successfully!")
            // Redirect to listings page or dashboard
            window.location.href = "/my-listings"
        } catch (error) {
            console.error("Error publishing listing:", error)
            toast.error("Failed to publish listing. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleBack = () => {
        if (activeStep > 1) {
            setActiveStep(activeStep - 1)
        }
    }

    const handleAddressChange = (value: string, feature?: MapboxFeature) => {
        setAddress(value)
        setSelectedFeature(feature || null)
    }

    // Show loading state while fetching existing listing
    if (isFetchingListing) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="flex flex-col items-center gap-4">
                    <div className="text-2xl font-bold">Loading listing data...</div>
                    <div className="text-lg text-muted-foreground">Please wait</div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex p-10">
            <StepperSidebar steps={steps} activeStep={activeStep} />
            
            {/* Main Content Area */}
            <div className="flex-1 flex flex-col justify-between px-30 4xl:p-30">
                <main>
                    {/* Step 1: Details */}
                    {activeStep === 1 && (
                        <StepDetails
                            listingType={listingType}
                            category={category}
                            subcategory={subcategory}
                            listingTitle={listingTitle}
                            description={description}
                            videoUrl={videoUrl}
                            onListingTypeChange={setListingType}
                            onCategoryChange={setCategory}
                            onSubcategoryChange={setSubcategory}
                            onListingTitleChange={setListingTitle}
                            onDescriptionChange={setDescription}
                            onVideoUrlChange={setVideoUrl}
                        />
                    )}

                    {/* Step 2: Location (only for retainer types) */}
                    {isRetainer && activeStep === 2 && (
                        <StepLocation
                            address={address}
                            aptSuite={aptSuite}
                            onAddressChange={handleAddressChange}
                            onAptSuiteChange={setAptSuite}
                        />
                    )}

                    {/* Pricing Step */}
                    {activeStep === (isRetainer ? 3 : 2) && (
                        <StepPricing
                            listingType={listingType}
                            pricePerSession={pricePerSession}
                            sessionHours={sessionHours}
                            sessionMinutes={sessionMinutes}
                            bookingStartInterval={bookingStartInterval}
                            variations={variations}
                            onPricePerSessionChange={setPricePerSession}
                            onSessionHoursChange={setSessionHours}
                            onSessionMinutesChange={setSessionMinutes}
                            onBookingStartIntervalChange={setBookingStartInterval}
                            onVariationsChange={setVariations}
                        />
                    )}

                    {/* Availability Step */}
                    {activeStep === (isRetainer ? 4 : 3) && (
                        <StepAvailability
                            defaultSchedule={defaultSchedule}
                            onDefaultScheduleChange={setDefaultSchedule}
                            listingId={listingId}
                            listingType={listingType}
                        />
                    )}

                    {/* Photos Step */}
                    {activeStep === (isRetainer ? 5 : 4) && (
                        <StepPhotos
                            photos={photos}
                            onPhotosChange={setPhotos}
                        />
                    )}
                </main>

                {/* Navigation & Progress */}
                <StepNavigation
                    currentStep={activeStep}
                    totalSteps={steps.length}
                    onBack={handleBack}
                    onNext={handleNext}
                    onPublish={handlePublish}
                    canGoBack={activeStep > 1}
                    canGoNext={true}
                    isLastStep={activeStep === steps.length}
                    isLoading={isLoading}
                />
            </div>
        </div>
    )
}

export default function PostListingPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <div className="flex flex-col items-center gap-4">
                    <div className="text-2xl font-bold">Loading...</div>
                    <div className="text-lg text-muted-foreground">Please wait</div>
                </div>
            </div>
        }>
            <PostListingContent />
        </Suspense>
    )
}