import { ContactActionLink } from "@/components/contact-action-link"
import { ContactForm } from "@/components/contact-form"
import { hospital } from "@/lib/content"
import { externalLinkProps } from "@/lib/contact-props"
import type { PublicContact } from "@/lib/site-config"
import type { Dictionary } from "@/lib/translations"

export function ContactSection({
  t,
  contact,
}: {
  t: Dictionary
  contact: PublicContact
}) {
  return (
    <section id="contact" className="scroll-mt-24 bg-surface">
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-[-0.022em] text-foreground md:text-4xl">
            {t.contact.heading}
          </h2>
          <p className="mt-2 text-pretty text-base text-muted-foreground md:mt-3 md:text-lg">
            {t.contact.intro}
          </p>
        </div>

        <div className="mt-8 grid gap-10 md:mt-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className="order-2 lg:order-1">
            <h3 className="text-2xl font-bold tracking-tight text-foreground">
              {t.contact.detailsHeading}
            </h3>
            <dl className="mt-4 flex flex-col gap-4 md:mt-5 md:gap-5">
              {contact.phone ? (
                <div>
                  <dt className="text-base text-muted-foreground">{t.contact.doctorNumber}</dt>
                  <dd className="mt-2 flex flex-wrap items-center gap-2.5">
                    <ContactActionLink kind="call" href={contact.phone.href}>
                      {contact.phone.display}
                    </ContactActionLink>
                    {contact.whatsapp ? (
                      <ContactActionLink
                        kind="whatsapp"
                        {...externalLinkProps(contact.whatsapp.href)}
                      >
                        {t.actions.whatsapp}
                        <span className="sr-only"> {contact.whatsapp.display} {t.actions.opensInNewTab}</span>
                      </ContactActionLink>
                    ) : null}
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-base text-muted-foreground">
                  {t.appointments.hoursHeading}
                </dt>
                <dd className="mt-0.5 flex flex-col gap-0.5 text-base text-foreground">
                  <p>
                    {t.appointments.weekdays}:{" "}
                    <span className="font-semibold">{t.appointments.weekdayHours}</span>
                  </p>
                  <p>
                    {t.appointments.sunday}:{" "}
                    <span className="font-semibold text-primary">
                      {t.appointments.sundayHours}
                    </span>
                  </p>
                </dd>
              </div>
              {contact.email ? (
                <div>
                  <dt className="text-base text-muted-foreground">{t.contact.form.email}</dt>
                  <dd className="mt-2">
                    <ContactActionLink
                      kind="email"
                      href={`mailto:${contact.email}`}
                      className="break-all"
                    >
                      {contact.email}
                    </ContactActionLink>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-base text-muted-foreground">{t.contact.hospitalLabel}</dt>
                <dd className="mt-1 flex flex-col gap-1 text-base text-foreground">
                  <p className="font-semibold">{hospital.name}</p>
                  <address className="not-italic">{hospital.address}</address>
                  <p className="mt-2 text-base text-muted-foreground">{t.contact.hospitalNumbers}</p>
                  <div className="flex flex-wrap gap-2.5">
                    {hospital.phones.map((phone) => (
                      <ContactActionLink key={phone.href} kind="call" href={phone.href}>
                        {phone.display}
                      </ContactActionLink>
                    ))}
                  </div>
                  {hospital.email ? (
                    <div className="mt-1">
                      <ContactActionLink
                        kind="email"
                        href={`mailto:${hospital.email}`}
                        className="break-all"
                      >
                        {hospital.email}
                      </ContactActionLink>
                    </div>
                  ) : null}
                </dd>
              </div>
            </dl>
          </div>

          <div className="order-1 lg:order-2">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  )
}
