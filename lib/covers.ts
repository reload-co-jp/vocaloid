import coversJson from "@/data/covers.json"
import type { Cover, CoversDataset } from "./types"

export const covers = coversJson as CoversDataset

const bySong = new Map<string, Cover[]>()
for (const c of covers.items)
  bySong.set(c.songId, [...(bySong.get(c.songId) ?? []), c])

/** その楽曲の有名なカバー動画（YouTube → ニコニコ動画の順。ニコニコ動画は再生数の多い順） */
export const getCovers = (songId: string): Cover[] => bySong.get(songId) ?? []
