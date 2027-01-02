"use client"

import { useState } from "react"
import { Menu, Phone } from "lucide-react"

import { LanguageToggle } from "@/components/language-toggle"
import { useLocale } from "@/components/locale-provider"
import { SiteLogo } from "@/components/site-logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { WhatsAppIcon } from "@/components/whatsapp-icon"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { externalLinkProps } from "@/lib/contact-props"
import type { PublicContact } from "@/lib/site-config"

export function SiteHeader({ contact }: { contact: PublicContact }) {
  const { t } = useLocale()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { href: "#treatments", label: t.nav.treatments },
    { href: "#reviews", label: t.nav.reviews },
    { href: "#about", label: t.nav.about },
    { href: "#appointments", label: t.nav.appointments },
    { href: "#gallery", label: t.nav.gallery },
    { href: "#publications", label: t.nav.publications },
    { href: "#contact", label: t.nav.contact },
  ]

  // Gallery stays in the sheet, footer and page body; the desktop bar needs that room for the full name lockup.
  const desktopLinks = links.filter((link) => link.href !== "#gallery")

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center gap-3 px-5 md:min-h-20 md:px-8">
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2 rounded-md py-1.5 md:shrink-0 md:gap-3"
        >
          <SiteLogo priority />
          <span className="flex flex-col justify-center">
            <span className="text-[13px] font-bold leading-tight tracking-tight min-[440px]:text-base md:whitespace-nowrap md:text-lg">
              <span className="text-gradient-accent min-[440px]:hidden">{t.hero.shortName}</span>
              <span className="text-gradient-accent hidden min-[440px]:inline">{t.hero.name}</span>
            </span>
            <span className="hidden text-xs leading-tight text-muted-foreground md:block md:whitespace-nowrap">
              {t.header.subtitle}
            </span>
          </span>
        </a>

        <nav aria-label={t.nav.primary} className="ml-auto hidden shrink-0 items-center xl:flex">
          {desktopLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-1.5 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 md:gap-2">
          {/* Fixed-width actions keep the language toggle in the same spot in both languages. */}
          <div className="hidden items-center gap-2 md:flex">
            {contact.phone ? (
              <Button asChild variant="accent" size="sm" className="h-11 whitespace-nowrap">
                <a href={contact.phone.href}>
                  <Phone aria-hidden="true" />
                  {t.actions.callNow}
                  <span className="sr-only"> · {contact.phone.display}</span>
                </a>
              </Button>
            ) : null}
          </div>

          <LanguageToggle />
          <ThemeToggle />

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="xl:hidden"
                aria-label={t.nav.openMenu}
              >
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              closeLabel={t.nav.closeMenu}
              className="w-[88%] max-w-sm gap-0 p-0"
            >
              <div className="flex h-16 items-center border-b border-border px-6 pr-14">
                <SheetTitle className="text-xl">{t.nav.menuTitle}</SheetTitle>
                <SheetDescription className="sr-only">{t.header.subtitle}</SheetDescription>
              </div>

              <div className="flex flex-1 flex-col overflow-y-auto px-6 py-4">
                <nav aria-label={t.nav.primary} className="flex flex-col">
                  {links.map((link) => (
                    <SheetClose asChild key={link.href}>
                      <a
                        href={link.href}
                        className="inline-flex min-h-11 items-center rounded-md border-b border-border py-3.5 text-xl font-bold tracking-tight text-foreground transition-colors hover:text-primary"
                      >
                        {link.label}
                      </a>
                    </SheetClose>
                  ))}
                </nav>

                <div className="mt-6 flex flex-col gap-3 pb-6">
                  {contact.phone ? (
                    <Button
                      asChild
                      variant="accent"
                      size="lg"
                      className="h-auto min-h-12 flex-wrap px-4 py-2.5 whitespace-normal"
                    >
                      <a href={contact.phone.href}>
                        <Phone aria-hidden="true" />
                        <span className="whitespace-nowrap">{t.actions.callNow} ·</span>
                        <span className="whitespace-nowrap">{contact.phone.display}</span>
                      </a>
                    </Button>
                  ) : null}
                  {contact.whatsapp ? (
                    <Button asChild variant="whatsapp" size="lg">
                      <a {...externalLinkProps(contact.whatsapp.href)}>
                        <WhatsAppIcon />
                        {t.actions.whatsapp}
                        <span className="sr-only">{t.actions.opensInNewTab}</span>
                      </a>
                    </Button>
                  ) : null}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
