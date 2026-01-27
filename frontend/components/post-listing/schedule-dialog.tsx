"use client"

import { useState, useEffect, useMemo } from "react"
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface TimeSlot {
  id: string
  start: string
  end: string
}

export interface DaySchedule {
  day: string
  enabled: boolean
  timeSlots: TimeSlot[]
}

interface ScheduleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave?: (schedules: DaySchedule[], timezone: string, seats: number) => void
  initialSchedules?: DaySchedule[]
  initialTimezone?: string
  initialSeats?: number
  listingType?: string
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

// Generate 24-hour time options (00:00 to 23:00)
const generateTimeOptions = () => {
  const times: string[] = []
  for (let hour = 0; hour < 24; hour++) {
    times.push(`${hour.toString().padStart(2, '0')}:00`)
  }
  return times
}

const ALL_TIME_OPTIONS = generateTimeOptions()

// Helper function to convert time string to minutes for comparison
const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

// Helper function to format timezone for display
const formatTimezone = (tz: string) => {
  try {
    const now = new Date()
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      timeZoneName: 'short',
    })
    const parts = formatter.formatToParts(now)
    const timezoneName = parts.find(part => part.type === 'timeZoneName')?.value || ''
    
    // Format: "Europe/London (GMT)"
    return `${tz.replace(/_/g, ' ')} (${timezoneName})`
  } catch {
    return tz.replace(/_/g, ' ')
  }
}

export const ScheduleDialog = ({ 
  open, 
  onOpenChange, 
  onSave,
  initialSchedules,
  initialTimezone,
  initialSeats,
  listingType
}: ScheduleDialogProps) => {
  
  const handleContinue = () => {
    const seatsValue =
      listingType === "per_person"
        ? Math.max(1, Number.parseInt(seatsInput, 10) || 1)
        : 1
    // Save the schedule data
    if (onSave) {
      onSave(schedules, timezone, seatsValue)
    }
    onOpenChange(false)
  }
  // Get all available timezones using Intl API
  const availableTimezones = useMemo(() => {
    try {
      return Intl.supportedValuesOf('timeZone')
    } catch {
      // Fallback for older browsers
      return [
        'Europe/London',
        'America/New_York',
        'America/Los_Angeles',
        'Europe/Paris',
        'Asia/Tokyo',
        'Australia/Sydney',
      ]
    }
  }, [])

  // Get user's current timezone as default
  const defaultTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone
    } catch {
      return 'Europe/London'
    }
  }, [])

  const [timezone, setTimezone] = useState(initialTimezone || defaultTimezone)
  const [seatsInput, setSeatsInput] = useState(
    String(Math.max(1, Number(initialSeats) || 1))
  )
  const [schedules, setSchedules] = useState<DaySchedule[]>(
    initialSchedules || DAYS.map((day) => ({
      day,
      enabled: false,
      timeSlots: [],
    }))
  )

  // Update schedules when initialSchedules prop changes
  useEffect(() => {
    if (initialSchedules && initialSchedules.length > 0) {
      console.log("ScheduleDialog received initial schedules:", initialSchedules)
      setSchedules(initialSchedules)
    }
  }, [initialSchedules])

  // Update timezone when initialTimezone prop changes
  useEffect(() => {
    if (initialTimezone) {
      setTimezone(initialTimezone)
    }
  }, [initialTimezone])

  useEffect(() => {
    if (typeof initialSeats === "number" && !Number.isNaN(initialSeats)) {
      setSeatsInput(String(Math.max(1, initialSeats)))
    }
  }, [initialSeats])

  const toggleDay = (dayIndex: number) => {
    const newSchedules = [...schedules]
    newSchedules[dayIndex].enabled = !newSchedules[dayIndex].enabled
    
    // Add a default time slot when enabling a day
    if (newSchedules[dayIndex].enabled && newSchedules[dayIndex].timeSlots.length === 0) {
      newSchedules[dayIndex].timeSlots = [{
        id: crypto.randomUUID(),
        start: "",
        end: "",
      }]
    }
    
    setSchedules(newSchedules)
  }

  const addTimeSlot = (dayIndex: number) => {
    const newSchedules = [...schedules]
    newSchedules[dayIndex].timeSlots.push({
      id: crypto.randomUUID(),
      start: "",
      end: "",
    })
    setSchedules(newSchedules)
  }

  const removeTimeSlot = (dayIndex: number, slotId: string) => {
    const newSchedules = [...schedules]
    newSchedules[dayIndex].timeSlots = newSchedules[dayIndex].timeSlots.filter(
      (slot) => slot.id !== slotId
    )
    setSchedules(newSchedules)
  }

  const updateTimeSlot = (
    dayIndex: number,
    slotId: string,
    field: "start" | "end",
    value: string
  ) => {
    const newSchedules = [...schedules]
    const slot = newSchedules[dayIndex].timeSlots.find((s) => s.id === slotId)
    if (slot) {
      slot[field] = value
      // If updating start time and it's >= end time, clear end time
      if (field === "start" && slot.end && timeToMinutes(value) >= timeToMinutes(slot.end)) {
        slot.end = ""
      }
      setSchedules(newSchedules)
    }
  }

  // Get available end times based on selected start time (must be at least 1 hour after)
  const getAvailableEndTimes = (startTime: string): string[] => {
    if (!startTime) return ALL_TIME_OPTIONS
    const startMinutes = timeToMinutes(startTime)
    return ALL_TIME_OPTIONS.filter(time => timeToMinutes(time) > startMinutes)
  }

  // Check if a time range overlaps with existing slots
  const hasTimeOverlap = (
    dayIndex: number,
    currentSlotId: string,
    startTime: string,
    endTime: string
  ): boolean => {
    if (!startTime || !endTime) return false
    
    const currentStart = timeToMinutes(startTime)
    const currentEnd = timeToMinutes(endTime)
    
    return schedules[dayIndex].timeSlots.some(slot => {
      if (slot.id === currentSlotId || !slot.start || !slot.end) return false
      
      const slotStart = timeToMinutes(slot.start)
      const slotEnd = timeToMinutes(slot.end)
      
      // Check for overlap: new slot starts before existing ends AND new slot ends after existing starts
      return currentStart < slotEnd && currentEnd > slotStart
    })
  }

  // Get available start times that don't overlap with existing slots
  const getAvailableStartTimes = (dayIndex: number, currentSlotId: string): string[] => {
    const existingSlots = schedules[dayIndex].timeSlots.filter(
      slot => slot.id !== currentSlotId && slot.start && slot.end
    )
    
    if (existingSlots.length === 0) return ALL_TIME_OPTIONS
    
    return ALL_TIME_OPTIONS.filter(startTime => {
      // Check if this start time would allow at least one valid end time
      const possibleEndTimes = getAvailableEndTimes(startTime)
      return possibleEndTimes.some(endTime => 
        !hasTimeOverlap(dayIndex, currentSlotId, startTime, endTime)
      )
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-250 max-h-[95vh] overflow-hidden flex flex-col p-0">
        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <h2 className="text-[2.4rem] font-bold leading-tight">
            <span className="text-foreground">Edit Default Schedule for</span>
            <br />
            <span className="text-primary">New Schedule</span>
          </h2>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6">
          <div className="flex flex-col gap-12 w-full pb-6">
          {/* Timezone Selector */}
          <Field>
            <FieldLabel className="text-lg font-medium">
              Select a Time Zone
            </FieldLabel>
            <Select value={timezone} onValueChange={setTimezone}>
              <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem]">
                <SelectValue placeholder="Select timezone..." />
              </SelectTrigger>
              <SelectContent className="max-h-80">
                {availableTimezones.map((tz) => (
                  <SelectItem key={tz} value={tz}>
                    {formatTimezone(tz)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          {listingType === "per_person" && (
            <Field>
              <FieldLabel className="text-lg font-medium">
                Number of seats
              </FieldLabel>
              <Input
                type="number"
                min={1}
                value={seatsInput}
                onChange={(e) => setSeatsInput(e.target.value)}
                className="h-15 px-6 text-lg font-medium rounded-[0.625rem]"
              />
            </Field>
          )}

          {/* Weekly Schedule */}
          <div className="flex flex-col gap-2.5">
            <p className="text-lg font-medium text-foreground">
              Weekly Default Schedule
            </p>

            {/* Days List */}
            <div className="flex flex-col gap-2.5">
              {schedules.map((schedule, dayIndex) => (
                <div
                  key={schedule.day}
                  className={cn(
                    "border border-input rounded-[0.625rem] transition-all p-6",
                    schedule.enabled ? "bg-muted/50" : "bg-background"
                  )}
                >
                  <div className="flex items-start gap-8">
                    {/* Left: Day Checkbox */}
                    <div className="flex items-center gap-3">
                      <Checkbox
                        variant="green"
                        checked={schedule.enabled}
                        onCheckedChange={() => toggleDay(dayIndex)}
                        className="size-4.5"
                      />
                      <span className="text-sm font-bold text-foreground">
                        {schedule.day}
                      </span>
                    </div>

                    {/* Right: Time Selection (Column Layout) */}
                    {schedule.enabled && (
                      <div className="flex-1 flex flex-col gap-2.5">
                        {/* Select Time Label */}
                        <p className="text-sm font-bold text-foreground">
                          Select Time
                        </p>

                        {/* Time Slots */}
                        {schedule.timeSlots.map((slot, slotIndex) => (
                          <div key={slot.id} className="flex flex-col gap-2.5">
                            {/* Time Inputs Row */}
                            <div className="flex items-center gap-4">
                              <Select
                                value={slot.start}
                                onValueChange={(value) =>
                                  updateTimeSlot(dayIndex, slot.id, "start", value)
                                }
                              >
                                <SelectTrigger className="h-10 px-3.5 text-sm font-medium rounded-[0.3125rem] w-50">
                                  <SelectValue placeholder="Start" />
                                </SelectTrigger>
                                <SelectContent className="max-h-80">
                                  {getAvailableStartTimes(dayIndex, slot.id).map(time => (
                                    <SelectItem key={time} value={time}>
                                      {time}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <span className="text-sm text-muted-foreground">—</span>

                              <Select
                                value={slot.end}
                                onValueChange={(value) =>
                                  updateTimeSlot(dayIndex, slot.id, "end", value)
                                }
                                disabled={!slot.start}
                              >
                                <SelectTrigger className="h-10 px-3.5 text-base font-medium rounded-[0.3125rem] w-50">
                                  <SelectValue placeholder="End" />
                                </SelectTrigger>
                                <SelectContent className="max-h-80">
                                  {getAvailableEndTimes(slot.start).filter(endTime => {
                                    // Filter out end times that would create overlaps
                                    return !hasTimeOverlap(dayIndex, slot.id, slot.start, endTime)
                                  }).map(time => (
                                    <SelectItem key={time} value={time}>
                                      {time}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => removeTimeSlot(dayIndex, slot.id)}
                              className="flex items-center gap-2 text-xs font-bold text-foreground hover:text-destructive transition-colors self-start"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>

                            {/* Divider (except for last slot) */}
                            {slotIndex < schedule.timeSlots.length - 1 && (
                              <div className="h-px bg-border w-full" />
                            )}
                          </div>
                        ))}

                        {/* Divider before Add button */}
                        {schedule.timeSlots.length > 0 && (
                          <div className="h-px bg-border w-full" />
                        )}

                        {/* Add Another Schedule */}
                        <button
                          type="button"
                          onClick={() => addTimeSlot(dayIndex)}
                          className="flex items-center gap-2 py-1 text-sm font-bold text-foreground hover:text-primary transition-colors self-start"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          <span>Add another schedule</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          </div>
        </div>

        {/* Footer with Continue Button */}
        <div className="px-6 py-10 border-t border-border flex justify-start">
          <Button
            variant="primary"
            onClick={handleContinue}
            className="min-w-32"
          >
            Continue
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

