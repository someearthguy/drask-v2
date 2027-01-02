import { ArrowUpRight, Mail, Phone } from "lucide-react"
import type { ComponentProps, ComponentType } from "react"

import { WhatsAppIcon } from "@/components/whatsapp-icon"
import { cn } from "@/lib/utils"

const icons: Record<"call" | "whatsapp" | "email", ComponentType<{ className?: string }>> = {
  call: Phone,
  whatsapp: WhatsAppIcon,
  email: Mail,
}

type ContactActionLinkProps = ComponentProps<"a"> & {
  kind: keyof typeof icons
}

/** Phone, WhatsApp and email links styled as obvious tap targets. */
export function ContactActionLink({ kind, className, children, ...props }: ContactActionLinkProps) {
  const Icon = icons[kind]
  const isWhatsApp = kind === "whatsapp"

  return (
    <a
      className={cn(
        "group inline-flex min-h-12 max-w-full items-center gap-2.5 rounded-full border py-1.5 pr-3.5 pl-2 text-base font-semibold shadow-2xs transition-colors",
        isWhatsApp
          ? "border-transparent bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp-hover active:bg-whatsapp-hover"
          : "border-border bg-card text-foreground hover:border-primary hover:bg-primary/5 active:bg-primary/10",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
          isWhatsApp
            ? "bg-whatsapp-foreground/15 text-whatsapp-foreground group-hover:bg-whatsapp-foreground/25"
            : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground",
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0">{children}</span>
      <ArrowUpRight
        aria-hidden="true"
        className={cn(
          "size-4 shrink-0 transition-colors",
          isWhatsApp
            ? "text-whatsapp-foreground/80 group-hover:text-whatsapp-foreground"
            : "text-muted-foreground group-hover:text-primary",
        )}
      />
    </a>
  )
}
