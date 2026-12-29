import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  gamePath,
  Section,
  SongGrid,
  songPath,
  specialPath,
} from "@/components/archive"
import { GameSource, GameTracks } from "@/components/games"
import { JsonLd } from "@/components/json-ld"
import { RandomPlaylist } from "@/components/random-playlist"
import { repo } from "@/lib/data"
import { gameUnits } from "@/lib/games"
import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ id: string; unit: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo
    .getGames()
    .flatMap((g) => gameUnits(g).map((u) => ({ id: g.id, unit: u.id })))

const load = ({ id, unit: unitId }: { id: string; unit: string }) => {
  const game = repo.getGame(id)
  const units = game ? gameUnits(game) : []
  const unit = units.find((u) => u.id === unitId)
  if (!game || !unit) notFound()
  const { tracks } = unit
  const songs = repo.getSongsByIds(tracks.flatMap((t) => t.songId ?? []))
  const examples = tracks
    .slice(0, 4)
    .map((t) => `「${t.title}」`)
    .join("")
  return {
    game,
    units,
    unit,
    songs,
    title: `${unit.name}（${unit.short}）の書き下ろし曲一覧`,
    description: `${examples}など、『プロセカ』のユニット「${unit.name}」への書き下ろし曲${tracks.length}曲の一覧。作詞・作曲したボカロPと追加時期、ボーカロイド版の動画も紹介します。`,
  }
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { game, unit, title, description } = load(await params)
  return pageMetadata({
    title,
    description,
    path: gamePath(game.id, unit.id),
    image: `${specialPath(game.specialSlug)}og.png`,
  })
}

const Page = async ({ params }: Props) => {
  const { game, units, unit, songs, title, description } = load(await params)
  const { tracks } = unit
  const first = tracks[0]
  const credits = new Set(tracks.map((t) => t.credit).filter(Boolean))
  const periods = [...new Set(tracks.map((t) => t.period))]
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: absoluteUrl(gamePath(game.id, unit.id)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "GAME", href: "/game/" },
          { label: game.shortName, href: gamePath(game.id) },
          { label: unit.name },
        ]}
      />
      <nav aria-label="ユニット" className="genre-nav">
        <ul>
          {units.map((u) => (
            <li key={u.id}>
              <Link
                className="chip"
                href={gamePath(game.id, u.id)}
                aria-current={u.id === unit.id ? "page" : undefined}
              >
                {u.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <header className="page-header">
        <p className="page-header__eyebrow">UNIT</p>
        <h1 className="page-title">{unit.name}の書き下ろし曲一覧</h1>
        <p className="lead">
          『{game.shortName}』のユニット「{unit.name}」（{unit.short}）のために
          書き下ろされた{tracks.length}曲です。最初の曲は{first.credit}の「
          {first.title}」。これまでに{credits.size}組の作り手が参加しています。
        </p>
      </header>
      {periods.map((period, i) => (
        <Section key={period} en="SONGS" title={period} id={`songs-${i + 1}`}>
          <GameTracks
            tracks={tracks
              .filter((t) => t.period === period)
              .map(({ title, credit, songId }) => ({ title, credit, songId }))}
          />
        </Section>
      ))}
      <GameSource game={game} />
      <Section en="PLAYLIST" title="ボーカロイド版を聴く" id="playlist">
        <RandomPlaylist
          label={unit.name}
          tracks={repo.getPlaylistTracks(songs)}
          playAll
        />
      </Section>
      <Section en="VOCALOID" title="ボーカロイド版のある曲" id="vocaloid">
        <SongGrid songs={songs} />
      </Section>
    </>
  )
}

export default Page
