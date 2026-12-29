import type { Game, GameTrack } from "./types"

/** 書き下ろし曲のページを作るユニット */
const UNITS = [
  { id: "leo-need", name: "Leo/need", short: "レオニ" },
  { id: "more-more-jump", name: "MORE MORE JUMP！", short: "モモジャン" },
  { id: "vivid-bad-squad", name: "Vivid BAD SQUAD", short: "ビビバス" },
  {
    id: "wonderlands-showtime",
    name: "ワンダーランズ×ショウタイム",
    short: "ワンダショ",
  },
  { id: "nightcord", name: "25時、ナイトコードで。", short: "ニーゴ" },
]

export type GameUnit = (typeof UNITS)[number] & {
  tracks: (GameTrack & { period: string })[]
}

/** ゲーム内のユニットと書き下ろし曲（ユニットのないゲームは空） */
export const gameUnits = (game: Game): GameUnit[] =>
  UNITS.map((unit) => ({
    ...unit,
    tracks: game.groups.flatMap((g) =>
      g.songs
        .filter((t) => t.original && t.unit === unit.name)
        .map((t) => ({ ...t, period: g.label }))
    ),
  })).filter((u) => u.tracks.length > 0)

export const gameTrackCount = (game: Game): number =>
  game.groups.reduce((sum, g) => sum + g.songs.length, 0)
