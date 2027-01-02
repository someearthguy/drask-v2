import { ContactForm } from "@/components/contact-form"
import type { Dictionary } from "@/lib/translations"

export function ContactSection({ t }: { t: Dictionary }) {
  return (
    <section id="contact" className="scroll-mt-24 border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-[-0.022em] text-foreground md:text-4xl">
            {t.contact.heading}
          </h2>
          <p className="mt-2 text-pretty text-base text-muted-foreground md:mt-3 md:text-lg">
            {t.contact.intro}
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-2xl md:mt-12">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
