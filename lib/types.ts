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
  /** 下ネタ・性的な表現を含む楽曲。一覧や楽曲ページに注意表示を出し、おすすめには載せない */
  explicit?: boolean
  /** 投稿者による動画説明文からの引用（原文どおりの抜粋） */
  quote?: SongQuote
}

export type SongQuote = {
  /** 動画説明文から原文どおりに抜き出した文 */
  text: string
  /** 引用元の動画（videos.json の id） */
  videoId: string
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
  /**
   * サムネイル画像の URL（ニコニコ動画のみ・任意）。新しめの動画は URL にハッシュが付き
   * 動画 ID から組み立てられないため、getthumbinfo API の thumbnail_url（大サイズは末尾 .M）を記録する
   */
  thumbnailUrl?: string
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
