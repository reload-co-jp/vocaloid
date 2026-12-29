import themesJson from "@/data/themes.json"
import type { Theme } from "./types"

export const themes = themesJson as Theme[]

export const getTheme = (id: string): Theme | undefined =>
  themes.find((t) => t.id === id)

export const getThemesBySong = (songId: string): Theme[] =>
  themes.filter((t) => t.songs.some((s) => s.songId === songId))
