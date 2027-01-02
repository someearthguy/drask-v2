"use client"

import { Phone } from "lucide-react"

import { useLocale } from "@/components/locale-provider"
import { Button } from "@/components/ui/button"
import { WhatsAppIcon } from "@/components/whatsapp-icon"
import { externalLinkProps } from "@/lib/contact-props"
import type { PublicContact } from "@/lib/site-config"

export function MobileActionBar({ contact }: { contact: PublicContact }) {
  const { t } = useLocale()

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="flex items-stretch gap-2 px-3 py-2">
        {contact.phone ? (
          <Button asChild variant="accent" className="h-14 min-w-0 flex-1 px-3 text-base">
            <a href={contact.phone.href}>
              <Phone aria-hidden="true" className="size-5" />
              {t.actions.call}
            </a>
          </Button>
        ) : null}
        {contact.whatsapp ? (
          <Button asChild variant="whatsapp" className="h-14 min-w-0 flex-1 px-3 text-base">
            <a {...externalLinkProps(contact.whatsapp.href)}>
              <WhatsAppIcon />
              {t.actions.whatsapp}
              <span className="sr-only"> {t.actions.opensInNewTab}</span>
            </a>
          </Button>
        ) : null}
      </div>
    </div>
  )
}
