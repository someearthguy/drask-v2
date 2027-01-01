import { AboutSection } from "@/components/sections/about-section"
import { AppointmentsSection } from "@/components/sections/appointments-section"
import { ContactSection } from "@/components/sections/contact-section"
import { FiguresSection } from "@/components/sections/figures-section"
import { GallerySection } from "@/components/sections/gallery-section"
import { HeroSection } from "@/components/sections/hero-section"
import { PublicationsSection } from "@/components/sections/publications-section"
import { ReviewsSection } from "@/components/sections/reviews-section"
import { SocialFollowSection } from "@/components/sections/social-follow-section"
import { TreatmentsSection } from "@/components/sections/treatments-section"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { getServerDictionary } from "@/lib/i18n"
import { contact, social } from "@/lib/site-config"

export default async function HomePage() {
  const { locale, t } = await getServerDictionary()

  return (
    <>
      <SiteHeader contact={contact} />
      <main id="main">
        <HeroSection t={t} contact={contact} />
        <FiguresSection t={t} contact={contact} />
        <TreatmentsSection t={t} />
        <ReviewsSection t={t} locale={locale} />
        <AboutSection t={t} />
        <AppointmentsSection t={t} contact={contact} />
        <GallerySection t={t} />
        <PublicationsSection t={t} />
        <ContactSection t={t} contact={contact} />
        <SocialFollowSection t={t} social={social} />
      </main>
      <SiteFooter t={t} contact={contact} />
    </>
  )
}
