import type { ReactNode } from "react"
import type { Metadata, Viewport } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Noto_Sans_Devanagari, Source_Sans_3, Source_Serif_4 } from "next/font/google"

import "./globals.css"
import { LocaleProvider } from "@/components/locale-provider"
import { MobileActionBar } from "@/components/mobile-action-bar"
import { ThemeProvider } from "@/components/theme-provider"
import { WhatsAppFloat } from "@/components/whatsapp-float"
import { doctor, education, hospital, profilePhoto } from "@/lib/content"
import { getServerDictionary } from "@/lib/i18n"
import { contact, siteOrigin } from "@/lib/site-config"

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
})

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
})

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  display: "swap",
})

const siteName = "Dr. Anoop Singh Khod"
const siteTitle = "Dr. Anoop Singh Khod | GI and Cancer Surgery in Hisar"
const siteDescription =
  "Dr. Anoop Singh Khod, DrNB Surgical Gastroenterology, treats GI cancer and digestive disorders with laparoscopic and robotic surgery in Hisar, Haryana."

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: siteTitle,
  description: siteDescription,
  applicationName: siteName,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName,
    title: siteTitle,
    description: siteDescription,
    locale: "en_IN",
    images: [
      {
        url: profilePhoto.src,
        width: profilePhoto.width,
        height: profilePhoto.height,
        alt: "Dr. Anoop Singh Khod",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
    images: [profilePhoto.src],
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#071315" },
  ],
}

function buildStructuredData() {
  const postalAddress = {
    "@type": "PostalAddress",
    ...(contact.address ? { streetAddress: contact.address } : {}),
    addressLocality: "Hisar",
    addressRegion: "Haryana",
    addressCountry: "IN",
  }

  return {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${siteOrigin}/#physician`,
    name: doctor.name,
    url: `${siteOrigin}/`,
    image: `${siteOrigin}${profilePhoto.src}`,
    logo: {
      "@type": "ImageObject",
      url: `${siteOrigin}/logo.svg`,
    },
    description: siteDescription,
    medicalSpecialty: "Gastroenterologic",
    ...(contact.phone ? { telephone: contact.phone.href.replace("tel:", "") } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    address: postalAddress,
    worksFor: {
      "@type": "Hospital",
      name: hospital.name,
      address: postalAddress,
      ...(hospital.phones[0]
        ? { telephone: hospital.phones[0].href.replace("tel:", "") }
        : {}),
      ...(hospital.email ? { email: hospital.email } : {}),
    },
    alumniOf: education.map((item) => ({
      "@type": "EducationalOrganization",
      name: item.institution,
    })),
    availableService: [
      { "@type": "MedicalProcedure", name: "Laparoscopic cholecystectomy" },
      {
        "@type": "MedicalProcedure",
        name: "Pancreatic cancer surgery, including the Whipple procedure",
      },
      { "@type": "MedicalProcedure", name: "Upper GI surgery" },
      { "@type": "MedicalProcedure", name: "Colorectal surgery" },
      { "@type": "MedicalProcedure", name: "Laparoscopic and complex hernia repair" },
      { "@type": "MedicalProcedure", name: "GI cancer surgery" },
      { "@type": "MedicalProcedure", name: "Emergency gastrointestinal surgery" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "10:00",
        closes: "17:00",
      },
    ],
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { locale, t } = await getServerDictionary()
  const structuredData = JSON.stringify(buildStructuredData()).replace(/</g, "\\u003c")

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${sourceSerif.variable} ${sourceSans.variable} ${notoDevanagari.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <ThemeProvider>
          <LocaleProvider initialLocale={locale}>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:shadow-lg"
            >
              {t.meta.skipToContent}
            </a>
            {children}
            <MobileActionBar contact={contact} />
            <WhatsAppFloat contact={contact} />
          </LocaleProvider>
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredData }}
        />
        <Analytics />
      </body>
    </html>
  )
}
