"use client"

import Image from "next/image"
import Link from "next/link"
import { Check, ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"

export interface Step {
  id: number
  title: string
  description?: string
  icon: React.ReactNode
  completed?: boolean
}

interface StepperSidebarProps {
  steps: Step[]
  activeStep: number
}

export const StepperSidebar = ({ steps, activeStep }: StepperSidebarProps) => {
  return (
    <aside className="w-100 bg-muted flex flex-col" style={{ height: 'calc(100vh - 50px)' }}>
      {/* Logo Section */}
      <div className="flex justify-center items-center py-8 bg-foreground">
        <Image
          src="/images/logos/LoveMyFashion-white.png"
          alt="LoveMy Fashion"
          width={140}
          height={35}
          className="w-auto h-auto max-w-full"
          priority
        />
      </div>

      {/* Steps List */}
      <nav className="px-8 pt-6">
        <ul className="flex flex-col">
          {steps.map((step, index) => {
            const isActive = activeStep === step.id
            const isCompleted = step.completed || activeStep > step.id
            const isPending = activeStep < step.id

            return (
              <li key={step.id}>
                <div
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-lg transition-all duration-200"
                  )}
                >
                  {/* Step Icon/Number */}
                  <div
                    className={cn(
                      "flex items-center justify-center w-10 h-10 rounded-lg shrink-0 transition-all duration-200",
                      (isActive || isCompleted) && "bg-primary text-background",
                      (!isActive && !isCompleted) && "border-2 border-muted-foreground/30 text-muted-foreground"
                    )}
                  >
                      <span className="text-sm font-bold">{step.icon}</span>

                  </div>

                  {/* Step Title & Description */}
                  <div className="flex flex-col">
                    <span
                      className={cn(
                        "text-base font-semibold transition-all duration-200"
                      )}
                    >
                      {step.title}
                    </span>
                    {step.description && (
                      <span
                        className={cn(
                          "text-sm transition-all duration-200 text-muted-foreground",
                        )}
                      >
                        {step.description}
                      </span>
                    )}
                  </div>
                </div>

                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="flex justify-start pl-9 py-1">
                    <div
                      className={cn(
                        "w-0.5 h-6 transition-all duration-200",
                        isCompleted ? "bg-primary" : "bg-muted-foreground/30"
                      )}
                    />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer - Back to Home */}
      <div className="px-8 py-6 mt-auto ">
        <Link
          href="/"
          className="flex items-center gap-2 text-foreground hover:text-primary transition-colors duration-200"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-base font-semibold">Back to Home</span>
        </Link>
      </div>
    </aside>
  )
}
