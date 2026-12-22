import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"
import { JsonLd } from "@/components/json-ld"
import type { Metadata } from "next"
import Link from "next/link"
import {
  Breadcrumbs,
  eraPath,
  Section,
  SongGrid,
  songPath,
  songYearPath,
  YearNav,
  YearPager,
  YearTrend,
} from "@/components/archive"
import { repo } from "@/lib/data"

type Props = { params: Promise<{ year: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getSongYears().map((year) => ({ year: String(year) }))

const describe = (year: number): string => {
  const examples = repo
    .getEraHighlightSongs(year, 4)
    .map((s) => `「${s.title}」`)
    .join("")
  return `${examples}など、${year}年に投稿されたボーカロイド楽曲${repo.getSongsByYear(year).length}曲の一覧。動画・ボカロP・関連楽曲へ移動できます。`
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const year = Number((await params).year)
  return pageMetadata({
    title: `${year}年のボカロ曲一覧`,
    description: describe(year),
    path: songYearPath(year),
  })
}

const Page = async ({ params }: Props) => {
  const year = Number((await params).year)
  const years = repo.getSongYears()
  const songs = repo.getSongsByYear(year)
  const era = repo.getEra(year)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${year}年のボカロ曲一覧`,
          description: describe(year),
          url: absoluteUrl(songYearPath(year)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[{ label: "SONG", href: "/song/" }, { label: `${year}年` }]}
      />
      <YearNav
        label="投稿年"
        years={years}
        path={songYearPath}
        current={year}
      />
      <header className="page-header">
        <p className="page-header__eyebrow">SONG {year}</p>
        <h1 className="page-title">{year}年のボカロ曲</h1>
        <p className="lead">
          {year}年に投稿された {songs.length} 曲を投稿日順に掲載しています。
        </p>
        <Link className="section__more" href={eraPath(year)}>
          {year}年の出来事・流行を見る
        </Link>
      </header>
      <YearTrend
        text={era?.songTrend}
        tags={era?.trends}
        songs={songs}
        note={`当サイトに掲載している${year}年の楽曲${songs.length}曲の集計（多い順）。`}
      />
      <Section en="SONGS" title="楽曲一覧" id="songs">
        <SongGrid songs={songs} />
      </Section>
      <YearPager years={years} path={songYearPath} current={year} />
    </>
  )
}

export default Page
