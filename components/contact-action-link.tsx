import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

const icons = {
  call: Phone,
  whatsapp: MessageCircle,
  email: Mail,
}

type ContactActionLinkProps = ComponentProps<"a"> & {
  kind: keyof typeof icons
}

/** Phone, WhatsApp and email links styled as obvious tap targets. */
export function ContactActionLink({ kind, className, children, ...props }: ContactActionLinkProps) {
  const Icon = icons[kind]

  return (
    <a
      className={cn(
        "group inline-flex min-h-12 max-w-full items-center gap-2.5 rounded-full border border-border bg-card py-1.5 pr-3.5 pl-2 text-base font-semibold text-foreground shadow-2xs transition-colors hover:border-primary hover:bg-primary/5 active:bg-primary/10",
        className,
      )}
      {...props}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <span className="min-w-0">{children}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
      />
    </a>
  )
}
