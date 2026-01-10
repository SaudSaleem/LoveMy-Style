"use client"

import { useState } from "react"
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
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Button } from "@/components/ui/button"
import { Calendar, Clock } from "lucide-react"

interface ExceptionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave?: (exception: Exception) => void
}

export interface Exception {
  type: "available" | "unavailable"
  startDate: string
  startTime: string
  endDate: string
  endTime: string
}

// Generate time options (00:00 to 23:00)
const generateTimeOptions = (): string[] => {
  const options: string[] = []
  for (let i = 0; i < 24; i++) {
    const hour = i.toString().padStart(2, "0")
    options.push(`${hour}:00`)
  }
  return options
}

const ALL_TIME_OPTIONS = generateTimeOptions()

export const ExceptionDialog = ({ open, onOpenChange, onSave }: ExceptionDialogProps) => {
  const [exceptionType, setExceptionType] = useState<"available" | "unavailable">("available")
  const [startDate, setStartDate] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endDate, setEndDate] = useState("")
  const [endTime, setEndTime] = useState("")

  const handleSave = () => {
    if (onSave && startDate && startTime && endDate && endTime) {
      onSave({
        type: exceptionType,
        startDate,
        startTime,
        endDate,
        endTime,
      })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-250 max-h-[95vh] overflow-hidden flex flex-col p-16">
        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <h2 className="text-[2.5rem] font-bold leading-tight text-foreground">
            Add availability Exception
          </h2>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="flex flex-col gap-12">
            {/* Radio Group - Available/Not Available */}
            <RadioGroup
              value={exceptionType}
              onValueChange={(value) => setExceptionType(value as "available" | "unavailable")}
              className="flex flex-col gap-5"
            >
              <div className="flex items-center gap-3">
                <RadioGroupItem
                  value="available"
                  id="available"
                  className="w-6 h-6"
                />
                <label
                  htmlFor="available"
                  className="text-lg font-medium text-foreground cursor-pointer"
                >
                  Available
                </label>
              </div>
              <div className="flex items-center gap-3">
                <RadioGroupItem
                  value="unavailable"
                  id="unavailable"
                  className="w-6 h-6"
                />
                <label
                  htmlFor="unavailable"
                  className="text-lg font-medium text-foreground cursor-pointer"
                >
                  Not Available
                </label>
              </div>
            </RadioGroup>

            {/* Starts Section */}
            <div className="flex flex-col gap-9">
              <h3 className="text-lg font-medium text-foreground">Starts</h3>
              <div className="flex items-center gap-8">
                {/* Start Date */}
                <Field className="flex-1">
                  <div className="relative">
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="h-15 px-6 text-lg font-medium rounded-[0.625rem] pl-14"
                    />
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                  </div>
                </Field>

                {/* Start Time */}
                <Field className="flex-1">
                  <Select value={startTime} onValueChange={setStartTime}>
                    <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem]">
                    <div className="relative">
                      {/* <Clock className="absolute left-[-10px] top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" /> */}
                      <SelectValue placeholder="Select time" className="ml-4" />
                    </div>
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_TIME_OPTIONS.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </div>

            {/* Ends Section */}
            <div className="flex flex-col gap-9">
              <h3 className="text-lg font-medium text-foreground">Ends</h3>
              <div className="flex items-center gap-8">
                {/* End Date */}
                <Field className="flex-1">
                  <div className="relative">
                    <Input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="h-15 px-6 text-lg font-medium rounded-[0.625rem] pl-14"
                    />
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                  </div>
                </Field>

                {/* End Time */}
                <Field className="flex-1">
                  <Select value={endTime} onValueChange={setEndTime}>
                    <SelectTrigger className="h-15 px-6 text-lg font-medium rounded-[0.625rem]">
                        <div className="relative">
                            {/* <Clock className="absolute left-[-10px] top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" /> */}
                            <SelectValue placeholder="Select time" className="ml-8" />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_TIME_OPTIONS.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </div>
          </div>
        </div>

        {/* Footer with Save Button */}
        <div className="px-6 py-10 border-t border-border flex justify-start">
          <Button
            variant="outline"
            onClick={handleSave}
          >
            Save exception
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

