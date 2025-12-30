"use client"

import { StepperSidebar, Step, StepNavigation, StepDetails, StepLocation, StepPricing, StepAvailability } from "@/components/post-listing"
import type { PriceVariation } from "@/components/post-listing"
import type { MapboxFeature } from "@/lib/geocode"
import { FileText, Images, DollarSign, Calendar, MapPin } from "lucide-react"
import { useState, useEffect, useMemo } from "react"

export default function PostListingPage() {
    const [activeStep, setActiveStep] = useState(1)
    
    // Form state
    const [listingType, setListingType] = useState("")
    const [category, setCategory] = useState("")
    const [subcategory, setSubcategory] = useState("")
    const [description, setDescription] = useState("")
    const [address, setAddress] = useState("")
    const [aptSuite, setAptSuite] = useState("")
    const [pricePerSession, setPricePerSession] = useState("")
    const [sessionHours, setSessionHours] = useState("1")
    const [sessionMinutes, setSessionMinutes] = useState("0")
    const [bookingStartInterval, setBookingStartInterval] = useState("every-hour")
    const [variations, setVariations] = useState<PriceVariation[]>([])
    const [defaultSchedule, setDefaultSchedule] = useState<any>(null)

    const isRetainer = listingType === "weekly" || listingType === "monthly"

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
            }
        )

        return baseSteps
    }, [isRetainer])

    const handleNext = () => {
        if (activeStep < steps.length) {
            setActiveStep(activeStep + 1)
        }
    }

    const handleBack = () => {
        if (activeStep > 1) {
            setActiveStep(activeStep - 1)
        }
    }

    const handleAddressChange = (value: string, feature?: MapboxFeature) => {
        setAddress(value)
        // You can store feature data if needed
        console.log("Selected location:", feature)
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
                            description={description}
                            onListingTypeChange={setListingType}
                            onCategoryChange={setCategory}
                            onSubcategoryChange={setSubcategory}
                            onDescriptionChange={setDescription}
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
                        />
                    )}

                    {/* Photos Step */}
                    {activeStep === (isRetainer ? 5 : 4) && (
                        <div>
                            <h1 className="text-6xl font-bold text-foreground mb-17">Photos</h1>
                            <p className="text-muted-foreground">Photo upload will be implemented next.</p>
                        </div>
                    )}
                </main>

                {/* Navigation & Progress */}
                <StepNavigation
                    currentStep={activeStep}
                    totalSteps={steps.length}
                    onBack={handleBack}
                    onNext={handleNext}
                    canGoBack={activeStep > 1}
                    canGoNext={true}
                    isLastStep={activeStep === steps.length}
                />
            </div>
        </div>
    )
}