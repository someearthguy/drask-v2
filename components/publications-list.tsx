"use client"

import { useState } from "react"
import { ChevronDown, ExternalLink } from "lucide-react"

import { useLocale } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import type { Publication } from "@/lib/content"

const VISIBLE_COUNT = 3

export function PublicationsList({ items }: { items: Publication[] }) {
  const { t } = useLocale()
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? items : items.slice(0, VISIBLE_COUNT)
  const hasMore = items.length > VISIBLE_COUNT

  return (
    <div>
      <ol id="publications-list" className="divide-y divide-border border-y border-border">
        {visible.map((item) => (
          <li key={item.href} className="grid gap-1 py-5 sm:grid-cols-[4.5rem_1fr] sm:gap-6">
            <span className="text-base font-bold text-primary">{item.year}</span>
            <div>
              <h3 className="text-pretty text-lg leading-snug font-semibold text-foreground">
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm underline-offset-4 hover:text-primary hover:underline"
                >
                  {item.title}
                  <ExternalLink
                    aria-hidden="true"
                    className="ml-1.5 inline size-4 align-baseline text-muted-foreground"
                  />
                  <span className="sr-only"> {t.publications.externalHint}</span>
                </a>
              </h3>
              <p className="mt-1 text-base text-muted-foreground">{item.journal}</p>
            </div>
          </li>
        ))}
      </ol>

      {hasMore ? (
        <div className="mt-6">
          <Button
            type="button"
            variant="outline"
            aria-expanded={expanded}
            aria-controls="publications-list"
            onClick={() => setExpanded((value) => !value)}
            className="h-auto min-h-11 max-w-full px-5 py-2.5 whitespace-normal"
          >
            {expanded ? t.publications.showFewer : `${t.publications.viewAll} (${items.length})`}
            <ChevronDown
              aria-hidden="true"
              className={expanded ? "rotate-180 transition-transform" : "transition-transform"}
            />
          </Button>
        </div>
      ) : null}
    </div>
  )
}
