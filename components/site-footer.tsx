import { ArrowUp } from "lucide-react"

import { SiteLogo } from "@/components/site-logo"
import { hospital } from "@/lib/content"
import { externalLinkProps } from "@/lib/contact-props"
import type { PublicContact } from "@/lib/site-config"
import type { Dictionary } from "@/lib/translations"

export function SiteFooter({ t, contact }: { t: Dictionary; contact: PublicContact }) {
  const year = new Date().getFullYear()
  const links = [
    { href: "#treatments", label: t.nav.treatments },
    { href: "#reviews", label: t.nav.reviews },
    { href: "#about", label: t.nav.about },
    { href: "#appointments", label: t.nav.appointments },
    { href: "#gallery", label: t.nav.gallery },
    { href: "#publications", label: t.nav.publications },
    { href: "#contact", label: t.nav.contact },
  ]

  return (
    <footer className="on-teal bg-panel-strong pt-0 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] text-panel-foreground md:pb-0">
      <div className="mx-auto max-w-6xl px-5 pt-10 md:px-8 md:py-16">
        <div className="grid gap-8 md:grid-cols-3 md:gap-10">
          <div>
            <div className="flex items-center gap-3">
              <SiteLogo className="size-11 rounded-2xl md:size-12" />
              <p className="text-2xl font-bold tracking-[-0.03em] text-panel-foreground">
                {t.hero.name}
              </p>
            </div>
            <p className="mt-1 hidden text-base text-panel-foreground/80 md:block">
              {t.hero.qualification}
            </p>
            <p className="mt-4 max-w-sm text-pretty text-base text-panel-foreground/80">
              {t.footer.disclaimer}
            </p>
            <p className="mt-3 hidden max-w-sm text-pretty text-base text-panel-foreground/80 md:block">
              {t.footer.emergency}
              {hospital.phones[0] ? ` ${hospital.phones[0].display}.` : "."}
            </p>
          </div>

          <nav aria-label={t.footer.explore}>
            <h2 className="hidden text-lg font-semibold text-panel-foreground md:block">
              {t.footer.explore}
            </h2>
            <ul className="flex flex-wrap gap-x-5 md:mt-3 md:flex-col md:gap-2">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 min-w-11 items-center rounded-md text-base text-panel-foreground/80 underline-offset-4 hover:text-panel-foreground hover:underline"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden md:block">
            <h2 className="text-lg font-semibold text-panel-foreground">
              {t.footer.contactHeading}
            </h2>
            <ul className="mt-1 flex flex-col text-base text-panel-foreground/80">
              {contact.phone ? (
                <>
                  <li className="pt-2 text-sm text-panel-foreground/80">
                    {t.contact.doctorNumber}
                  </li>
                  <li>
                    <a
                      href={contact.phone.href}
                      className="inline-flex min-h-11 items-center rounded-md font-semibold text-panel-foreground underline-offset-4 hover:underline"
                    >
                      {contact.phone.display}
                    </a>
                  </li>
                </>
              ) : null}
              {contact.whatsapp ? (
                <li>
                  <a
                    {...externalLinkProps(contact.whatsapp.href)}
                    className="inline-flex min-h-11 items-center rounded-md underline-offset-4 hover:text-panel-foreground hover:underline"
                  >
                    {t.actions.whatsapp}
                    <span className="sr-only"> {t.actions.opensInNewTab}</span>
                  </a>
                </li>
              ) : null}
              {contact.email ? (
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex min-h-11 items-center break-all rounded-md underline-offset-4 hover:text-panel-foreground hover:underline"
                  >
                    {contact.email}
                  </a>
                </li>
              ) : null}
              <li className="pt-3">
                {hospital.name}
                <br />
                {hospital.address}
              </li>
              <li className="pt-2 text-sm text-panel-foreground/80">
                {t.contact.hospitalNumbers}
              </li>
              <li className="flex flex-wrap gap-x-3">
                {hospital.phones.map((phone) => (
                  <a
                    key={phone.href}
                    href={phone.href}
                    className="inline-flex min-h-11 items-center rounded-md underline-offset-4 hover:text-panel-foreground hover:underline"
                  >
                    {phone.display}
                  </a>
                ))}
              </li>
              {hospital.email ? (
                <li>
                  <a
                    href={`mailto:${hospital.email}`}
                    className="inline-flex min-h-11 items-center break-all rounded-md underline-offset-4 hover:text-panel-foreground hover:underline"
                  >
                    {hospital.email}
                  </a>
                </li>
              ) : null}
            </ul>

            <h2 className="mt-6 text-lg font-semibold text-panel-foreground">
              {t.footer.hoursHeading}
            </h2>
            <p className="mt-2 text-base text-panel-foreground/80">
              {t.appointments.weekdays}: {t.appointments.weekdayHours}
              <br />
              {t.appointments.sunday}: {t.appointments.sundayHours}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-panel-foreground/20 pt-6 text-sm text-panel-foreground/80 sm:flex-row sm:items-center sm:justify-between md:mt-10">
          <p>
            © {year} {t.footer.rights}
          </p>
          <a
            href="#top"
            className="hidden min-h-11 w-fit items-center gap-1.5 rounded-md font-semibold text-panel-foreground/80 underline-offset-4 hover:text-panel-foreground hover:underline md:inline-flex"
          >
            <ArrowUp aria-hidden="true" className="size-4" />
            {t.actions.backToTop}
          </a>
        </div>
      </div>
    </footer>
  )
}
