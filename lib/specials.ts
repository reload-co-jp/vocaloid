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

/** 楽曲を取り上げている特集（relatedSongIds または本文中の埋め込みで判定） */
export const getSpecialsBySong = async (
  songId: string
): Promise<SpecialEntry[]> => {
  const specials = await getSpecials()
  return specials.filter((sp) => {
    if (sp.relatedSongIds?.includes(songId)) return true
    const source = fs.readFileSync(path.join(dir, `${sp.slug}.mdx`), "utf8")
    return source.includes(`id="${songId}"`)
  })
}

/** ボカロPを取り上げている特集（relatedProducerIds、またはその楽曲を扱う特集） */
export const getSpecialsByProducer = async (
  producerId: string,
  songIds: string[]
): Promise<SpecialEntry[]> => {
  const specials = await getSpecials()
  return specials.filter((sp) => {
    if (sp.relatedProducerIds?.includes(producerId)) return true
    if (sp.relatedSongIds?.some((id) => songIds.includes(id))) return true
    const source = fs.readFileSync(path.join(dir, `${sp.slug}.mdx`), "utf8")
    return songIds.some((id) => source.includes(`id="${id}"`))
  })
}
