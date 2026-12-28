import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  DuetNav,
  Pager,
  ProducerGrid,
  Section,
  SongGrid,
  songPath,
  VoicebankNav,
  voicebankPath,
  YearTrend,
} from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { PopularSongs } from "@/components/popular-songs"
import { RandomPlaylist } from "@/components/random-playlist"
import { pageCount, repo, SONGS_PAGE_SIZE, songStats } from "@/lib/data"
import { popularSongs } from "@/lib/derivatives"
import { formatDate } from "@/lib/format"
import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"

const PRODUCERS_LIMIT = 12

const load = (id: string, page: number) => {
  const voicebank = repo.getVoicebank(id)
  if (!voicebank) notFound()
  const { name } = voicebank
  const all = repo.getSongsByVoicebank(name)
  const songs = all.slice((page - 1) * SONGS_PAGE_SIZE, page * SONGS_PAGE_SIZE)
  const popular = popularSongs(all, "utattemita")
  const examples = (
    page === 1 ? popular.map((x) => x.song) : songs.filter((s) => !s.explicit)
  )
    .slice(0, 4)
    .map((s) => `「${s.title}」`)
    .join("")
  return {
    voicebank,
    all,
    songs,
    popular,
    pages: pageCount(all.length, SONGS_PAGE_SIZE),
    title:
      page === 1
        ? `${name}の曲一覧・人気曲`
        : `${name}の曲一覧（${page}ページ目）`,
    description: `${examples}など、${name}が歌うボカロ曲${all.length}曲の一覧。${
      page === 1 ? "歌ってみたの多い定番曲や、" : ""
    }動画・ボカロPの情報を掲載しています。`,
  }
}

export const voicebankSongsMetadata = (id: string, page: number): Metadata => {
  const { title, description } = load(id, page)
  return pageMetadata({
    title,
    description,
    path: voicebankPath(id, page),
    image: `${voicebankPath(id)}og.png`,
  })
}

/** 歌声ごとの楽曲一覧（1ページ目と page/[n] で共用） */
export const VoicebankSongs = ({ id, page }: { id: string; page: number }) => {
  const { voicebank, all, songs, popular, pages, title, description } = load(
    id,
    page
  )
  const { name } = voicebank
  const first = (page - 1) * SONGS_PAGE_SIZE + 1
  const duets = repo.getDuets().filter((d) => d.voicebankIds.includes(id))
  const producers = songStats(all).producers.slice(0, PRODUCERS_LIMIT)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: absoluteUrl(voicebankPath(id, page)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "VOICEBANK", href: "/voicebank/" },
          ...(page > 1
            ? [
                { label: name, href: voicebankPath(id) },
                { label: `${page}ページ目` },
              ]
            : [{ label: name }]),
        ]}
      />
      <VoicebankNav current={id} />
      <header className="page-header">
        <p className="page-header__eyebrow">VOICEBANK</p>
        <h1 className="page-title">{name}の曲一覧</h1>
        <p className="lead">
          {name}が歌う楽曲 {all.length} 曲を投稿日順に掲載しています
          {pages > 1 && `（${first}〜${first + songs.length - 1}曲目）`}。
        </p>
      </header>
      {page === 1 && (
        <>
          <Section en="ABOUT" title={`${name}とは`} id="about">
            <p className="genre-about__text">{voicebank.description}</p>
            {voicebank.descriptionSource && (
              <a
                className="producer-source"
                href={voicebank.descriptionSource}
                target="_blank"
                rel="noopener noreferrer"
              >
                出典
              </a>
            )}
            <p className="muted">
              登場:{" "}
              <time dateTime={voicebank.debutAt}>
                {formatDate(voicebank.debutAt)}
              </time>
            </p>
          </Section>
          <PopularSongs label={name} items={popular} />
          <YearTrend
            text={voicebank.songTrend}
            songs={all}
            note={`当サイトに掲載している${name}の楽曲${all.length}曲の集計（多い順）。音声ライブラリには一緒に歌っている歌声を含みます。`}
          />
          {duets.length > 0 && (
            <Section
              en="DUET"
              title={`${name}のデュエット曲`}
              id="duet"
              more={{ href: "/duet/", label: "デュエット曲一覧" }}
            >
              <DuetNav duets={duets} />
            </Section>
          )}
          <Section en="PLAYLIST" title="ランダムプレイリスト" id="playlist">
            <RandomPlaylist label={name} tracks={repo.getPlaylistTracks(all)} />
          </Section>
        </>
      )}
      <Section en="SONGS" title="楽曲一覧" id="songs">
        <SongGrid songs={songs} />
      </Section>
      <Pager page={page} pages={pages} path={(n) => voicebankPath(id, n)} />
      {page === 1 && (
        <Section
          en="PRODUCERS"
          title={`${name}の曲が多いボカロP`}
          id="producers"
        >
          <ProducerGrid
            producers={repo.getProducersByIds(producers.map((p) => p.name))}
          />
        </Section>
      )}
    </>
  )
}
