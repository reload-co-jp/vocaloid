import derivativesJson from "@/data/derivatives.json"
import type {
  DerivativeKind,
  DerivativesDataset,
  Song,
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

/** ランキングページを作るカテゴリ（アンサーソングは件数が少ないため除く） */
export const rankingKinds = derivativeKinds.filter((k) => k.key !== "answer")

/** ランキングページに載せる曲数 */
export const RANKING_SIZE = 100

export const derivativeLabel = (key: DerivativeKind): string =>
  derivativeKinds.find((k) => k.key === key)?.label ?? key

const byId = new Map(derivatives.items.map((d) => [d.songId, d]))

export const getDerivatives = (songId: string): SongDerivatives | undefined =>
  byId.get(songId)

/**
 * タグ検索で同じタグとして扱われる表記にそろえる（ひらがな→カタカナ、全角・半角、大文字・小文字）。
 * ニコニコ動画のタグ検索は「ハグ」と「はぐ」を区別しない
 */
const tagKey = (tag: string): string =>
  tag
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u3041-\u3096]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) + 0x60)
    )

const songIdsByTag = new Map<string, string[]>()
for (const d of derivatives.items) {
  const key = tagKey(d.tag)
  songIdsByTag.set(key, [...(songIdsByTag.get(key) ?? []), d.songId])
}

/** 同じタグで集計されたため、件数が混ざっている別の楽曲の ID */
export const getSharedTagSongIds = (songId: string): string[] => {
  const d = byId.get(songId)
  if (!d) return []
  return (songIdsByTag.get(tagKey(d.tag)) ?? []).filter((id) => id !== songId)
}

/** 件数が参考値で、ランキング・順位から除く楽曲（一般的な曲名・同じタグの別曲がある） */
export const isReferenceOnly = (d: SongDerivatives): boolean =>
  !!d.ambiguous || getSharedTagSongIds(d.songId).length > 0

/** カテゴリ別の件数ランキング（件数の多い順。件数が参考値の曲は除く） */
export const derivativeRanking = (
  key: DerivativeKind,
  limit = 10
): SongDerivatives[] =>
  [...derivatives.items]
    .filter((d) => d[key].count > 0 && !isReferenceOnly(d))
    .sort((a, b) => b[key].count - a[key].count)
    .slice(0, limit)

/** songs を件数の多い順に並べた定番曲（件数が0か参考値の曲と explicit の曲は除く） */
export const popularSongs = (
  songs: Song[],
  key: DerivativeKind,
  limit = 10
): { song: Song; count: number }[] =>
  songs
    .flatMap((song) => {
      const d = byId.get(song.id)
      return d && !song.explicit && !isReferenceOnly(d) && d[key].count > 0
        ? [{ song, count: d[key].count }]
        : []
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)

/** その楽曲のカテゴリ内順位（1 始まり。件数 0 は undefined） */
export const derivativeRank = (
  songId: string,
  key: DerivativeKind
): number | undefined => {
  const d = byId.get(songId)
  if (!d || isReferenceOnly(d) || d[key].count === 0) return undefined
  return (
    derivatives.items.filter(
      (o) => !isReferenceOnly(o) && o[key].count > d[key].count
    ).length + 1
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

/**
 * ボカロPの楽曲の派生動画をカテゴリ別に合計する。
 * 件数が参考値の曲（一般的な曲名・同じタグの別曲がある）は合計と最多曲から除く
 */
export const summarizeDerivatives = (songIds: string[]) => {
  const items = songIds.flatMap((id) => {
    const d = byId.get(id)
    return d ? [d] : []
  })
  const counted = items.filter((d) => !isReferenceOnly(d))
  return {
    /** 集計対象の楽曲数 */
    songCount: counted.length,
    /** 件数が参考値のため除外した楽曲 */
    excludedSongIds: items.filter(isReferenceOnly).map((d) => d.songId),
    kinds: derivativeKinds.map(({ key, label }) => {
      const top = [...counted].sort((a, b) => b[key].count - a[key].count)[0]
      return {
        key,
        label,
        total: counted.reduce((sum, d) => sum + d[key].count, 0),
        top:
          top && top[key].count > 0
            ? { songId: top.songId, count: top[key].count }
            : undefined,
      }
    }),
  }
}
