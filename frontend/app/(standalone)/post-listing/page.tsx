"use client"

import { StepperSidebar, Step, StepNavigation, StepDetails, StepPricing, StepAvailability } from "@/components/post-listing"
import { FileText, Images, DollarSign, Calendar, Link2, CheckCircle } from "lucide-react"
import { useState } from "react"

export default function PostListingPage() {
    const [activeStep, setActiveStep] = useState(1)
    
    // Form state
    const [listingType, setListingType] = useState("")
    const [category, setCategory] = useState("")
    const [subcategory, setSubcategory] = useState("")
    const [description, setDescription] = useState("")
    const [pricePerHour, setPricePerHour] = useState("")
    const [defaultSchedule, setDefaultSchedule] = useState<any>(null)

    const steps: Step[] = [
        {
            id: 1,
            title: "Details",
            description: "Add information such as; Listing Type & Category.",
            icon: <FileText className="w-5 h-5" />,
        },
        {
            id: 2,
            title: "Pricing",
            description: "Set the pricing of your listing.",
            icon: <DollarSign className="w-5 h-5" />,
        },
        {
            id: 3,
            title: "Availability",
            description: "Let customers know when you are available.",
            icon: <Calendar className="w-5 h-5" />,
        },
        {
            id: 4,
            title: "Photos",
            description: "Add additional photos.",
            icon: <Images className="w-5 h-5" />,
        },
        {
            id: 5,
            title: "Links",
            description: "Add additional links.",
            icon: <Link2 className="w-5 h-5" />,
        },
    ]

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

                    {/* Step 2: Pricing */}
                    {activeStep === 2 && (
                        <StepPricing
                            pricePerHour={pricePerHour}
                            onPricePerHourChange={setPricePerHour}
                        />
                    )}

                    {/* Step 3: Availability */}
                    {activeStep === 3 && (
                        <StepAvailability
                            defaultSchedule={defaultSchedule}
                            onDefaultScheduleChange={setDefaultSchedule}
                        />
                    )}

                    {/* Step 4: Photos */}
                    {activeStep === 4 && (
                        <div>
                            <h1 className="text-6xl font-bold text-foreground mb-17">Photos</h1>
                            <p className="text-muted-foreground">Photo upload will be implemented next.</p>
                        </div>
                    )}

                    {/* Step 5: Links */}
                    {activeStep === 5 && (
                        <div>
                            <h1 className="text-6xl font-bold text-foreground mb-17">Links</h1>
                            <p className="text-muted-foreground">Links form will be implemented next.</p>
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