import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import { Breadcrumbs, eraPath, Section, SongGrid } from "@/components/archive"
import { repo } from "@/lib/data"

export const metadata: Metadata = pageMetadata({
  title: "楽曲データベース",
  description:
    "2007〜2025年のボーカロイド代表曲を年代別に一覧。動画・ボカロP・関連楽曲へ移動できます。",
  path: "/song/",
})

const Page = () => (
  <>
    <Breadcrumbs items={[{ label: "SONG" }]} />
    <h1 className="page-title">楽曲データベース</h1>
    <p className="lead">
      収録楽曲 {repo.getSongs().length} 曲を年代順に掲載しています。
    </p>
    {repo.getEras().map((era) => (
      <Section
        key={era.year}
        en={String(era.year)}
        title={era.title}
        id={`y${era.year}`}
        more={{ href: eraPath(era.year), label: `${era.year}年のアーカイブ` }}
      >
        <SongGrid songs={repo.getSongsByYear(era.year)} />
      </Section>
    ))}
  </>
)

export default Page
