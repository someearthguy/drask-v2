"use client"

import { useLocale } from "@/components/locale-provider"
import { cn } from "@/lib/utils"

/* Each option is named in its own language, as language switchers should be. */
const OPTIONS = [
  { value: "en", short: "EN", label: "English" },
  { value: "hi", short: "हिं", label: "हिंदी" },
] as const

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale()

  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-background p-0.5",
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const active = locale === option.value
        return (
          <button
            key={option.value}
            type="button"
            lang={option.value}
            aria-label={option.label}
            aria-pressed={active}
            onClick={() => setLocale(option.value)}
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full text-sm font-semibold transition-colors md:size-10 xl:size-9",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-surface hover:text-foreground",
            )}
          >
            {option.short}
          </button>
        )
      })}
    </div>
  )
}
