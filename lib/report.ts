import { repo, yearOf } from "./data"
import { derivatives, isReferenceOnly } from "./derivatives"
import { videoStats } from "./song-facts"

export type ReportRow = { label: string; value: number; samples: number }

export type ReportChart = {
  id: string
  title: string
  /** 縦軸・値の意味 */
  subtitle: string
  source: string
  /** 縦軸の目盛り */
  ticks: number[]
  format: (value: number) => string
  rows: ReportRow[]
}

export const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

const groupByYear = <T extends { songId: string }>(items: T[]) => {
  const groups = new Map<number, T[]>()
  items.forEach((item) => {
    const song = repo.getSong(item.songId)
    if (!song) return
    const year = yearOf(song.date)
    groups.set(year, [...(groups.get(year) ?? []), item])
  })
  return [...groups].sort((a, b) => a[0] - b[0])
}

const lengths = groupByYear(videoStats.items)
const minutes = (seconds: number): string =>
  `${Math.floor(Math.round(seconds) / 60)}分${String(Math.round(seconds) % 60).padStart(2, "0")}秒`

const SHORT_SECONDS = 180

export const reportCharts: ReportChart[] = [
  {
    id: "length",
    title: "ボカロ曲の長さは短くなっている",
    subtitle: "投稿年ごとの動画の長さの中央値",
    source: `ニコニコ動画の本家動画${videoStats.items.length.toLocaleString("ja-JP")}本（${videoStats.fetchedAt} 集計）`,
    ticks: [0, 60, 120, 180, 240, 300],
    format: minutes,
    rows: lengths.map(([year, items]) => ({
      label: String(year),
      value: median(items.map((i) => i.seconds)),
      samples: items.length,
    })),
  },
  {
    id: "short-songs",
    title: "3分未満の曲は2021年から急増",
    subtitle: "投稿年ごとの、3分未満の動画の割合",
    source: `ニコニコ動画の本家動画${videoStats.items.length.toLocaleString("ja-JP")}本（${videoStats.fetchedAt} 集計）`,
    ticks: [0, 10, 20, 30, 40, 50],
    format: (v) => `${Math.round(v)}%`,
    rows: lengths.map(([year, items]) => ({
      label: String(year),
      value:
        (items.filter((i) => i.seconds < SHORT_SECONDS).length / items.length) *
        100,
      samples: items.length,
    })),
  },
  {
    id: "mmd",
    title: "2014年以降、MMD で広がる曲が増えた",
    subtitle: "投稿年ごとの、歌ってみた100件あたりの MMD 動画の件数",
    source: `ニコニコ動画のタグ検索（${derivatives.fetchedAt} 集計、件数が参考値の曲を除く）`,
    ticks: [0, 20, 40, 60],
    format: (v) => `${Math.round(v)}件`,
    rows: groupByYear(derivatives.items.filter((d) => !isReferenceOnly(d))).map(
      ([year, items]) => ({
        label: String(year),
        value:
          (items.reduce((sum, d) => sum + d.mmd.count, 0) /
            items.reduce((sum, d) => sum + d.utattemita.count, 0)) *
          100,
        samples: items.length,
      })
    ),
  },
]

export const getReportChart = (id: string): ReportChart | undefined =>
  reportCharts.find((c) => c.id === id)

export const reportChartPath = (id: string): string => `/report/${id}/chart.png`
