import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"
import { JsonLd } from "@/components/json-ld"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  EraNav,
  eraPath,
  ProducerGrid,
  Section,
  SongGrid,
  songPath,
  Tags,
  Timeline,
} from "@/components/archive"
import { RandomPlaylist } from "@/components/random-playlist"
import { repo } from "@/lib/data"

type Props = { params: Promise<{ year: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getEras().map((e) => ({ year: String(e.year) }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const era = repo.getEra(Number((await params).year))
  if (!era) return {}
  const songs = repo.getSongsByYear(era.year).slice(0, 4)
  return pageMetadata({
    title: `${era.year}年のボカロ ${era.title}`,
    description: `${era.summary}${songs.map((s) => `「${s.title}」`).join("")}など${era.year}年の代表曲・ボカロP・出来事を紹介。`,
    path: eraPath(era.year),
    image: `${eraPath(era.year)}og.png`,
  })
}

const Page = async ({ params }: Props) => {
  const year = Number((await params).year)
  const era = repo.getEra(year)
  if (!era) notFound()
  const eras = repo.getEras()
  const index = eras.findIndex((e) => e.year === year)
  const prev = eras[index - 1]
  const next = eras[index + 1]

  const songs = repo.getSongsByYear(year)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${year}年 ${era.title}`,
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
      <EraNav current={year} />
      <header className="page-header">
        <p className="page-header__eyebrow">ERA {year}</p>
        <h1 className="page-title">
          {year}年 <span>{era.title}</span>
        </h1>
        <p className="lead">{era.description}</p>
        <Tags items={era.trends} label="この年の流行・ジャンル" />
      </header>

      <Section en="PLAYLIST" title="ランダムプレイリスト" id="playlist">
        <RandomPlaylist year={year} tracks={repo.getPlaylistTracks(year)} />
      </Section>

      <Section en="SONGS" title="代表楽曲" id="songs">
        <SongGrid songs={songs} />
      </Section>

      <Section en="EVENTS" title="主な出来事" id="events">
        <Timeline events={repo.getEventsByYear(year)} />
      </Section>

      <Section en="PRODUCERS" title="活躍したボカロP" id="producers">
        <ProducerGrid producers={repo.getProducersByYear(year)} />
      </Section>

      <nav aria-label="前後の年代" className="pager">
        {prev ? (
          <Link href={eraPath(prev.year)}>← {prev.year}年</Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={eraPath(next.year)}>{next.year}年 →</Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  )
}

export default Page
