import reportJson from "@/data/report-2026.json"

export type ReportRow = { label: string; value: number; samples: number }

export type ReportChart = {
  id: string
  /** グラフを載せている特集記事 */
  slug: string
  title: string
  /** 縦軸・値の意味 */
  subtitle: string
  source: string
  /** 横軸（年）の意味 */
  rowLabel: string
  /** 縦軸の目盛り */
  ticks: number[]
  format: (value: number) => string
  rows: ReportRow[]
}

const minutes = (seconds: number): string =>
  `${Math.floor(Math.round(seconds) / 60)}分${String(Math.round(seconds) % 60).padStart(2, "0")}秒`
const percent = (value: number): string => `${Math.round(value)}%`

const GENERAL = "vocaloid-report-2026"
const COVERS = "vocaloid-report-covers-2026"
const TITLES = "vocaloid-report-titles-2026"
const VOICES = "vocaloid-report-voices-2026"
const SEKAI = "vocaloid-report-project-sekai-2026"
const MIRAI = "vocaloid-report-magical-mirai-2026"

const VIDEO_SOURCE = "ニコニコ動画の本家動画1,554本（2026-12-29 集計）"
const TITLE_SOURCE = "ボカロアーカイブの掲載曲1,680曲（2026-12-29 集計）"
const VOICE_SOURCE = "ボカロアーカイブの掲載曲1,680曲（2026-12-31 集計）"
const COVER_SOURCE =
  "ニコニコ動画のタグ検索（2026-12-24 集計、件数が参考値の曲を除く）"
const SEKAI_SOURCE =
  "投稿日のわかる、書き下ろし以外の収録曲（2026-12-22 時点の収録曲を集計）"
const MIRAI_SOURCE = "マジカルミライ全14回のセットリスト（2026-12-29 集計）"

const PERCENT_50 = [0, 10, 20, 30, 40, 50]

type ChartDefinition = Omit<ReportChart, "rows"> & {
  id: keyof typeof reportJson.charts
}

const definitions: ChartDefinition[] = [
  {
    id: "length",
    slug: GENERAL,
    title: "ボカロ曲の長さは短くなっている",
    subtitle: "投稿年ごとの動画の長さの中央値",
    source: VIDEO_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 60, 120, 180, 240, 300],
    format: minutes,
  },
  {
    id: "short-songs",
    slug: GENERAL,
    title: "3分未満の曲は2021年から急増",
    subtitle: "投稿年ごとの、3分未満の動画の割合",
    source: VIDEO_SOURCE,
    rowLabel: "投稿年",
    ticks: PERCENT_50,
    format: percent,
  },
  {
    id: "mmd",
    slug: GENERAL,
    title: "2014年以降、MMD で広がる曲が増えた",
    subtitle: "投稿年ごとの、歌ってみた100件あたりの MMD 動画の件数",
    source: COVER_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 20, 40, 60],
    format: (v) => `${Math.round(v)}件`,
  },
  {
    id: "cover-count",
    slug: COVERS,
    title: "歌ってみたが最も多いのは2010年の曲",
    subtitle: "投稿年ごとの、1曲あたりの歌ってみたの件数の中央値",
    source: COVER_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 100, 200, 300],
    format: (v) => `${Math.round(v)}件`,
  },
  {
    id: "cover-first-week",
    slug: COVERS,
    title: "歌ってみたがある曲の8割は、1週間以内に歌われた",
    subtitle:
      "投稿年ごとの、最初の歌ってみたが7日以内に投稿された曲の割合（歌ってみたがある曲のみ）",
    source: COVER_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 20, 40, 60, 80, 100],
    format: percent,
  },
  {
    id: "dance",
    slug: COVERS,
    title: "踊ってみたの割合は、2014年の曲が最も高い",
    subtitle: "投稿年ごとの、歌ってみた100件あたりの踊ってみたの件数",
    source: COVER_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 10, 20, 30, 40],
    format: (v) => `${Math.round(v)}件`,
  },
  {
    id: "instrument",
    slug: COVERS,
    title: "演奏してみたの割合は、2007年の曲が最も高い",
    subtitle: "投稿年ごとの、歌ってみた100件あたりの演奏してみたの件数",
    source: COVER_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 5, 10, 15, 20],
    format: (v) => (Number.isInteger(v) ? `${v}件` : `${v.toFixed(1)}件`),
  },
  {
    id: "title-katakana",
    slug: TITLES,
    title: "カタカナだけの曲名は2016年から増えた",
    subtitle: "投稿年ごとの、カタカナだけの曲名の割合",
    source: TITLE_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 20, 40, 60],
    format: percent,
  },
  {
    id: "title-length",
    slug: TITLES,
    title: "曲名は2015年を境に短くなった",
    subtitle: "投稿年ごとの曲名の平均文字数（記号と空白を除く）",
    source: TITLE_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 2, 4, 6, 8, 10],
    format: (v) => (Number.isInteger(v) ? `${v}字` : `${v.toFixed(1)}字`),
  },
  {
    id: "voice-miku",
    slug: VOICES,
    title: "初音ミクの割合は、2013年を底に再び増えた",
    subtitle: "投稿年ごとの、初音ミクが歌う曲の割合（ほかの歌声との曲を含む）",
    source: VOICE_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 20, 40, 60, 80, 100],
    format: percent,
  },
  {
    id: "voice-others",
    slug: VOICES,
    title: "ミクたち6人以外の歌声だけの曲は、2012年が最も多い",
    subtitle:
      "投稿年ごとの、ミク・リン・レン・ルカ・KAITO・MEIKO が歌わない曲の割合",
    source: VOICE_SOURCE,
    rowLabel: "投稿年",
    ticks: PERCENT_50,
    format: percent,
  },
  {
    id: "voice-gumi",
    slug: VOICES,
    title: "GUMI の曲は2011〜2014年に集まっている",
    subtitle: "投稿年ごとの、GUMI が歌う曲の割合（ほかの歌声との曲を含む）",
    source: VOICE_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 10, 20, 30],
    format: percent,
  },
  {
    id: "voice-teto",
    slug: VOICES,
    title: "重音テトの曲は2023年から急に増えた",
    subtitle: "投稿年ごとの、重音テトが歌う曲の割合（ほかの歌声との曲を含む）",
    source: VOICE_SOURCE,
    rowLabel: "投稿年",
    ticks: [0, 5, 10, 15, 20],
    format: percent,
  },
  {
    id: "sekai-new-songs",
    slug: SEKAI,
    title: "プロセカに入る新しい曲が増えている",
    subtitle:
      "追加年ごとの、前年以降に投稿された曲の割合（書き下ろし曲を除く）",
    source: SEKAI_SOURCE,
    rowLabel: "追加年",
    ticks: PERCENT_50,
    format: percent,
  },
  {
    id: "sekai-song-years",
    slug: SEKAI,
    title: "プロセカで遊べる曲は、2007年からの全年代にわたる",
    subtitle: "プロセカ収録曲の投稿年別の曲数（書き下ろし曲を除く）",
    source: SEKAI_SOURCE,
    rowLabel: "投稿年",
    ticks: PERCENT_50,
    format: (v) => `${v}曲`,
  },
  {
    id: "mirai-first",
    slug: MIRAI,
    title: "2021年以降、初めて歌われる曲は半分以下に",
    subtitle: "開催年ごとの、マジカルミライで初めて歌われた曲の割合",
    source: MIRAI_SOURCE,
    rowLabel: "開催年",
    ticks: [0, 20, 40, 60, 80],
    format: percent,
  },
  {
    id: "mirai-age",
    slug: MIRAI,
    title: "マジカルミライの曲は、発表から年数のたった曲が中心に",
    subtitle: "開催年ごとの、曲の発表から披露までの年数の中央値",
    source: MIRAI_SOURCE,
    rowLabel: "開催年",
    ticks: [0, 2, 4, 6, 8, 10],
    format: (v) => `${v}年`,
  },
]

export const reportCharts: ReportChart[] = definitions.map((d) => ({
  ...d,
  rows: reportJson.charts[d.id],
}))

/** 本家動画の再生数の上位曲 */
export const mostViewed: { songId: string; views: number }[] =
  reportJson.mostViewed

/** 再生数のわりに歌ってみたが多い曲（rate は本家動画100万回再生あたりの件数） */
export const mostCoveredPerView: {
  songId: string
  count: number
  rate: number
}[] = reportJson.mostCoveredPerView

export const getReportChart = (id: string): ReportChart | undefined =>
  reportCharts.find((c) => c.id === id)

export const reportChartPath = (id: string): string => `/report/${id}/chart.png`
