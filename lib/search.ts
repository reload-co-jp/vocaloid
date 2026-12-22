import type { Producer, Song } from "./types"

export type SearchProducer = {
  id: string
  name: string
  activeFrom: number
  songCount: number
}

export type SearchSong = {
  id: string
  title: string
  date: string
  producerIds: string[]
  explicit?: boolean
}

/** 検索に必要な項目だけを抜き出したデータ（/search-index.json として配信する） */
export type SearchIndex = {
  songs: SearchSong[]
  producers: SearchProducer[]
}

export type SearchResult = {
  songs: SearchSong[]
  producers: SearchProducer[]
}

export const buildSearchIndex = (
  songs: Song[],
  producers: Producer[]
): SearchIndex => {
  const counts = new Map<string, number>()
  songs
    .flatMap((s) => s.producerIds)
    .forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1))
  return {
    songs: songs.map(({ id, title, date, producerIds, explicit }) => ({
      id,
      title,
      date,
      producerIds,
      ...(explicit ? { explicit } : {}),
    })),
    producers: producers.map(({ id, name, activeFrom }) => ({
      id,
      name,
      activeFrom,
      songCount: counts.get(id) ?? 0,
    })),
  }
}

/**
 * 表記ゆれを吸収する。全角・半角、大文字・小文字、ひらがな・カタカナを区別せず、
 * 記号と空白は無視する（「DECO*27」を「deco27」で探せるようにする）。
 * 記号だけの文字列は、空にならないように記号を残す
 */
export const normalize = (text: string): string => {
  const folded = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s/g, "")
  return folded.replace(/[\p{P}\p{S}]/gu, "") || folded
}

/** 名前との一致が強いほど小さい。名前以外（ID・ボカロP名）だけの一致は最後にする */
const rank = (name: string, query: string): number => {
  if (name === query) return 0
  if (name.startsWith(query)) return 1
  return name.includes(query) ? 2 : 3
}

/**
 * 検索用の文字列を前もって正規化し、検索する関数を返す。
 * 空白で区切った語をすべて含むものを、名前との一致が強い順に返す。
 * ID はローマ字や英題なので、「senbonzakura」のような入力でも見つかる
 */
export const createSearcher = (index: SearchIndex) => {
  const producerKeys = new Map(
    index.producers.map((p) => [p.id, [normalize(p.name), normalize(p.id)]])
  )
  const producers = index.producers.map((item) => ({
    item,
    name: normalize(item.name),
    keys: producerKeys.get(item.id) ?? [],
  }))
  const songs = index.songs.map((item) => {
    const name = normalize(item.title)
    return {
      item,
      name,
      keys: [
        name,
        normalize(item.id),
        ...item.producerIds.flatMap((id) => producerKeys.get(id) ?? []),
      ],
    }
  })

  return (query: string): SearchResult => {
    const words = query.split(/\s+/).map(normalize).filter(Boolean)
    // 「Bad ∞ End ∞ Night」のような曲名のため、文字を含む語があれば記号だけの語は無視する
    const lettered = words.filter((word) => /[^\p{P}\p{S}]/u.test(word))
    const terms = lettered.length > 0 ? lettered : words
    const whole = normalize(query)
    const find = <T>(
      entries: { item: T; name: string; keys: string[] }[]
    ): T[] =>
      terms.length === 0
        ? []
        : entries
            .filter(({ keys }) =>
              terms.every((term) => keys.some((key) => key.includes(term)))
            )
            .map(({ item, name }) => ({ item, rank: rank(name, whole) }))
            .sort((a, b) => a.rank - b.rank)
            .map(({ item }) => item)
    return { songs: find(songs), producers: find(producers) }
  }
}
