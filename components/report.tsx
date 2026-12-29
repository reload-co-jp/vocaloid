import Link from "next/link"
import { FC } from "react"
import { ProducerNames, songPath, specialPath } from "@/components/archive"
import { repo } from "@/lib/data"
import { getReportChart, reportChartPath } from "@/lib/report"
import { absoluteUrl } from "@/lib/seo"
import { site } from "@/lib/site"
import { videoStats } from "@/lib/song-facts"

export const REPORT_SLUG = "vocaloid-report-2026"

/** MDX から、引用用の HTML とデータの表を付けたグラフ画像を載せる */
export const ReportFigure: FC<{ id: string }> = ({ id }) => {
  const chart = getReportChart(id)
  if (!chart) return null
  const image = reportChartPath(id)
  const alt = `${chart.title}（${chart.subtitle}）の棒グラフ`
  const html = `<a href="${absoluteUrl(specialPath(REPORT_SLUG))}"><img src="${absoluteUrl(image)}" alt="${alt}" width="600"></a><br>出典: <a href="${absoluteUrl(specialPath(REPORT_SLUG))}">${site.name}</a>`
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
              <th scope="col">投稿年</th>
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

/** MDX から、本家動画の再生数の上位曲を載せる */
export const MostViewedSongs: FC<{ limit?: number }> = ({ limit = 10 }) => (
  <ol className="popular-songs">
    {[...videoStats.items]
      .sort((a, b) => b.views - a.views)
      .slice(0, limit)
      .map((stats) => {
        const song = repo.getSong(stats.songId)
        return (
          song && (
            <li key={song.id}>
              <p className="popular-songs__title">
                <Link href={songPath(song.id)}>{song.title}</Link>
              </p>
              <p className="popular-songs__meta">
                <ProducerNames ids={song.producerIds} />
                {" ・ "}
                {song.date.slice(0, 4)}年 ・{" "}
                {stats.views.toLocaleString("ja-JP")}回再生
              </p>
            </li>
          )
        )
      })}
  </ol>
)
