"use client"

import { Plus } from "lucide-react"
import { useState, useMemo } from "react"
import { ScheduleDialog, type DaySchedule } from "./schedule-dialog"
import { WeeklyScheduleDisplay } from "./weekly-schedule-display"
import { ExceptionDialog, type Exception } from "./exception-dialog"

interface WeeklyDisplaySchedule {
  day: string
  date: string
  timeSlots: { start: string; end: string }[]
}

interface StepAvailabilityProps {
  defaultSchedule?: any
  onDefaultScheduleChange?: (value: any) => void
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
}: StepAvailabilityProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isExceptionDialogOpen, setIsExceptionDialogOpen] = useState(false)
  const [savedSchedule, setSavedSchedule] = useState<DaySchedule[] | null>(null)
  const [savedTimezone, setSavedTimezone] = useState<string>("")
  const [exceptions, setExceptions] = useState<Exception[]>([])
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date())

  const handleSaveSchedule = (schedules: DaySchedule[], timezone: string) => {
    setSavedSchedule(schedules)
    setSavedTimezone(timezone)
    if (onDefaultScheduleChange) {
      onDefaultScheduleChange({ schedules, timezone })
    }
  }

  const handleSaveException = (exception: Exception) => {
    setExceptions([...exceptions, exception])
    // TODO: You can add logic to apply exceptions to the weekly display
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
