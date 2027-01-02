import type { PublicContact } from "@/lib/site-config"
import type { Dictionary } from "@/lib/translations"

export function FiguresSection({ t, contact }: { t: Dictionary; contact: PublicContact }) {
  const figures = [
    { value: t.figures.surgeries, label: t.figures.surgeriesLabel },
    {
      value: contact.experience ?? t.figures.experience,
      label: t.figures.experienceLabel,
    },
    { value: t.figures.publications, label: t.figures.publicationsLabel },
  ]

  return (
    <section aria-label={t.figures.label} className="border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8 md:py-8">
        <dl className="grid grid-flow-col auto-cols-fr gap-4 sm:gap-0 sm:divide-x sm:divide-border">
          {figures.map((figure) => (
            <div
              key={figure.label}
              className="flex flex-col gap-1 sm:px-6 sm:first:pl-0 sm:last:pr-0"
            >
              <dt className="order-2 text-pretty text-sm leading-snug text-muted-foreground md:text-base">
                {figure.label}
              </dt>
              <dd className="order-1 text-2xl leading-tight font-bold tracking-[-0.02em] text-primary md:text-4xl">
                {figure.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
