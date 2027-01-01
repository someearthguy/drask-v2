import { cookies } from "next/headers"

import {
  dictionaries,
  LOCALE_COOKIE,
  type Dictionary,
  type Locale,
} from "@/lib/translations"

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "hi"
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}

/** Reads the language cookie for the current request (defaults to English). */
export async function getServerLocale(): Promise<Locale> {
  const store = await cookies()
  const value = store.get(LOCALE_COOKIE)?.value
  return isLocale(value) ? value : "en"
}

export async function getServerDictionary(): Promise<{ locale: Locale; t: Dictionary }> {
  const locale = await getServerLocale()
  return { locale, t: getDictionary(locale) }
}
