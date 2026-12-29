import notesJson from "@/data/song-notes.json"
import statsJson from "@/data/video-stats.json"
import type { SongNote, VideoStats } from "./types"

export const videoStats = statsJson as {
  fetchedAt: string
  items: VideoStats[]
}

const noteBySong = new Map(
  (notesJson as SongNote[]).map((n) => [n.songId, n] as const)
)
const byViews = [...videoStats.items].sort((a, b) => b.views - a.views)
const rankBySong = new Map(byViews.map((s, i) => [s.songId, i + 1] as const))
const statsBySong = new Map(byViews.map((s) => [s.songId, s] as const))

export const getSongNote = (songId: string): SongNote | undefined =>
  noteBySong.get(songId)

export const getVideoStats = (
  songId: string
): (VideoStats & { rank: number }) | undefined => {
  const stats = statsBySong.get(songId)
  return stats && { ...stats, rank: rankBySong.get(songId)! }
}

export const formatLength = (seconds: number): string =>
  `${Math.floor(seconds / 60)}分${String(seconds % 60).padStart(2, "0")}秒`
