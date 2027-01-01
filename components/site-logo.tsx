import Image from "next/image"

import { cn } from "@/lib/utils"

/** Brand mark on a light plate so the navy strokes stay legible in dark mode. */
export function SiteLogo({
  className,
  priority = false,
}: {
  className?: string
  priority?: boolean
}) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-xl bg-plate p-1 shadow-2xs ring-1 ring-border md:size-11",
        className,
      )}
    >
      <Image
        src="/logo.svg"
        alt=""
        width={44}
        height={44}
        priority={priority}
        className="size-full object-contain"
      />
    </span>
  )
}
