import Link from "next/link"
import { FC } from "react"
import { concertPath, songPath } from "@/components/archive"
import { concertLabel, repo } from "@/lib/data"
import { formatDate } from "@/lib/format"
import type { Concert, ConcertVenue, SetlistTrack } from "@/lib/types"

const producerNames = (songId: string): string =>
  repo
    .getProducersByIds(repo.getSong(songId)?.producerIds ?? [])
    .map((p) => p.name)
    .join("・")

const venueText = (venue: ConcertVenue): string =>
  `${venue.name}（${venue.place}・${formatDate(venue.startAt)}${
    venue.endAt ? `〜${formatDate(venue.endAt)}` : ""
  }）`

const trackNote = (track: SetlistTrack): string =>
  [producerNames(track.songId), track.encore && "アンコール", track.note]
    .filter(Boolean)
    .join(" ・ ")

export const songCount = (concert: Concert): number =>
  new Set(concert.setlists.flatMap((l) => l.songs.map((t) => t.songId))).size

const SongTitle: FC<{ label: string; songId?: string }> = ({
  label,
  songId,
}) => {
  const song = songId ? repo.getSong(songId) : undefined
  if (!song) return null
  return (
    <>
      <br />
      {label}: <Link href={songPath(song.id)}>{song.title}</Link>
    </>
  )
}

/** MDX から各開催年のセットリストのページへ案内する（id は旧リンクの #開催年 の行き先） */
export const ConcertSetlists: FC = () => (
  <ul className="grid grid--cards mdx-grid">
    {repo.getConcerts().map((concert) => (
      <li key={concert.id} id={concert.id}>
        <ConcertCard concert={concert} />
      </li>
    ))}
  </ul>
)

export const ConcertCard: FC<{ concert: Concert }> = ({ concert }) => {
  const theme = concert.themeSongId && repo.getSong(concert.themeSongId)
  return (
    <article className="card">
      <Link href={concertPath(concert.id)} className="card__link">
        <span className="card__meta">
          <span className="release__label">SETLIST</span>
          <span className="card__count">{songCount(concert)}曲</span>
        </span>
        <span className="card__title">
          マジカルミライ {concertLabel(concert)}
        </span>
        <span className="card__sub">
          {concert.venues.map((v) => v.name).join("・")}
          {theme && ` ・ テーマソング「${theme.title}」`}
        </span>
      </Link>
    </article>
  )
}

/** ライブの会場・テーマソング・出典 */
export const ConcertInfo: FC<{ concert: Concert }> = ({ concert }) => (
  <p className="setlist__meta">
    会場: {concert.venues.map(venueText).join("、")}
    <SongTitle label="テーマソング" songId={concert.themeSongId} />
    <SongTitle
      label="楽曲コンテスト グランプリ"
      songId={concert.contestSongId}
    />
    <br />
    出典:{" "}
    <a href={concert.source} target="_blank" rel="noopener noreferrer">
      VocaDB
    </a>
    {concert.officialUrl && (
      <>
        ・
        <a href={concert.officialUrl} target="_blank" rel="noopener noreferrer">
          Blu-ray / DVD 公式サイト
        </a>
      </>
    )}
  </p>
)

/** 1公演分のセットリスト */
export const Setlist: FC<{ tracks: SetlistTrack[] }> = ({ tracks }) => (
  <ol className="game-songs__list game-songs__list--ordered">
    {tracks.map((track) => (
      <li key={track.songId}>
        <Link href={songPath(track.songId)}>{track.title}</Link>
        <span className="game-songs__credit">{trackNote(track)}</span>
      </li>
    ))}
  </ol>
)

/** MDX から、披露された開催回の多い曲の一覧を載せる */
export const MostPerformedSongs: FC<{ minCount?: number }> = ({
  minCount = 5,
}) => (
  <ul>
    {repo.getMostPerformedSongs(minCount).map(({ song, count }) => (
      <li key={song.id}>
        <Link href={songPath(song.id)}>{song.title}</Link> /{" "}
        {producerNames(song.id)}（{count}回）
      </li>
    ))}
  </ul>
)
