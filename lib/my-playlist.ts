import { useSyncExternalStore } from "react"
import type { PlaylistTrack } from "./playlist"

export const MY_PLAYLIST_KEY = "my-playlist"

/** 埋め込み URL が長くなりすぎないようにするための上限 */
export const MY_PLAYLIST_LIMIT = 100

const isTrack = (value: unknown): value is PlaylistTrack => {
  if (typeof value !== "object" || value === null) return false
  const t = value as Record<string, unknown>
  return (
    typeof t.songId === "string" &&
    typeof t.title === "string" &&
    typeof t.producers === "string" &&
    typeof t.videoId === "string" &&
    /^[\w-]+$/.test(t.videoId)
  )
}

/** 保存された文字列を読み取る。壊れたデータや重複した曲は取り除く */
export const parseTracks = (json: string | null): PlaylistTrack[] => {
  try {
    const data: unknown = JSON.parse(json ?? "[]")
    if (!Array.isArray(data)) return []
    const seen = new Set<string>()
    return data
      .filter(isTrack)
      .filter((t) => !seen.has(t.songId) && seen.add(t.songId))
      .slice(0, MY_PLAYLIST_LIMIT)
  } catch {
    return []
  }
}

/** index の曲を offset だけ動かす。範囲外になる場合は動かさない */
export const moveTrack = (
  tracks: PlaylistTrack[],
  index: number,
  offset: number
): PlaylistTrack[] => {
  const to = index + offset
  if (!tracks[index] || to < 0 || to >= tracks.length) return tracks
  const result = [...tracks]
  result.splice(to, 0, ...result.splice(index, 1))
  return result
}

let cache: PlaylistTrack[] | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

const read = (): PlaylistTrack[] => {
  if (cache) return cache
  try {
    cache = parseTracks(localStorage.getItem(MY_PLAYLIST_KEY))
  } catch {
    cache = []
  }
  return cache
}

const write = (tracks: PlaylistTrack[]) => {
  cache = tracks
  try {
    localStorage.setItem(MY_PLAYLIST_KEY, JSON.stringify(tracks))
  } catch {
    // 保存できない環境でも、ページを開いている間は使えるようにする
  }
  notify()
}

// 別のタブでの変更を反映する
const onStorage = (e: StorageEvent) => {
  if (e.key !== MY_PLAYLIST_KEY && e.key !== null) return
  cache = null
  notify()
}

const subscribe = (listener: () => void) => {
  if (listeners.size === 0) {
    // 購読していない間に別のタブで変更された可能性があるため読み直す
    cache = null
    window.addEventListener("storage", onStorage)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener("storage", onStorage)
  }
}

export const myPlaylist = {
  add: (track: PlaylistTrack) => {
    const tracks = read()
    if (tracks.length >= MY_PLAYLIST_LIMIT) return
    if (tracks.some((t) => t.songId === track.songId)) return
    write([...tracks, track])
  },
  remove: (songId: string) => write(read().filter((t) => t.songId !== songId)),
  move: (index: number, offset: number) =>
    write(moveTrack(read(), index, offset)),
  clear: () => write([]),
}

/** 自分の再生リスト。ブラウザから読み込むまで（静的書き出しの HTML など）は null */
export const useMyPlaylist = (): PlaylistTrack[] | null =>
  useSyncExternalStore(subscribe, read, () => null)
