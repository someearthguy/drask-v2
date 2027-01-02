import type { Locale } from "@/lib/translations"

/** Organ ids match the `data-organ` groups in public/digestive-system-diagram.svg. */
export type OrganId =
  | "liver"
  | "gallbladder"
  | "stomach"
  | "esophagus"
  | "pancreas"
  | "small-intestine"
  | "colon"
  | "hernia"

/** Order of the organ buttons and of the previous/next stepper. */
export const ORGAN_ORDER: OrganId[] = [
  "liver",
  "gallbladder",
  "stomach",
  "esophagus",
  "pancreas",
  "small-intestine",
  "colon",
  "hernia",
]

/** Order the guided tour visits organs: down the digestive tract, top to bottom. */
export const ORGAN_TOUR_ORDER: OrganId[] = [
  "esophagus",
  "stomach",
  "liver",
  "gallbladder",
  "pancreas",
  "small-intestine",
  "colon",
  "hernia",
]

export type Bilingual = Record<Locale, string>

export type TreatmentItem = {
  label: Bilingual
  /** Marked with a trailing asterisk in the content file: GI cancer / onco-surgery. */
  isCancer: boolean
}

export type OrganContent = {
  id: OrganId
  name: Bilingual
  /** Short name shown beside the diagram, so the label column stays even in both languages. */
  label: Bilingual
  summary: Bilingual
  searchTerms: string[]
  conditions: TreatmentItem[]
  procedures: TreatmentItem[]
}

export type OtherService = {
  id: string
  title: Bilingual
  summary: Bilingual
  searchTerms: string[]
  isCancer: boolean
}

export type GastroContent = {
  organs: Record<OrganId, OrganContent>
  organOrder: OrganId[]
  otherServices: OtherService[]
}

/** Button dots echo the colours of the organs in the illustration. */
export const ORGAN_ACCENTS: Record<OrganId, string> = {
  liver: "#9e3829",
  gallbladder: "#6b8e3b",
  stomach: "#c2614f",
  esophagus: "#b86354",
  pancreas: "#c08a28",
  "small-intestine": "#c67a57",
  colon: "#b46744",
  hernia: "#2a6469",
}

export function organHasCancer(organ: OrganContent): boolean {
  return (
    organ.conditions.some((item) => item.isCancer) ||
    organ.procedures.some((item) => item.isCancer)
  )
}

/**
 * Only used when content/gi-organ-master-content.md cannot be read, so the section
 * still shows a working diagram instead of failing the page.
 */
export const FALLBACK_ORGANS: Record<OrganId, OrganContent> = {
  liver: {
    id: "liver",
    name: { en: "Liver", hi: "लिवर (यकृत)" },
    label: { en: "Liver", hi: "लिवर" },
    summary: { en: "", hi: "" },
    searchTerms: [],
    conditions: [],
    procedures: [],
  },
  gallbladder: {
    id: "gallbladder",
    name: { en: "Gallbladder and bile duct", hi: "पित्ताशय और पित्त नली" },
    label: { en: "Gallbladder", hi: "पित्ताशय" },
    summary: { en: "", hi: "" },
    searchTerms: [],
    conditions: [],
    procedures: [],
  },
  stomach: {
    id: "stomach",
    name: { en: "Stomach", hi: "पेट (आमाशय)" },
    label: { en: "Stomach", hi: "पेट" },
    summary: { en: "", hi: "" },
    searchTerms: [],
    conditions: [],
    procedures: [],
  },
  esophagus: {
    id: "esophagus",
    name: { en: "Food pipe", hi: "आहार नली (फूड पाइप)" },
    label: { en: "Food pipe", hi: "आहार नली" },
    summary: { en: "", hi: "" },
    searchTerms: [],
    conditions: [],
    procedures: [],
  },
  pancreas: {
    id: "pancreas",
    name: { en: "Pancreas", hi: "अग्न्याशय (पैंक्रियास)" },
    label: { en: "Pancreas", hi: "अग्न्याशय" },
    summary: { en: "", hi: "" },
    searchTerms: [],
    conditions: [],
    procedures: [],
  },
  "small-intestine": {
    id: "small-intestine",
    name: { en: "Small intestine and appendix", hi: "छोटी आंत और अपेंडिक्स" },
    label: { en: "Small intestine", hi: "छोटी आंत" },
    summary: { en: "", hi: "" },
    searchTerms: [],
    conditions: [],
    procedures: [],
  },
  colon: {
    id: "colon",
    name: { en: "Colon and rectum", hi: "बड़ी आंत और मलाशय" },
    label: { en: "Colon & rectum", hi: "बड़ी आंत" },
    summary: { en: "", hi: "" },
    searchTerms: [],
    conditions: [],
    procedures: [],
  },
  hernia: {
    id: "hernia",
    name: { en: "Hernia (abdominal wall)", hi: "हर्निया (पेट की दीवार)" },
    label: { en: "Hernia", hi: "हर्निया" },
    summary: { en: "", hi: "" },
    searchTerms: [],
    conditions: [],
    procedures: [],
  },
}
