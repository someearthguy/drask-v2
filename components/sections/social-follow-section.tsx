import { Facebook, Instagram, type LucideIcon } from "lucide-react"

import { externalLinkProps } from "@/lib/contact-props"
import type { SocialLinks } from "@/lib/site-config"
import type { Dictionary } from "@/lib/translations"

type FollowLink = {
  key: string
  href: string
  label: string
  Icon: LucideIcon
}

export function SocialFollowSection({ t, social }: { t: Dictionary; social: SocialLinks }) {
  const links: FollowLink[] = []
  if (social.instagram) {
    links.push({
      key: "instagram",
      href: social.instagram,
      label: t.follow.instagram,
      Icon: Instagram,
    })
  }
  if (social.facebook) {
    links.push({
      key: "facebook",
      href: social.facebook,
      label: t.follow.facebook,
      Icon: Facebook,
    })
  }
  if (links.length === 0) return null

  return (
    <section
      id="follow"
      aria-labelledby="follow-heading"
      className="on-teal bg-panel text-panel-foreground"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 md:flex-row md:items-center md:justify-between md:gap-10 md:px-8 md:py-14">
        <div>
          <h2
            id="follow-heading"
            className="text-2xl font-bold tracking-[-0.018em] text-panel-foreground md:text-3xl"
          >
            {t.follow.heading}
          </h2>
          <p className="mt-2 max-w-md text-pretty text-base text-panel-foreground/80">
            {t.follow.intro}
          </p>
        </div>

        <ul className="flex flex-col gap-3 sm:flex-row md:shrink-0">
          {links.map(({ key, href, label, Icon }) => (
            <li key={key}>
              <a
                {...externalLinkProps(href)}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-panel-foreground/25 bg-panel-foreground/10 px-5 text-base font-semibold text-panel-foreground transition-colors hover:border-panel-foreground hover:bg-panel-foreground hover:text-panel sm:w-auto"
              >
                <Icon aria-hidden="true" className="size-5" />
                {label}
                <span className="sr-only"> {t.actions.opensInNewTab}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
