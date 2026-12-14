import fs from "node:fs"
import path from "node:path"

export type SpecialMeta = {
  title: string
  description: string
  date: string
  relatedSongIds?: string[]
  relatedProducerIds?: string[]
}

export type SpecialEntry = SpecialMeta & { slug: string }

const dir = path.join(process.cwd(), "content/specials")

export const getSpecialSlugs = (): string[] =>
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""))
    .sort()

export const loadSpecial = async (slug: string) => {
  const mod = await import(`@/content/specials/${slug}.mdx`)
  return {
    Content: mod.default as React.ComponentType,
    meta: { slug, ...(mod.metadata as SpecialMeta) } as SpecialEntry,
  }
}

export const getSpecials = async (): Promise<SpecialEntry[]> => {
  const entries = await Promise.all(
    getSpecialSlugs().map(async (slug) => (await loadSpecial(slug)).meta)
  )
  return entries.sort((a, b) => (a.date < b.date ? 1 : -1))
}
