"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"

interface TimeSlot {
  start: string
  end: string
}

interface DaySchedule {
  day: string
  date: string
  timeSlots: TimeSlot[]
}

interface WeeklyScheduleDisplayProps {
  schedules: DaySchedule[]
  onAddException?: () => void
  onWeekChange?: (direction: "prev" | "next") => void
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// Helper to format date range for header
const getWeekRangeText = (schedules: DaySchedule[]): string => {
  if (schedules.length === 0) return ""
  
  const firstDate = new Date(schedules[0].date)
  const lastDate = new Date(schedules[schedules.length - 1].date)
  
  const startDay = firstDate.getDate()
  const endDay = lastDate.getDate()
  const month = MONTHS[firstDate.getMonth()]
  const year = firstDate.getFullYear()
  
  return `${startDay}-${endDay} ${month} ${year}`
}

export const WeeklyScheduleDisplay = ({
  schedules,
  onAddException,
  onWeekChange,
}: WeeklyScheduleDisplayProps) => {
  const [showDropdown, setShowDropdown] = useState(false)
  const weekRangeText = getWeekRangeText(schedules)
  
  // Check if there's at least one schedule set
  const hasAnySchedule = schedules.some(day => day.timeSlots.length > 0)

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header with Date Range and Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-2xl font-medium text-muted-foreground">
            Schedule for {weekRangeText}
          </h3>
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className="p-2 hover:bg-muted rounded-md transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Week Navigation */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onWeekChange?.("prev")}
            className="p-3 border border-input rounded-md hover:bg-muted transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => onWeekChange?.("next")}
            className="p-3 border border-input rounded-md hover:bg-muted transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Weekly Schedule List */}
      <div className="border border-border/50 rounded-lg divide-y divide-border/50">
        {schedules.map((daySchedule, index) => {
          const hasSlots = daySchedule.timeSlots.length > 0
          const dateObj = new Date(daySchedule.date)
          const dayNumber = dateObj.getDate()
          const monthName = MONTHS[dateObj.getMonth()]

          return (
            <div
              key={index}
              className="flex items-start gap-8 p-6 bg-background hover:bg-muted/30 transition-colors"
            >
              {/* Left: Day and Date */}
              <div className="min-w-36">
                <p className="text-base font-bold text-foreground">
                  {daySchedule.day}
                </p>
                <p className="text-sm text-muted-foreground">
                  {dayNumber} {monthName}
                </p>
              </div>

              {/* Right: Time Slots or Not Available */}
              <div className="flex-1 flex flex-col gap-2">
                {hasSlots ? (
                  daySchedule.timeSlots.map((slot, slotIndex) => (
                    <div key={slotIndex} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                      <span className="text-base text-foreground">
                        {slot.start} - {slot.end}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-destructive shrink-0" />
                    <span className="text-base text-muted-foreground">
                      Not available
                    </span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Add Exception Button - Only show if there's at least one schedule */}
      {hasAnySchedule && (
        <button
          type="button"
          onClick={onAddException}
          className="flex items-center gap-2 text-lg font-bold text-foreground hover:text-primary transition-colors"
        >
          <Plus className="w-3 h-3" />
          <span>Add exception</span>
        </button>
      )}
    </div>
  )
}

