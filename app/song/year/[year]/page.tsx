import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"
import { JsonLd } from "@/components/json-ld"
import type { Metadata } from "next"
import Link from "next/link"
import {
  Breadcrumbs,
  eraPath,
  SongGrid,
  songPath,
  songYearPath,
  YearNav,
  YearPager,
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
      <SongGrid songs={songs} />
      <YearPager years={years} path={songYearPath} current={year} />
    </>
  )
}

export default Page
