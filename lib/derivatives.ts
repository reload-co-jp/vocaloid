import derivativesJson from "@/data/derivatives.json"
import type {
  DerivativeKind,
  DerivativesDataset,
  SongDerivatives,
} from "./types"

export const derivatives = derivativesJson as DerivativesDataset

export const derivativeKinds: {
  key: DerivativeKind
  label: string
  /** ニコニコ動画のタグ検索に使うタグ（アンサーソングはキーワード検索） */
  tag?: string
}[] = [
  { key: "utattemita", label: "歌ってみた", tag: "歌ってみた" },
  { key: "ensoushitemita", label: "演奏してみた", tag: "演奏してみた" },
  { key: "odottemita", label: "踊ってみた", tag: "踊ってみた" },
  { key: "mmd", label: "MMD", tag: "MMD" },
  { key: "answer", label: "アンサーソング" },
]

export const derivativeLabel = (key: DerivativeKind): string =>
  derivativeKinds.find((k) => k.key === key)?.label ?? key

const byId = new Map(derivatives.items.map((d) => [d.songId, d]))

export const getDerivatives = (songId: string): SongDerivatives | undefined =>
  byId.get(songId)

/** カテゴリ別の件数ランキング（件数の多い順。曲名が一般的な語で件数が参考値の曲は除く） */
export const derivativeRanking = (
  key: DerivativeKind,
  limit = 10
): SongDerivatives[] =>
  [...derivatives.items]
    .filter((d) => d[key].count > 0 && !d.ambiguous)
    .sort((a, b) => b[key].count - a[key].count)
    .slice(0, limit)

/** その楽曲のカテゴリ内順位（1 始まり。件数 0 は undefined） */
export const derivativeRank = (
  songId: string,
  key: DerivativeKind
): number | undefined => {
  const d = byId.get(songId)
  if (!d || d.ambiguous || d[key].count === 0) return undefined
  return (
    derivatives.items.filter((o) => !o.ambiguous && o[key].count > d[key].count)
      .length + 1
  )
}

/** 本家投稿日から最初の派生動画までの日数 */
export const daysUntilFirst = (
  songDate: string,
  firstAt: string | undefined
): number | undefined => {
  if (!firstAt || songDate.length < 10) return undefined
  const days = Math.round(
    (Date.parse(firstAt) - Date.parse(songDate)) / 86_400_000
  )
  return days >= 0 ? days : undefined
}

export const niconicoTagSearchUrl = (tags: string[]): string =>
  `https://www.nicovideo.jp/tag/${encodeURIComponent(tags.join(" "))}?sort=v&order=d`

export const niconicoKeywordSearchUrl = (words: string[]): string =>
  `https://www.nicovideo.jp/search/${encodeURIComponent(words.join(" "))}?sort=v&order=d`

export const youtubeSearchUrl = (words: string[]): string =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(words.join(" "))}`

export const contentTreeUrl = (videoId: string): string =>
  `https://commons.nicovideo.jp/works/${videoId}/tree/children`

/** カテゴリごとのニコニコ動画の検索ページ */
export const derivativeSearchUrl = (
  d: Pick<SongDerivatives, "tag">,
  key: DerivativeKind
): string => {
  const kind = derivativeKinds.find((k) => k.key === key)
  return kind?.tag
    ? niconicoTagSearchUrl([d.tag, kind.tag])
    : niconicoKeywordSearchUrl([d.tag, "アンサー"])
}
