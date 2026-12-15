import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all duration-300 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        brand:
          "bg-primary text-primary-foreground shadow-[var(--shadow-brand)] hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0",
        glass:
          "border-[var(--glass-border)] bg-[var(--surface-glass)] text-foreground backdrop-blur-xl shadow-[inset_0_1px_0_var(--glass-highlight)] hover:border-foreground/25 hover:-translate-y-0.5 active:translate-y-0",
        outline:
          "border-border bg-transparent text-foreground hover:bg-muted hover:border-foreground/30",
        secondary:
          "bg-secondary text-secondary-foreground hover:brightness-95",
        ghost:
          "text-foreground/80 hover:bg-muted hover:text-foreground",
        link: "rounded-none text-primary underline-offset-4 hover:underline",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:ring-destructive/30",
        default:
          "bg-primary text-primary-foreground hover:brightness-110",
      },
      size: {
        default: "h-10 px-5 text-[13px]",
        xs: "h-7 gap-1 rounded-full px-3 text-xs",
        sm: "h-9 gap-1.5 px-4 text-[13px]",
        lg: "h-12 px-6 text-sm",
        xl: "h-14 px-8 text-[15px]",
        icon: "size-10",
        "icon-sm": "size-9",
        "icon-xs": "size-7 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "brand",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "brand",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
