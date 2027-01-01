import { MapPin, Phone } from "lucide-react"

import { LazyMap } from "@/components/lazy-map"
import { Button } from "@/components/ui/button"
import { hospital } from "@/lib/content"
import { externalLinkProps } from "@/lib/contact-props"
import type { PublicContact } from "@/lib/site-config"
import type { Dictionary } from "@/lib/translations"

export function AppointmentsSection({
  t,
  contact,
}: {
  t: Dictionary
  contact: PublicContact
}) {
  return (
    <section id="appointments" className="scroll-mt-24 border-b border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-[-0.04em] text-foreground md:text-4xl">
            {t.appointments.heading}
          </h2>
          <p className="mt-3 text-pretty text-lg text-muted-foreground">
            {t.appointments.intro}
          </p>
        </div>

        <div className="mt-10 grid gap-10 md:mt-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div className="flex flex-col gap-8">
            <div>
              <h3 className="text-2xl font-bold tracking-tight text-foreground">
                {hospital.name}
              </h3>
              <p className="mt-4 text-base text-muted-foreground">
                {t.appointments.addressLabel}
              </p>
              <address className="mt-0.5 text-lg not-italic text-foreground">
                {hospital.address}
              </address>
              {contact.phone ? (
                <div className="mt-3">
                  <p className="text-base text-muted-foreground">{t.contact.doctorNumber}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-4">
                    <a
                      href={contact.phone.href}
                      className="inline-flex min-h-11 items-center rounded-full text-lg font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {contact.phone.display}
                    </a>
                    {contact.whatsapp ? (
                      <a
                        {...externalLinkProps(contact.whatsapp.href)}
                        className="inline-flex min-h-11 items-center rounded-full text-lg font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        {t.actions.whatsapp}
                        <span className="sr-only"> {contact.whatsapp.display} {t.actions.opensInNewTab}</span>
                      </a>
                    ) : null}
                  </p>
                </div>
              ) : null}
              <p className="mt-4 text-base text-muted-foreground">{t.contact.hospitalNumbers}</p>
              <div className="mt-0.5 flex flex-wrap gap-x-4">
                {hospital.phones.map((phone) => (
                  <a
                    key={phone.href}
                    href={phone.href}
                    className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full text-lg font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {phone.display}
                  </a>
                ))}
              </div>
              {hospital.email ? (
                <p className="mt-0.5">
                  <a
                    href={`mailto:${hospital.email}`}
                    className="inline-flex min-h-11 w-fit max-w-full items-center break-all rounded-full text-base font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {hospital.email}
                  </a>
                </p>
              ) : null}
              {contact.email ? (
                <p className="mt-1">
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex min-h-11 w-fit max-w-full items-center break-all rounded-full text-base text-primary underline-offset-4 hover:underline"
                  >
                    {contact.email}
                  </a>
                </p>
              ) : null}
            </div>

            <div>
              <h3 className="text-2xl font-bold tracking-tight text-foreground">
                {t.appointments.hoursHeading}
              </h3>
              <dl className="mt-4 rounded-lg border border-border bg-card px-4 text-card-foreground shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                  <dt className="text-base text-foreground">{t.appointments.weekdays}</dt>
                  <dd className="text-base font-semibold text-foreground">
                    {t.appointments.weekdayHours}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border py-3">
                  <dt className="text-base text-foreground">{t.appointments.sunday}</dt>
                  <dd className="text-base font-semibold text-primary">
                    {t.appointments.sundayHours}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {contact.phone ? (
                <Button asChild variant="accent" size="lg" className="w-full sm:w-auto">
                  <a href={contact.phone.href}>
                    <Phone aria-hidden="true" />
                    {t.actions.callNow}
                    <span className="sr-only"> · {t.contact.doctorNumber}</span>
                  </a>
                </Button>
              ) : null}
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <a {...externalLinkProps(hospital.directionsUrl)}>
                  <MapPin aria-hidden="true" />
                  {t.actions.directions}
                  <span className="sr-only"> {t.appointments.directionsNote}</span>
                </a>
              </Button>
            </div>
          </div>

          <LazyMap
            src={hospital.mapEmbedUrl}
            title={t.appointments.mapTitle}
            loadingLabel={t.appointments.mapLoading}
          />
        </div>
      </div>
    </section>
  )
}
