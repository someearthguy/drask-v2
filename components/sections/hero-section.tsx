import { Phone } from "lucide-react"

import { HeroPortrait } from "@/components/hero-portrait"
import { Button } from "@/components/ui/button"
import { hospital } from "@/lib/content"
import type { PublicContact } from "@/lib/site-config"
import type { Dictionary } from "@/lib/translations"

export function HeroSection({ t, contact }: { t: Dictionary; contact: PublicContact }) {
  return (
    <section
      id="top"
      className="glow-field overflow-hidden border-b border-border bg-background"
    >
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-10 md:px-8 md:pb-24 md:pt-20">
        <div className="grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-x-14">
          <div className="min-w-0 text-center md:text-left">
            <h1 className="text-balance text-3xl leading-[1.08] font-bold tracking-[-0.022em] text-foreground sm:text-4xl md:text-5xl">
              {t.hero.headline}
            </h1>

            <p className="mt-4 text-xl font-bold md:text-2xl">
              <span className="text-gradient-accent">{t.hero.name}</span>
            </p>
            <p className="mt-1 text-base text-muted-foreground md:text-lg">
              {t.hero.qualification}
            </p>

            <p className="mx-auto mt-5 max-w-md text-pretty text-base text-muted-foreground md:mx-0 md:mt-6 md:text-lg">
              {t.hero.support}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center md:mt-8 md:justify-start">
              {contact.phone ? (
                <Button
                  asChild
                  variant="accent"
                  size="lg"
                  className="h-auto min-h-12 w-full flex-wrap px-4 py-2.5 whitespace-normal sm:w-auto sm:flex-nowrap sm:px-7"
                >
                  <a href={contact.phone.href}>
                    <Phone aria-hidden="true" />
                    <span className="whitespace-nowrap">{t.actions.callNow} ·</span>
                    <span className="whitespace-nowrap">{contact.phone.display}</span>
                  </a>
                </Button>
              ) : null}
            </div>

            <p className="mt-4 text-sm font-semibold text-foreground md:mt-6 md:text-base">
              {hospital.name} · {t.hero.city}
            </p>
          </div>

          <div className="mx-auto w-full min-w-0 max-w-[300px] sm:max-w-[360px] md:max-w-[420px]">
            <HeroPortrait alt={t.hero.portraitAlt} />
          </div>
        </div>
      </div>
    </section>
  )
}
