"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center border-2 border-border font-bold transition-all outline-none select-none active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_var(--border)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[4px_4px_0px_0px_var(--border)] hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground shadow-[4px_4px_0px_0px_var(--border)] hover:bg-secondary/90",
        accent:
          "bg-accent text-accent-foreground shadow-[4px_4px_0px_0px_var(--border)] hover:bg-accent/90",
        outline:
          "bg-background text-foreground shadow-[4px_4px_0px_0px_var(--border)] hover:bg-muted",
        ghost:
          "border-transparent shadow-none hover:bg-muted hover:border-border",
        destructive:
          "bg-destructive text-destructive-foreground shadow-[4px_4px_0px_0px_var(--border)] hover:bg-destructive/90",
        noShadow:
          "bg-primary text-primary-foreground hover:bg-primary/90",
      },
      size: {
        default: "h-11 px-5 py-2 text-sm rounded-lg",
        sm: "h-9 px-4 text-xs rounded-md",
        lg: "h-14 px-8 text-base rounded-lg",
        xl: "h-16 px-10 text-lg rounded-xl",
        icon: "h-11 w-11 rounded-lg",
        "icon-sm": "h-9 w-9 rounded-md",
        "icon-lg": "h-14 w-14 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> &
  VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
