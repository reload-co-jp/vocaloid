import { JsonLd } from "@/components/json-ld"
import { absoluteUrl, pageMetadata, videoJsonLd } from "@/lib/seo"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  Jacket,
  eraPath,
  ProducerNames,
  producerPath,
  Section,
  SongGrid,
  songPath,
  Tags,
  Timeline,
  VideoEmbed,
} from "@/components/archive"
import { repo, yearOf } from "@/lib/data"
import { formatDate } from "@/lib/format"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getSongs().map((s) => ({ id: s.id }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const song = repo.getSong((await params).id)
  if (!song) return {}
  const producers = repo
    .getProducersByIds(song.producerIds)
    .map((p) => p.name)
    .join("・")
  return pageMetadata({
    title: `${song.title} / ${producers} feat. ${song.voicebanks.join("・")}`,
    description: `${producers}「${song.title}」（${formatDate(song.date)}投稿）の動画と楽曲情報。${song.description}`,
    path: songPath(song.id),
    image: `${songPath(song.id)}og.png`,
    type: "music.song",
  })
}

const Page = async ({ params }: Props) => {
  const song = repo.getSong((await params).id)
  if (!song) notFound()
  const year = yearOf(song.date)
  const videos = repo.getVideosBySong(song.id)
  const events = repo.getEventsBySong(song.id)

  const producers = repo.getProducersByIds(song.producerIds)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MusicRecording",
          name: song.title,
          url: absoluteUrl(songPath(song.id)),
          description: song.description,
          datePublished: song.date,
          genre: song.genres,
          inLanguage: "ja",
          byArtist: producers.map((p) => ({
            "@type": "Person",
            name: p.name,
            url: absoluteUrl(producerPath(p.id)),
          })),
          ...(videos.length > 0
            ? { video: videos.map((v) => videoJsonLd(v, song.title)) }
            : {}),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "SONG", href: "/song/" },
          { label: `${year}年`, href: eraPath(year) },
          { label: song.title },
        ]}
      />
      <header className="page-header">
        <p className="page-header__eyebrow">SONG</p>
        <h1 className="page-title">{song.title}</h1>
      </header>

      <div className="song-layout">
        <div className="song-layout__videos">
          {videos.map((v) => (
            <VideoEmbed key={v.id} video={v} title={song.title} />
          ))}
        </div>
        <aside className="song-layout__info">
          <Jacket song={song} />
          <dl className="info">
            <dt>ボカロP</dt>
            <dd>
              <ProducerNames ids={song.producerIds} />
            </dd>
            <dt>投稿日</dt>
            <dd>
              <Link href={eraPath(year)}>
                <time dateTime={song.date}>{formatDate(song.date)}</time>
              </Link>
            </dd>
            <dt>音声ライブラリ</dt>
            <dd>{song.voicebanks.join("・")}</dd>
            <dt>ジャンル</dt>
            <dd>
              <Tags items={song.genres} label="ジャンル" />
            </dd>
          </dl>
          <p>{song.description}</p>
        </aside>
      </div>

      {events.length > 0 && (
        <Section en="EVENTS" title="関連する出来事" id="events">
          <Timeline events={events} />
        </Section>
      )}

      <Section en="RELATED SONGS" title="関連楽曲" id="related">
        <SongGrid songs={repo.getRelatedSongs(song.id)} />
      </Section>
    </>
  )
}

export default Page
