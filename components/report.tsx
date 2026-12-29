import Link from "next/link"
import { FC } from "react"
import { ProducerNames, songPath, specialPath } from "@/components/archive"
import { repo } from "@/lib/data"
import {
  getReportChart,
  mostCoveredPerView,
  mostViewed,
  reportChartPath,
} from "@/lib/report"
import { absoluteUrl } from "@/lib/seo"
import { site } from "@/lib/site"

/** MDX から、引用用の HTML とデータの表を付けたグラフ画像を載せる */
export const ReportFigure: FC<{ id: string }> = ({ id }) => {
  const chart = getReportChart(id)
  if (!chart) return null
  const image = reportChartPath(id)
  const alt = `${chart.title}（${chart.subtitle}）の棒グラフ`
  const article = absoluteUrl(specialPath(chart.slug))
  const html = `<a href="${article}"><img src="${absoluteUrl(image)}" alt="${alt}" width="600"></a><br>出典: <a href="${article}">${site.name}</a>`
  return (
    <figure className="report-figure">
      {/* 静的書き出しで画像の最適化を使わないため、転載しやすい通常の img で載せる */}
      <img src={image} alt={alt} width={1200} height={720} loading="lazy" />
      <figcaption>
        {chart.subtitle}。データ: {chart.source}
      </figcaption>
      <details>
        <summary>データの表</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{chart.rowLabel}</th>
              <th scope="col">値</th>
              <th scope="col">集計した曲数</th>
            </tr>
          </thead>
          <tbody>
            {chart.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}年</th>
                <td>{chart.format(row.value)}</td>
                <td>{row.samples}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <details>
        <summary>このグラフを引用・転載する</summary>
        <p>次の HTML を貼り付けると、出典つきで掲載できます。</p>
        <pre>
          <code>{html}</code>
        </pre>
      </details>
    </figure>
  )
}

/** 楽曲名・ボカロP・年と、集計した値を並べた順位 */
const RankedSongs: FC<{ items: { songId: string; value: string }[] }> = ({
  items,
}) => (
  <ol className="popular-songs">
    {items.map(({ songId, value }) => {
      const song = repo.getSong(songId)
      return (
        song && (
          <li key={song.id}>
            <p className="popular-songs__title">
              <Link href={songPath(song.id)}>{song.title}</Link>
            </p>
            <p className="popular-songs__meta">
              <ProducerNames ids={song.producerIds} />
              {" ・ "}
              {song.date.slice(0, 4)}年 ・ {value}
            </p>
          </li>
        )
      )
    })}
  </ol>
)

/** MDX から、本家動画の再生数の上位曲を載せる */
export const MostViewedSongs: FC<{ limit?: number }> = ({ limit = 10 }) => (
  <RankedSongs
    items={mostViewed.slice(0, limit).map(({ songId, views }) => ({
      songId,
      value: `${views.toLocaleString("ja-JP")}回再生`,
    }))}
  />
)

/** MDX から、再生数のわりに歌ってみたが多い曲を載せる */
export const MostCoveredPerView: FC = () => (
  <RankedSongs
    items={mostCoveredPerView.map(({ songId, count, rate }) => ({
      songId,
      value: `100万回再生あたり${rate.toLocaleString("ja-JP")}件（歌ってみた${count.toLocaleString("ja-JP")}件）`,
    }))}
  />
)
