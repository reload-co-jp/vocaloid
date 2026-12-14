/** 日付は "YYYY" / "YYYY-MM" / "YYYY-MM-DD" のいずれか */
export type PartialDate = string

export type Song = {
  id: string
  title: string
  producerIds: string[]
  date: PartialDate
  voicebanks: string[]
  genres: string[]
  description: string
  relatedSongIds: string[]
  featured?: boolean
}

export type VideoPlatform = "niconico" | "youtube"

export type Video = {
  id: string
  songId: string
  platform: VideoPlatform
  videoId: string
  /** original: 本家投稿 / official: 公式の別アップロード / alternate: 別バージョン */
  kind: "original" | "official" | "alternate"
  label: string
  publishedAt?: PartialDate
}

export type Producer = {
  id: string
  name: string
  profile: string
  activeFrom: number
  relatedProducerIds: string[]
}

export type EventCategory = "release" | "song" | "culture" | "media" | "live"

export type HistoryEvent = {
  id: string
  date: PartialDate
  title: string
  description: string
  category: EventCategory
  songIds: string[]
  producerIds: string[]
}

export type Era = {
  year: number
  title: string
  summary: string
  description: string
  trends: string[]
}
