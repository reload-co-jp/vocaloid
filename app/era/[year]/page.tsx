import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"
import { JsonLd } from "@/components/json-ld"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  eraPath,
  ProducerGrid,
  Section,
  SongGrid,
  songPath,
  Tags,
  Timeline,
  YearNav,
  YearPager,
  YearTrend,
} from "@/components/archive"
import { PopularSongs } from "@/components/popular-songs"
import { RandomPlaylist } from "@/components/random-playlist"
import { repo } from "@/lib/data"
import { popularSongs } from "@/lib/derivatives"

type Props = { params: Promise<{ year: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getEras().map((e) => ({ year: String(e.year) }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const era = repo.getEra(Number((await params).year))
  if (!era) return {}
  const songs = repo.getSongsByYear(era.year)
  const examples = repo
    .getEraHighlightSongs(era.year, 4)
    .map((s) => `「${s.title}」`)
    .join("")
  return pageMetadata({
    title: `${era.year}年のボカロ人気曲・代表曲一覧`,
    description: `${era.summary}${examples}など${era.year}年のボカロ曲${songs.length}曲の一覧と、出来事・ボカロPを紹介。`,
    path: eraPath(era.year),
    image: `${eraPath(era.year)}og.png`,
  })
}

const Page = async ({ params }: Props) => {
  const year = Number((await params).year)
  const era = repo.getEra(year)
  if (!era) notFound()
  const years = repo.getEras().map((e) => e.year)
  const songs = repo.getSongsByYear(year)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${year}年のボカロ曲 ${era.title}`,
          description: era.description,
          url: absoluteUrl(eraPath(year)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[{ label: "ERA", href: "/history/" }, { label: `${year}年` }]}
      />
      <YearNav label="年代" years={years} path={eraPath} current={year} />
      <header className="page-header">
        <p className="page-header__eyebrow">ERA {year}</p>
        <h1 className="page-title">
          {year}年のボカロ曲 <span>{era.title}</span>
        </h1>
        <p className="lead">{era.description}</p>
        <Tags items={era.trends} label="この年の流行・ジャンル" />
      </header>

      <PopularSongs
        label={`${year}年`}
        items={popularSongs(songs, "utattemita")}
      />

      <YearTrend
        text={era.songTrend}
        songs={songs}
        note={`当サイトに掲載している${year}年の楽曲${songs.length}曲の集計（多い順）。`}
      />

      <Section en="PLAYLIST" title="ランダムプレイリスト" id="playlist">
        <RandomPlaylist
          label={`${year}年`}
          tracks={repo.getPlaylistTracks(songs)}
        />
      </Section>

      <Section en="SONGS" title={`楽曲一覧（${songs.length}曲）`} id="songs">
        <SongGrid songs={songs} />
      </Section>

      <Section en="EVENTS" title="主な出来事" id="events">
        <Timeline events={repo.getEventsByYear(year)} />
      </Section>

      <Section en="PRODUCERS" title="活躍したボカロP" id="producers">
        <ProducerGrid producers={repo.getProducersByYear(year)} />
      </Section>

      <YearPager years={years} path={eraPath} current={year} />
    </>
  )
}

export default Page
