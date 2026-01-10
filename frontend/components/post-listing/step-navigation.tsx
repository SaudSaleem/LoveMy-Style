"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface StepNavigationProps {
  currentStep: number
  totalSteps: number
  onBack?: () => void
  onNext?: () => void
  onPublish?: () => void
  canGoBack?: boolean
  canGoNext?: boolean
  isLastStep?: boolean
  isLoading?: boolean
}

export const StepNavigation = ({
  currentStep,
  totalSteps,
  onBack,
  onNext,
  onPublish,
  canGoBack = true,
  canGoNext = true,
  isLastStep = false,
  isLoading = false,
}: StepNavigationProps) => {
  return (
    <div className="w-full">
      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4 mb-6 mt-6">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={!canGoBack || isLoading}
        >
          Back
        </Button>

        <Button
          variant="primary"
          onClick={isLastStep ? onPublish : onNext}
          disabled={!canGoNext || isLoading}
        >
          {isLoading ? "Saving..." : isLastStep ? "Publish Listing" : "Next"}
        </Button>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center gap-4 w-full">
        {Array.from({ length: totalSteps }).map((_, index) => {
          const stepNumber = index + 1
          const isActive = stepNumber === currentStep
          const isCompleted = stepNumber < currentStep

          return (
            <div
              key={stepNumber}
              className={cn(
                "h-1 flex-1 rounded-full transition-all duration-300",
                (isActive || isCompleted) ? "bg-primary" : "bg-muted-foreground/20"
              )}
            />
          )
        })}
      </div>
    </div>
  )
}
