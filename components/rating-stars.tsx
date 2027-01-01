import { Star } from "lucide-react"

import { cn } from "@/lib/utils"

const STARS = [0, 1, 2, 3, 4]

/** Five stars filled to a fractional rating, tinted for the deep teal panels. */
export function RatingStars({
  rating,
  label,
  size = "sm",
  className,
}: {
  rating: number
  label: string
  size?: "sm" | "lg"
  className?: string
}) {
  const percent = Math.min(100, Math.max(0, (rating / 5) * 100))
  const starClass = size === "lg" ? "size-5" : "size-4"

  return (
    <span role="img" aria-label={label} className={cn("relative inline-flex", className)}>
      <span aria-hidden="true" className="flex gap-0.5 text-panel-foreground/25">
        {STARS.map((index) => (
          <Star key={index} className={starClass} />
        ))}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 flex gap-0.5 text-accent-soft"
        style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
      >
        {STARS.map((index) => (
          <Star key={index} className={cn(starClass, "fill-current")} />
        ))}
      </span>
    </span>
  )
}
