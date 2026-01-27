"use client"

import { Plus } from "lucide-react"
import { useState, useEffect, useMemo } from "react"
import { ScheduleDialog, type DaySchedule } from "./schedule-dialog"
import { WeeklyScheduleDisplay } from "./weekly-schedule-display"
import { ExceptionDialog, type Exception } from "./exception-dialog"
import { createAvailabilityException } from "@/lib/listing-api"
import { toast } from "sonner"

interface WeeklyDisplaySchedule {
  day: string
  date: string
  timeSlots: { start: string; end: string }[]
}

interface StepAvailabilityProps {
  defaultSchedule?: any
  onDefaultScheduleChange?: (value: any) => void
  listingId?: string | null
  listingType?: string
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

// Helper to get start of current week (Monday)
const getWeekStart = (date: Date): Date => {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Adjust to Monday
  return new Date(d.setDate(diff))
}

export const StepAvailability = ({
  defaultSchedule,
  onDefaultScheduleChange,
  listingId,
  listingType,
}: StepAvailabilityProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isExceptionDialogOpen, setIsExceptionDialogOpen] = useState(false)
  const [savedSchedule, setSavedSchedule] = useState<DaySchedule[] | null>(null)
  const [savedTimezone, setSavedTimezone] = useState<string>("")
  const [seats, setSeats] = useState<number>(1)
  const [exceptions, setExceptions] = useState<Exception[]>([])
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date())

  // Initialize with defaultSchedule prop if provided
  useEffect(() => {
    if (defaultSchedule?.schedules && defaultSchedule?.timezone) {
      console.log("Initializing with default schedule:", defaultSchedule)
      setSavedSchedule(defaultSchedule.schedules)
      setSavedTimezone(defaultSchedule.timezone)
      if (typeof defaultSchedule.seats === "number") {
        setSeats(defaultSchedule.seats)
      }
    }
  }, [defaultSchedule])

  const handleSaveSchedule = (schedules: DaySchedule[], timezone: string, nextSeats: number) => {
    setSavedSchedule(schedules)
    setSavedTimezone(timezone)
    setSeats(nextSeats)
    if (onDefaultScheduleChange) {
      onDefaultScheduleChange({ schedules, timezone, seats: nextSeats })
    }
  }

  const handleSaveException = async (exception: Exception) => {
    // Only create exception if we have a listing ID
    if (!listingId) {
      toast.error("Please save your listing first before adding exceptions")
      return
    }

    try {
      // Convert exception data to API format
      const startDateTime = new Date(`${exception.startDate}T${exception.startTime}:00.000Z`)
      const endDateTime = new Date(`${exception.endDate}T${exception.endTime}:00.000Z`)
      
      // Validate dates
      if (startDateTime >= endDateTime) {
        toast.error("End date/time must be after start date/time")
        return
      }

      // Determine seats based on exception type
    const seatsValue =
      exception.type === "available"
        ? listingType === "per_person"
          ? Math.max(1, seats)
          : 1
        : 0

      // Create exception via API
      await createAvailabilityException({
        listingId,
        start: startDateTime,
        end: endDateTime,
      seats: seatsValue,
      })

      // Add to local state
      setExceptions([...exceptions, exception])
      
      toast.success(`Exception ${exception.type === "available" ? "added" : "blocked"} successfully`)
    } catch (error) {
      console.error("Error creating availability exception:", error)
      toast.error("Failed to create availability exception. Please try again.")
    }
  }

  const handleWeekChange = (direction: "prev" | "next") => {
    const newDate = new Date(currentWeekStart)
    if (direction === "prev") {
      newDate.setDate(newDate.getDate() - 7)
    } else {
      newDate.setDate(newDate.getDate() + 7)
    }
    setCurrentWeekStart(newDate)
  }

  // Generate weekly schedule display data
  const weeklyDisplayData = useMemo((): WeeklyDisplaySchedule[] => {
    const weekStart = getWeekStart(currentWeekStart)
    
    return DAYS.map((day, index) => {
      const date = new Date(weekStart)
      date.setDate(weekStart.getDate() + index)
      
      // Find matching schedule for this day
      const daySchedule = savedSchedule?.find(s => s.day === day && s.enabled)
      
      return {
        day,
        date: date.toISOString(),
        timeSlots: daySchedule?.timeSlots.map(slot => ({
          start: slot.start,
          end: slot.end,
        })) || [],
      }
    })
  }, [savedSchedule, currentWeekStart])

  return (
    <>
      <div className="flex flex-col gap-10 w-full">
        {/* Heading */}
        <h1 className="text-6xl font-bold text-foreground">Availability</h1>

        {/* Content */}
        <div className="flex flex-col gap-7 w-full">
          {/* Description */}
          <p className="text-lg font-medium text-foreground leading-relaxed max-w-265">
            When is this listing available for booking? Start by setting a default weekly schedule. After that you can adjust the availability for specific dates.
          </p>

          {/* Set/Edit Default Schedule Button */}
          <button
            type="button"
            onClick={() => setIsDialogOpen(true)}
            className="flex items-center gap-2 text-lg font-bold text-foreground hover:text-primary transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>{savedSchedule ? "Edit default schedule" : "Set default schedule"}</span>
          </button>

          {/* Weekly Schedule Display */}
          {savedSchedule && (
            <div className="pb-8">
              <WeeklyScheduleDisplay
                schedules={weeklyDisplayData}
                onWeekChange={handleWeekChange}
                onAddException={() => setIsExceptionDialogOpen(true)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Schedule Dialog */}
      <ScheduleDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSave={handleSaveSchedule}
        initialSchedules={savedSchedule || undefined}
        initialTimezone={savedTimezone || undefined}
        initialSeats={seats}
        listingType={listingType}
      />

      {/* Exception Dialog */}
      <ExceptionDialog
        open={isExceptionDialogOpen}
        onOpenChange={setIsExceptionDialogOpen}
        onSave={handleSaveException}
      />
    </>
  )
}
