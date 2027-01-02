import { PublicationsList } from "@/components/publications-list"
import { publications } from "@/lib/content"
import type { Dictionary } from "@/lib/translations"

export function PublicationsSection({ t }: { t: Dictionary }) {
  return (
    <section id="publications" className="scroll-mt-24 border-b border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-[-0.022em] text-foreground md:text-4xl">
            {t.publications.heading}
          </h2>
          <p className="mt-3 text-pretty text-lg text-muted-foreground">
            {t.publications.intro}
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-4xl md:mt-12">
          <PublicationsList items={publications} />
        </div>
      </div>
    </section>
  )
}
