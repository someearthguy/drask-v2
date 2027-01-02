"use client"

import { useId, useState } from "react"
import { ChevronDown } from "lucide-react"

import { education } from "@/lib/content"
import type { Dictionary } from "@/lib/translations"

export function AboutSection({ t }: { t: Dictionary }) {
  const [expanded, setExpanded] = useState(false)
  const moreId = useId()
  const [lead, ...rest] = t.about.paragraphs

  return (
    <section id="about" className="scroll-mt-24 border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <h2 className="text-balance text-center text-3xl font-bold tracking-[-0.022em] text-foreground md:text-4xl">
          {t.about.heading}
        </h2>

        <div className="mt-10 grid gap-12 md:mt-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          {/* Stretches to the height of the education list beside it on desktop. */}
          <div className="flex flex-col justify-center gap-4 rounded-lg border border-border bg-card p-6 text-card-foreground shadow-2xs md:p-8">
            <p className="text-pretty text-lg text-foreground">{lead}</p>

            <div id={moreId} className={`${expanded ? "flex" : "hidden md:flex"} flex-col gap-4`}>
              {rest.map((paragraph, index) => (
                <p key={index} className="text-pretty text-lg text-foreground">
                  {paragraph}
                </p>
              ))}
            </div>

            {rest.length > 0 ? (
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={moreId}
                onClick={() => setExpanded((open) => !open)}
                className="mt-1 inline-flex min-h-11 items-center gap-1.5 self-start text-base font-semibold text-primary underline-offset-4 hover:underline md:hidden"
              >
                {expanded ? t.about.readLess : t.about.readMore}
                <ChevronDown
                  aria-hidden="true"
                  className={`size-5 transition-transform ${expanded ? "rotate-180" : ""}`}
                />
              </button>
            ) : null}
          </div>

          <div>
            <h3 className="text-2xl font-bold tracking-tight text-foreground">
              {t.about.educationHeading}
            </h3>
            <ol className="mt-5 flex flex-col gap-3">
              {education.map((item) => (
                <li
                  key={item.degree}
                  className="rounded-lg border border-border border-l-4 border-l-primary bg-card p-5 text-card-foreground shadow-2xs"
                >
                  <p className="text-base font-semibold text-foreground">{item.degree}</p>
                  <p className="mt-0.5 text-base text-muted-foreground">{item.institution}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{item.period}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
