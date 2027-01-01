import fs from "node:fs/promises"
import path from "node:path"
import { cache } from "react"

import {
  FALLBACK_ORGANS,
  ORGAN_ORDER,
  type Bilingual,
  type GastroContent,
  type OrganContent,
  type OrganId,
  type OtherService,
} from "@/data/gastro-services"

const CONTENT_PATH = path.join(process.cwd(), "content", "gi-organ-master-content.md")
const ORGAN_IDS = new Set<string>(ORGAN_ORDER)

/** Removes the markdown bold markers so a line reads as plain text. */
function plain(line: string): string {
  return line.replace(/\*\*/g, "").trim()
}

function readId(line: string): string | undefined {
  return /\[id:\s*([a-z0-9-]+)\s*\]/i.exec(line)?.[1]
}

function splitPair(text: string): Bilingual {
  const [en = "", hi = ""] = text.split("|")
  return { en: en.trim(), hi: (hi || en).trim() }
}

/** Shortens a full organ name for the diagram label when no explicit Label is given. */
function shortLabel(name: string): string {
  return name.replace(/\([^)]*\)/g, "").split("&")[0].replace(/\s+/g, " ").trim() || name
}

/**
 * Parses the editable master content file. The layout is intentionally simple:
 * `## Organ [id: ...]` sections hold `- Field (EN): value` lines and `### Conditions`
 * / `### Procedures` lists of `- English | हिंदी`, with a trailing `*` for cancer items.
 */
export function parseGastroContent(markdown: string): GastroContent {
  const organs = {} as Record<OrganId, OrganContent>
  const organOrder: OrganId[] = []
  const otherServices: OtherService[] = []

  let organ: OrganContent | null = null
  let other: OtherService | null = null
  let list: "conditions" | "procedures" | null = null
  let inOtherSection = false

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue

    if (line.startsWith("## ")) {
      const id = readId(line)
      organ = null
      other = null
      list = null
      inOtherSection = id === "other-services"

      if (id && ORGAN_IDS.has(id)) {
        organ = {
          id: id as OrganId,
          name: { en: "", hi: "" },
          label: { en: "", hi: "" },
          summary: { en: "", hi: "" },
          searchTerms: [],
          conditions: [],
          procedures: [],
        }
        organs[id as OrganId] = organ
        organOrder.push(id as OrganId)
      }
      continue
    }

    if (line.startsWith("### ")) {
      list = null

      if (organ) {
        if (/^###\s*conditions/i.test(line)) list = "conditions"
        else if (/^###\s*(procedures|surgeries)/i.test(line)) list = "procedures"
        continue
      }

      if (inOtherSection) {
        const id = readId(line)
        other = {
          id: id ?? `procedure-${otherServices.length + 1}`,
          title: { en: "", hi: "" },
          summary: { en: "", hi: "" },
          searchTerms: [],
          isCancer: /\*$/.test(line),
        }
        otherServices.push(other)
      }
      continue
    }

    if (!line.startsWith("- ")) continue

    const body = plain(line.slice(2))
    const isCancer = /\*$/.test(body)
    const text = body.replace(/\*\s*$/, "").trim()
    if (!text) continue

    const field = /^(Name|Title|Summary|Label) \((EN|HI)\):\s*(.+)$/i.exec(text)
    if (field) {
      const value = field[3].trim()
      const lang = field[2].toLowerCase() as keyof Bilingual
      const key = field[1].toLowerCase()

      if (organ && (key === "name" || key === "summary" || key === "label")) organ[key][lang] = value
      else if (other && (key === "title" || key === "summary")) other[key][lang] = value
      continue
    }

    const seo = /^Search\s*\/\s*SEO:\s*(.+)$/i.exec(text)
    if (seo) {
      const terms = seo[1]
        .split(",")
        .map((term) => term.trim())
        .filter(Boolean)
      if (organ) organ.searchTerms.push(...terms)
      else if (other) other.searchTerms.push(...terms)
      continue
    }

    if (organ && list) organ[list].push({ label: splitPair(text), isCancer })
  }

  for (const id of organOrder) {
    const entry = organs[id]
    if (!entry.name.en) entry.name.en = FALLBACK_ORGANS[id].name.en
    if (!entry.name.hi) entry.name.hi = entry.name.en
    if (!entry.label.en) entry.label.en = shortLabel(entry.name.en)
    if (!entry.label.hi) entry.label.hi = shortLabel(entry.name.hi)
  }

  for (const service of otherServices) {
    if (!service.title.hi) service.title.hi = service.title.en
    if (!service.summary.hi) service.summary.hi = service.summary.en
  }

  return { organs, organOrder, otherServices }
}

function fallbackContent(): GastroContent {
  return { organs: { ...FALLBACK_ORGANS }, organOrder: [...ORGAN_ORDER], otherServices: [] }
}

/** Reads and parses the master content file once per request. */
export const loadGastroContent = cache(async (): Promise<GastroContent> => {
  try {
    const markdown = await fs.readFile(CONTENT_PATH, "utf8")
    const content = parseGastroContent(markdown)
    if (content.organOrder.length === 0) throw new Error("no organ sections found")
    return content
  } catch (error) {
    console.warn("[treatments] falling back to built-in treatment names:", error)
    return fallbackContent()
  }
})
