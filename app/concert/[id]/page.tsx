import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  concertPath,
  Section,
  SongGrid,
  SongLink,
  SongVideo,
  songPath,
  YearNav,
} from "@/components/archive"
import { ConcertInfo, Setlist } from "@/components/concerts"
import { InArticleAd } from "@/components/in-article-ad"
import { JsonLd } from "@/components/json-ld"
import { RandomPlaylist } from "@/components/random-playlist"
import {
  concertLabel,
  concertSongIds,
  concertYear,
  repo,
  songStats,
  yearOf,
} from "@/lib/data"
import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getConcerts().map(({ id }) => ({ id }))

const load = (id: string) => {
  const concerts = repo.getConcerts()
  const index = concerts.findIndex((c) => c.id === id)
  if (index < 0) notFound()
  const concert = concerts[index]
  const songs = repo.getSongsByIds([...concertSongIds(concert)])
  const before = new Set(
    concerts.slice(0, index).flatMap((c) => [...concertSongIds(c)])
  )
  const examples = songs
    .slice(0, 3)
    .map((s) => `「${s.title}」`)
    .join("")
  const places = concert.venues.map((v) => v.name).join("・")
  return {
    concert,
    concerts,
    songs,
    newSongs: index > 0 ? songs.filter((s) => !before.has(s.id)) : [],
    title: `マジカルミライ ${concertLabel(concert)} セットリスト（セトリ）`,
    description: `初音ミク「マジカルミライ ${concertLabel(concert)}」${places}公演のセットリスト。${examples}など全${songs.length}曲を曲順で掲載し、テーマソングや初披露の曲、動画・ボカロPも紹介します。`,
  }
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { concert, title, description } = load((await params).id)
  return pageMetadata({
    title,
    description,
    path: concertPath(concert.id),
    image: `${concertPath(concert.id)}og.png`,
  })
}

const Page = async ({ params }: Props) => {
  const { concert, concerts, songs, newSongs, title, description } = load(
    (await params).id
  )
  const year = concertYear(concert)
  const recent = songs.filter((s) => yearOf(s.date) >= year - 1).length
  const oldest = [...songs].sort((a, b) => (a.date < b.date ? -1 : 1))[0]
  const [top, second] = songStats(songs).producers
  const topProducer = repo.getProducer(top.name)
  const pathOfYear = (y: number) =>
    concertPath(concerts.find((c) => concertYear(c) === y)!.id)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: absoluteUrl(concertPath(concert.id)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "CONCERT", href: "/concert/" },
          { label: `マジカルミライ ${concertLabel(concert)}` },
        ]}
      />
      <YearNav
        label="開催年"
        years={concerts.map(concertYear)}
        path={pathOfYear}
        current={year}
      />
      <header className="page-header">
        <p className="page-header__eyebrow">SETLIST {year}</p>
        <h1 className="page-title">
          マジカルミライ {concertLabel(concert)} セットリスト
        </h1>
        <p className="lead">
          {concert.name}で歌われた{songs.length}曲を掲載しています。
          最も古い曲は{yearOf(oldest.date)}年の「{oldest.title}」。
          {recent > 0 &&
            `${year - 1}年以降に発表された曲は${recent}曲ありました。`}
          {newSongs.length > 0 &&
            `過去の開催で歌われておらず、この回で初めて披露された曲は${newSongs.length}曲です。`}
          {topProducer &&
            top.count > 2 &&
            top.count > (second?.count ?? 0) &&
            `ボカロP別では${topProducer.name}の曲が${top.count}曲で最も多く選ばれました。`}
        </p>
      </header>
      <ConcertInfo concert={concert} />
      {concert.setlists.map((setlist, i) => (
        <Section
          key={setlist.label ?? concert.id}
          en="SETLIST"
          title={setlist.label ?? "曲順"}
          id={`setlist-${i + 1}`}
        >
          <Setlist tracks={setlist.songs} />
        </Section>
      ))}
      <p className="muted">
        一部の公演だけで歌われた曲には公演日や公演地を添えています。注記のない曲は全公演で歌われた曲です。
        「アンコール」は区切りを確認できた年だけに付けています。
      </p>
      {concert.themeSongId && (
        <Section en="THEME SONG" title="テーマソング" id="theme-song">
          <SongVideo id={concert.themeSongId} />
          <SongLink id={concert.themeSongId} />
        </Section>
      )}
      <InArticleAd />
      <Section en="PLAYLIST" title="予習・復習プレイリスト" id="playlist">
        <RandomPlaylist
          label={`マジカルミライ ${concertLabel(concert)}`}
          tracks={repo.getPlaylistTracks(songs)}
          playAll
        />
      </Section>
      {newSongs.length > 0 && (
        <Section en="NEW" title="この回で初めて歌われた曲" id="new-songs">
          <SongGrid songs={newSongs} />
        </Section>
      )}
      <p>
        <Link href="/concert/">マジカルミライの歴代セットリストを見る →</Link>
      </p>
    </>
  )
}

export default Page
