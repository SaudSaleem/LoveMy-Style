"use client"

import * as React from "react"
import { Check, ChevronDown, MapPin } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { geocode, type MapboxFeature } from "@/lib/geocode"

interface LocationComboboxProps {
  value?: string
  onValueChange?: (value: string, feature?: MapboxFeature) => void
  placeholder?: string
  className?: string
}

export function LocationCombobox({
  value = "",
  onValueChange,
  placeholder = "123 Example Street",
  className,
}: LocationComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [locations, setLocations] = React.useState<MapboxFeature[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [selectedFeature, setSelectedFeature] = React.useState<MapboxFeature | null>(null)

  // Debounced search
  React.useEffect(() => {
    if (!searchQuery || searchQuery.length < 3) {
      setLocations([])
      return
    }

    const timer = setTimeout(async () => {
      setIsLoading(true)
      try {
        const response = await geocode(searchQuery)
        setLocations(response.features || [])
      } catch (error) {
        console.error("Geocoding error:", error)
        setLocations([])
      } finally {
        setIsLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleSelect = (feature: MapboxFeature) => {
    setSelectedFeature(feature)
    onValueChange?.(feature.place_name, feature)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full h-15 px-6 text-lg font-medium rounded-[0.625rem] justify-between",
            !value && "text-muted-foreground",
            className
          )}
        >
          <span className="truncate">
            {value || placeholder}
          </span>
          <ChevronDown className="ml-2 h-8 w-8 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search location..."
            value={searchQuery}
            onValueChange={setSearchQuery}
            className="h-12"
          />
          <CommandList>
            {isLoading && (
              <div className="py-6 text-center text-sm text-muted-foreground">
                Loading...
              </div>
            )}
            {!isLoading && searchQuery && locations.length === 0 && (
              <CommandEmpty>No location found.</CommandEmpty>
            )}
            {!isLoading && locations.length > 0 && (
              <CommandGroup>
                {locations.map((location) => (
                  <CommandItem
                    key={location.id}
                    value={location.place_name}
                    onSelect={() => handleSelect(location)}
                    className="cursor-pointer"
                  >
                    <MapPin className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span className="flex-1 truncate">{location.place_name}</span>
                    <Check
                      className={cn(
                        "ml-2 h-4 w-4",
                        value === location.place_name ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

