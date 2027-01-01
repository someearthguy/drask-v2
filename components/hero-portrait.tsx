import Image from "next/image"

import { profilePhoto } from "@/lib/content"

export function HeroPortrait({ alt }: { alt: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-2 shadow-[0_28px_70px_-32px_color-mix(in_srgb,var(--color-teal)_60%,transparent)]">
      <div className="overflow-hidden rounded-lg bg-surface">
        <Image
          src={profilePhoto.src}
          alt={alt}
          width={profilePhoto.width}
          height={profilePhoto.height}
          priority
          sizes="(min-width: 768px) 420px, (min-width: 640px) 360px, 300px"
          className="h-auto w-full"
        />
      </div>
    </div>
  )
}
