import Image from "next/image"

import { galleryPhotos } from "@/lib/content"
import type { Dictionary } from "@/lib/translations"

export function GallerySection({ t }: { t: Dictionary }) {
  return (
    <section id="gallery" className="scroll-mt-24 border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-[-0.022em] text-foreground md:text-4xl">
            {t.gallery.heading}
          </h2>
          <p className="mt-3 text-pretty text-lg text-muted-foreground">
            {t.gallery.intro}
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-x-4 gap-y-7 min-[400px]:grid-cols-2 sm:gap-x-6 sm:gap-y-9 md:mt-12 lg:grid-cols-3">
          {galleryPhotos.map((photo) => {
            const caption = t.gallery.captions[photo.key]
            return (
              <li key={photo.key}>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-border shadow-2xs">
                    <Image
                      src={photo.src}
                      alt={caption}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 400px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-2 text-pretty text-sm text-muted-foreground sm:mt-3 sm:text-base">
                    {caption}
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
