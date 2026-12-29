import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs, eraPath, Timeline } from "@/components/archive"
import { repo } from "@/lib/data"

export const metadata: Metadata = pageMetadata({
  title: "ボカロの歴史年表（2007〜2026年）",
  description:
    "2007年の初音ミク発売から2026年まで、ボカロ文化の主要な出来事を年表でたどる。鏡音リン・レン、巡音ルカ、GUMI、IAの発売、マジカルミライなどのライブ、プロジェクトセカイやボカコレ、Project VOLTAGE、ヒット曲など、関連する楽曲・ボカロPへ移動できます。",
  path: "/history/",
})

const Page = () => {
  const eras = repo.getEras()
  return (
    <>
      <Breadcrumbs items={[{ label: "HISTORY" }]} />
      <h1 className="page-title">ボカロの歴史年表</h1>
      <p className="lead">
        ボカロ文化の主要な出来事を年ごとにたどります。出来事から関連する楽曲やボカロPのページへ移動できます。
      </p>
      <nav aria-label="年の移動" className="era-nav">
        <ul>
          {eras.map((era) => (
            <li key={era.year}>
              <a href={`#y${era.year}`}>{era.year}</a>
            </li>
          ))}
        </ul>
      </nav>
      {eras.map((era) => (
        <section
          key={era.year}
          id={`y${era.year}`}
          className="section history-year"
        >
          <div className="section__head">
            <h2>
              {era.year}年 <small>{era.title}</small>
            </h2>
            <Link className="section__more" href={eraPath(era.year)}>
              {era.year}年のアーカイブ →
            </Link>
          </div>
          <Timeline events={repo.getEventsByYear(era.year)} />
          <details className="history-songs">
            <summary>
              {era.year}年の楽曲（{repo.getSongsByYear(era.year).length}曲）
            </summary>
            <ul>
              {repo.getSongsByYear(era.year).map((s) => (
                <li key={s.id}>
                  <Link href={`/song/${s.id}/`}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </details>
        </section>
      ))}
    </>
  )
}

export default Page
