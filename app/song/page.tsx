import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import { Breadcrumbs, songYearPath, YearCards } from "@/components/archive"
import { repo } from "@/lib/data"

export const metadata: Metadata = pageMetadata({
  title: "楽曲データベース",
  description:
    "2007〜2026年のボーカロイド代表曲を年代別に一覧。動画・ボカロP・関連楽曲へ移動できます。",
  path: "/song/",
})

const Page = () => (
  <>
    <Breadcrumbs items={[{ label: "SONG" }]} />
    <h1 className="page-title">楽曲データベース</h1>
    <p className="lead">
      収録楽曲 {repo.getSongs().length}{" "}
      曲を投稿年ごとに掲載しています。年を選んでください。
    </p>
    <YearCards
      items={repo.getSongYears().map((year) => ({
        year,
        href: songYearPath(year),
        title: repo.getEra(year)?.title ?? `${year}年の楽曲`,
        count: `${repo.getSongsByYear(year).length}曲`,
        summary: `${repo
          .getEraHighlightSongs(year, 3)
          .map((s) => `「${s.title}」`)
          .join("")}など`,
      }))}
    />
  </>
)

export default Page
