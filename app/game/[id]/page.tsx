import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  gamePath,
  Section,
  songPath,
  specialPath,
} from "@/components/archive"
import { GameSource, GameTracks } from "@/components/games"
import { JsonLd } from "@/components/json-ld"
import { PopularSongs } from "@/components/popular-songs"
import { repo } from "@/lib/data"
import { popularSongs } from "@/lib/derivatives"
import { formatDate } from "@/lib/format"
import { gameTrackCount, gameUnits } from "@/lib/games"
import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getGames().map(({ id }) => ({ id }))

const load = (id: string) => {
  const game = repo.getGame(id)
  if (!game) notFound()
  const songs = repo.getSongsByIds([
    ...new Set(
      game.groups.flatMap((g) => g.songs.flatMap((t) => t.songId ?? []))
    ),
  ])
  const popular = popularSongs(songs, "utattemita")
  const total = gameTrackCount(game)
  const examples = popular
    .slice(0, 3)
    .map((x) => `「${x.song.title}」`)
    .join("")
  return {
    game,
    songs,
    popular,
    total,
    title: `${game.shortName}の収録曲一覧（全${total}曲）`,
    description: `『${game.shortName}』の収録曲${total}曲を一覧で掲載（${formatDate(game.asOf)}時点）。${examples}などの人気曲を、作者・追加時期とあわせて紹介。楽曲ページで動画や解説も見られます。`,
  }
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { game, title, description } = load((await params).id)
  return pageMetadata({
    title,
    description,
    path: gamePath(game.id),
    image: `${specialPath(game.specialSlug)}og.png`,
  })
}

const Page = async ({ params }: Props) => {
  const { game, songs, popular, total, title, description } = load(
    (await params).id
  )
  const units = gameUnits(game)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: absoluteUrl(gamePath(game.id)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[{ label: "GAME", href: "/game/" }, { label: game.shortName }]}
      />
      <header className="page-header">
        <p className="page-header__eyebrow">GAME</p>
        <h1 className="page-title">{game.shortName}の収録曲一覧</h1>
        <p className="lead">
          {game.developer}による『{game.name}』（{formatDate(game.releasedAt)}・
          {game.platforms.join(" / ")}）の収録曲{total}
          曲を掲載しています。
          <Link href={specialPath(game.specialSlug)}>特集記事</Link>
          では、収録曲からボカロの歴史をたどれます。
        </p>
      </header>
      {units.length > 0 && (
        <Section en="UNIT" title="ユニット別の書き下ろし曲" id="unit">
          <nav aria-label="ユニット" className="genre-nav">
            <ul>
              {units.map((u) => (
                <li key={u.id}>
                  <Link className="chip" href={gamePath(game.id, u.id)}>
                    {u.name}（{u.tracks.length}曲）
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Section>
      )}
      <PopularSongs label={`${game.shortName}収録`} items={popular} />
      {game.groups.map((group, i) => (
        <Section
          key={group.label}
          en="SONGS"
          title={`${group.label}（${group.songs.length}曲）`}
          id={`songs-${i + 1}`}
        >
          <GameTracks tracks={group.songs} />
        </Section>
      ))}
      <GameSource game={game} />
    </>
  )
}

export default Page
