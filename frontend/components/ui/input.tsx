import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const inputVariants = cva(
  "w-full min-w-0 transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default: [
          "bg-background text-foreground placeholder:text-muted-foreground",
          "border border-input rounded-md",
          "h-9 px-3 py-1 text-sm font-medium",
          "shadow-xs",
          "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
          "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        ],
        transparent: [
          "bg-background/20 text-background placeholder:text-background/50",
          "border border-foreground/10 rounded-[10px]",
          "h-[3.8rem] px-6 py-4 text-lg font-medium",
          "focus-visible:ring-2 focus-visible:ring-background/40",
        ],
        glassmorphic: [
          "bg-white/20 text-white placeholder:text-white/50",
          "border border-black/10 rounded-[10px]",
          "h-12 px-4 py-3 text-base font-normal",
          "focus-visible:ring-2 focus-visible:ring-white/40",
        ],
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Input({ 
  className, 
  type, 
  variant,
  ...props 
}: React.ComponentProps<"input"> & VariantProps<typeof inputVariants>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Input, inputVariants }
