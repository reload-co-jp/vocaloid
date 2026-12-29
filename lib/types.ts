/** 日付は "YYYY" / "YYYY-MM" / "YYYY-MM-DD" のいずれか */
export type PartialDate = string

/** 楽曲のジャンル（ジャンル別ページの URL に id を使う） */
export type Genre = {
  id: string
  /** songs.json / producers.json の genres に書く名前 */
  name: string
  /** ジャンル自体の説明 */
  description: string
  /** description を百科事典などで調べて書いたときの出典 URL */
  descriptionSource?: string
  /** ボカロとの関係。特筆することがなければ省略する */
  vocaloid?: string
}

/** 歌声ライブラリ（歌声別ページの URL に id を使う） */
export type Voicebank = {
  id: string
  /** songs.json の voicebanks に書く名前 */
  name: string
  /** 発売日。重音テトのように製品より先にキャラクターが生まれた場合はその日 */
  debutAt: PartialDate
  /** 歌声ライブラリ・キャラクターの説明 */
  description: string
  /** description を調べて書いたときの出典 URL */
  descriptionSource?: string
  /** 掲載曲の傾向・代表曲の説明 */
  songTrend: string
}

/** 2人組の歌声の曲（デュエット曲ページの URL に id を使う） */
export type Duet = {
  id: string
  /** voicebanks.json の id */
  voicebankIds: [string, string]
  /** 2人が歌う曲の傾向・代表曲の説明 */
  description: string
}

export type Song = {
  id: string
  title: string
  producerIds: string[]
  date: PartialDate
  voicebanks: string[]
  genres: string[]
  description: string
  /** description を紹介記事などで調べて書いたときの出典 URL */
  descriptionSource?: string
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
  /**
   * 作風・得意とするジャンル（ボカロP紹介記事・百科事典などで調べたもの）。
   * 未調査のボカロPは省略し、画面では楽曲のジャンルの集計を表示する
   */
  genres?: string[]
  /** genres の出典 URL（genres を書くときは必須） */
  genresSource?: string
  /**
   * 発表してきた曲の傾向・作風の説明（紹介記事などを要約したもの）。
   * 未調査のボカロPは省略する
   */
  style?: string
  /** style の出典 URL（style を書くときは必須） */
  styleSource?: string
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
  /** その年に投稿された楽曲の傾向・特徴（/era/[year]/ に表示。楽曲がある年は必須） */
  songTrend?: string
  /** その年に活動を始めたボカロPの傾向・特徴（/producer/year/[year]/ に表示。該当者がいる年は必須） */
  producerTrend?: string
}

/** ゲームの収録曲。当サイトに掲載していない曲（ボカロ以外の曲を含む）は songId を省略する */
export type GameTrack = {
  /** ゲーム内での表記 */
  title: string
  /** ゲーム内での作曲者・アーティストの表記 */
  credit?: string
  songId?: string
  /** そのゲームのための書き下ろし楽曲 */
  original?: boolean
  /** 書き下ろし楽曲を担当するゲーム内のユニット */
  unit?: string
}

/** ボカロ曲を収録しているゲーム */
export type Game = {
  id: string
  name: string
  shortName: string
  releasedAt: PartialDate
  platforms: string[]
  developer: string
  /** 収録曲の一覧を載せた特集記事（content/specials/ のファイル名） */
  specialSlug: string
  /** 収録曲を調べた日 */
  asOf: PartialDate
  /** 収録曲の出典 URL */
  source: string
  sourceLabel: string
  /** 追加された年や追加コンテンツごとの収録曲 */
  groups: { label: string; songs: GameTrack[] }[]
}

/** ライブで披露された曲 */
export type SetlistTrack = {
  /** 披露されたときの曲名（別バージョンの表記を含む） */
  title: string
  songId: string
  /** 一部の公演だけで歌われた場合の公演日など */
  note?: string
  encore?: boolean
}

export type ConcertVenue = {
  /** 会場のある都市などの呼び名 */
  name: string
  place: string
  startAt: PartialDate
  endAt?: PartialDate
}

/** ライブ（「マジカルミライ」の各年の公演）とセットリスト */
export type Concert = {
  id: string
  name: string
  /** 楽曲ページなどに並べる短い名前（年など） */
  shortName: string
  venues: ConcertVenue[]
  themeSongId?: string
  /** 楽曲コンテストのグランプリ曲 */
  contestSongId?: string
  /** セットリストの出典 URL */
  source: string
  /** 曲目を掲載している公式サイト（Blu-ray / DVD の特設サイト） */
  officialUrl?: string
  /** セットリストを載せた特集記事（content/specials/ のファイル名） */
  specialSlug: string
  /** 公演地でセットリストが大きく違うときだけ label を付けて分ける */
  setlists: { label?: string; songs: SetlistTrack[] }[]
}

/** 目的・気分別の選曲ページ */
export type Theme = {
  id: string
  /** ナビゲーションに並べる短い名前 */
  name: string
  title: string
  description: string
  /** 選曲の基準 */
  criteria: string
  songs: { songId: string; reason: string }[]
}

/** 楽曲の詳しい解説。制作情報は sourceVideoId の動画の説明文による */
export type SongNote = {
  songId: string
  text: string
  sourceVideoId: string
}

/** 本家動画の再生数など（scripts/fetch-video-stats.mjs で生成） */
export type VideoStats = {
  songId: string
  videoId: string
  views: number
  mylists: number
  seconds: number
}

/** CD の収録曲。当サイトに掲載していない曲は songId を省略する */
export type AlbumTrack = {
  /** CD での曲名（別バージョンの表記を含む） */
  title: string
  /** 作者の表記（コンピレーションで、掲載していない曲だけに書く） */
  credit?: string
  songId?: string
}

/** compilation: 複数のボカロPの曲を集めたCD / artist: ボカロP自身の作品 */
export type AlbumKind = "compilation" | "artist"

/** ボカロ曲を収録した市販の CD */
export type Album = {
  id: string
  title: string
  artist: string
  kind: AlbumKind
  releasedAt: PartialDate
  label?: string
  /** 収録曲の出典 URL */
  source: string
  /** 収録曲の一覧を載せた特集記事（content/specials/ のファイル名） */
  specialSlug: string
  /** 収録順。特典の DVD は含めない */
  tracks: AlbumTrack[]
}

/** product: 商品・企業 / place: 地域・施設 / game: ゲーム / media: アニメ・漫画・番組など / racing: モータースポーツ */
export type TieupCategory = "product" | "place" | "game" | "media" | "racing"

/** 企業・商品・作品などとのタイアップと、その楽曲 */
export type Tieup = {
  id: string
  category: TieupCategory
  /** タイアップ先の企業・商品・作品の名前 */
  client: string
  /** 発表順。note は実施年や担当キャラクターなど、source はタイアップを確認した出典 URL */
  songs: { songId: string; note?: string; source: string }[]
}

/** 派生動画のカテゴリ（ニコニコ動画のタグで集計） */
export type DerivativeKind =
  "utattemita" | "ensoushitemita" | "odottemita" | "mmd" | "answer"

export type DerivativeVideo = {
  /** ニコニコ動画の動画 ID */
  id: string
  title: string
  views: number
  publishedAt?: PartialDate
}

export type DerivativeStats = {
  /** 該当する動画の件数 */
  count: number
  /** 最も早く投稿された動画の投稿日 */
  firstAt?: PartialDate
  /** 再生数上位の動画 */
  top: DerivativeVideo[]
}

/** 楽曲ごとの派生動画の集計（scripts/fetch-derivatives.mjs で生成） */
export type SongDerivatives = {
  songId: string
  /** 集計に使った楽曲タグ */
  tag: string
  /** 楽曲タグが付いた動画の総数（本家・派生を問わない） */
  tagTotal: number
  /** 曲名が一般的な語で、別の意味の動画も多く件数に含まれている可能性がある */
  ambiguous?: boolean
  originalVideoId: string
  /** コンテンツツリーで本家動画を親作品に登録している子作品の数 */
  treeChildren: number | null
} & Record<DerivativeKind, DerivativeStats>

export type DerivativesDataset = {
  fetchedAt: string
  source: "niconico"
  items: SongDerivatives[]
}

/** 有名なカバー動画（歌ってみた）。scripts/fetch-covers.mjs で収集し、YouTube の動画は手で選ぶ */
export type Cover = {
  songId: string
  platform: VideoPlatform
  videoId: string
  /** 投稿時の動画タイトル */
  title: string
  /** 投稿者名・チャンネル名 */
  author?: string
  publishedAt?: PartialDate
  /** 収集した時点の再生数（ニコニコ動画のみ） */
  views?: number
  /** ID から組み立てられないサムネイル画像の URL（ニコニコ動画のみ） */
  thumbnailUrl?: string
}

export type CoversDataset = {
  fetchedAt: string
  items: Cover[]
}
