import fs from "node:fs/promises"
import path from "node:path"

import { TreatmentsExplorer } from "@/components/treatments-explorer"
import { loadGastroContent } from "@/lib/parse-gastro-content"
import type { Dictionary } from "@/lib/translations"

async function loadDiagramMarkup(): Promise<string | undefined> {
  try {
    return await fs.readFile(
      path.join(process.cwd(), "public", "digestive-system-diagram.svg"),
      "utf8",
    )
  } catch {
    return undefined
  }
}

export async function TreatmentsSection({ t }: { t: Dictionary }) {
  const [svgMarkup, content] = await Promise.all([loadDiagramMarkup(), loadGastroContent()])

  return (
    <section id="treatments" className="scroll-mt-24 border-b border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-bold tracking-[-0.022em] text-foreground md:text-4xl">
            {t.treatments.heading}
          </h2>
          <p className="mt-3 text-pretty text-lg text-muted-foreground">
            {t.treatments.intro}
          </p>
        </div>

        <div className="mt-10 md:mt-12">
          <TreatmentsExplorer content={content} svgMarkup={svgMarkup} />
        </div>
      </div>
    </section>
  )
}
