import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import {
  Breadcrumbs,
  eraPath,
  genrePath,
  GenreNav,
  Section,
  YearCards,
} from "@/components/archive"
import { SearchForm } from "@/components/search-form"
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
      曲を掲載しています。曲名・ボカロP名で検索するか、ジャンルか投稿年を選んでください。
    </p>
    <SearchForm />
    <Section title="ジャンルから探す" id="genre">
      <GenreNav path={genrePath} />
    </Section>
    <Section title="投稿年から探す" id="year">
      <YearCards
        items={repo.getSongYears().map((year) => ({
          year,
          href: eraPath(year),
          title: repo.getEra(year)?.title ?? `${year}年の楽曲`,
          count: `${repo.getSongsByYear(year).length}曲`,
          summary: `${repo
            .getEraHighlightSongs(year, 3)
            .map((s) => `「${s.title}」`)
            .join("")}など`,
        }))}
      />
    </Section>
  </>
)

export default Page
