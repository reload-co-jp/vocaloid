import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import {
  Breadcrumbs,
  DuetNav,
  eraPath,
  genrePath,
  GenreNav,
  Section,
  VoicebankNav,
  YearCards,
} from "@/components/archive"
import { SearchForm } from "@/components/search-form"
import { RankingNav } from "@/components/song-ranking"
import { ThemeNav } from "@/components/themes"
import { repo } from "@/lib/data"

export const metadata: Metadata = pageMetadata({
  title: "ボカロ曲一覧・楽曲データベース",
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
      曲を掲載しています。曲名・ボカロP名で検索するか、ジャンル・歌声・投稿年を選んでください。
    </p>
    <SearchForm />
    <Section
      title="人気曲から探す"
      id="ranking"
      more={{ href: "/ranking/", label: "人気曲ランキング" }}
    >
      <RankingNav />
    </Section>
    <Section
      title="目的・気分から探す"
      id="theme"
      more={{ href: "/theme/", label: "目的別おすすめ曲" }}
    >
      <ThemeNav />
    </Section>
    <Section title="ジャンルから探す" id="genre">
      <GenreNav path={genrePath} />
    </Section>
    <Section
      title="歌声から探す"
      id="voicebank"
      more={{ href: "/voicebank/", label: "歌声別一覧" }}
    >
      <VoicebankNav />
    </Section>
    <Section
      title="デュエット曲を探す"
      id="duet"
      more={{ href: "/duet/", label: "デュエット曲一覧" }}
    >
      <DuetNav duets={repo.getDuets()} />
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
