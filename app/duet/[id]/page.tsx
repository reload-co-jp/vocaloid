import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  DuetNav,
  duetPath,
  Section,
  SongGrid,
  songPath,
  VoicebankName,
} from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { PopularSongs } from "@/components/popular-songs"
import { RandomPlaylist } from "@/components/random-playlist"
import { repo } from "@/lib/data"
import { popularSongs } from "@/lib/derivatives"
import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ id: string }> }

const POPULAR_LIMIT = 5

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getDuets().map(({ id }) => ({ id }))

const load = (id: string) => {
  const duet = repo.getDuet(id)
  if (!duet) notFound()
  const names = repo.getDuetVoicebanks(duet).map((v) => v.name)
  const songs = repo.getSongsByDuet(duet)
  const popular = popularSongs(songs, "utattemita", POPULAR_LIMIT)
  const examples = popular
    .slice(0, 4)
    .map((x) => `「${x.song.title}」`)
    .join("")
  return {
    duet,
    names,
    songs,
    popular,
    title: `${names.join("×")}のデュエット曲一覧`,
    description: `${examples}など、${names.join("と")}の2人が歌うボカロ曲${songs.length}曲の一覧。人気の定番曲や、動画・ボカロPの情報を掲載しています。`,
  }
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { id } = await params
  const { title, description } = load(id)
  return pageMetadata({
    title,
    description,
    path: duetPath(id),
    image: `${duetPath(id)}og.png`,
  })
}

const Page = async ({ params }: Props) => {
  const { id } = await params
  const { duet, names, songs, popular, title, description } = load(id)
  const label = names.join("×")
  const tracks = repo.getPlaylistTracks(songs)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: absoluteUrl(duetPath(id)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs items={[{ label: "DUET", href: "/duet/" }, { label }]} />
      <DuetNav duets={repo.getDuets()} current={id} />
      <header className="page-header">
        <p className="page-header__eyebrow">DUET</p>
        <h1 className="page-title">{label}のデュエット曲</h1>
        <p className="lead">
          <VoicebankName name={names[0]} />と<VoicebankName name={names[1]} />
          の2人が歌う楽曲 {songs.length}{" "}
          曲を掲載しています。3人以上で歌う曲は含みません。
        </p>
      </header>
      <Section en="ABOUT" title="2人の曲の特徴" id="about">
        <p className="genre-about__text">{duet.description}</p>
      </Section>
      <PopularSongs label={label} items={popular} />
      {tracks.length > 0 && (
        <Section en="PLAYLIST" title="ランダムプレイリスト" id="playlist">
          <RandomPlaylist label={label} tracks={tracks} />
        </Section>
      )}
      <Section en="SONGS" title="楽曲一覧（投稿日順）" id="songs">
        <SongGrid songs={songs} />
      </Section>
    </>
  )
}

export default Page
