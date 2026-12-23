import Link from "next/link"
import { FC } from "react"
import { songPath } from "@/components/archive"
import { repo } from "@/lib/data"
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

const songCount = (concert: Concert): number =>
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

/** MDX からライブの開催年ごとのセットリストを載せる */
export const ConcertSetlists: FC = () => (
  <div className="game-songs">
    {repo.getConcerts().map((concert) => (
      <details key={concert.id} id={concert.id} className="game-songs__group">
        <summary>
          {concert.shortName}
          <span className="game-songs__count">{songCount(concert)}曲</span>
        </summary>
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
              <a
                href={concert.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Blu-ray / DVD 公式サイト
              </a>
            </>
          )}
        </p>
        {concert.setlists.map((setlist) => (
          <div key={setlist.label ?? concert.id}>
            {setlist.label && <p className="setlist__label">{setlist.label}</p>}
            <ol className="game-songs__list game-songs__list--ordered">
              {setlist.songs.map((track) => (
                <li key={track.songId}>
                  <Link href={songPath(track.songId)}>{track.title}</Link>
                  <span className="game-songs__credit">{trackNote(track)}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </details>
    ))}
  </div>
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
