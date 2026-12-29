import Link from "next/link"
import { FC } from "react"
import { songPath } from "@/components/archive"
import { repo } from "@/lib/data"
import { formatDate } from "@/lib/format"
import type { Game, GameTrack } from "@/lib/types"

const trackNote = (track: GameTrack): string =>
  [
    track.credit,
    track.original && (track.unit ? `${track.unit} 書き下ろし` : "書き下ろし"),
  ]
    .filter(Boolean)
    .join(" ・ ")

/** ゲームの収録曲の一覧。掲載している楽曲は楽曲ページへリンクする */
export const GameTracks: FC<{ tracks: GameTrack[] }> = ({ tracks }) => (
  <ul className="game-songs__list">
    {tracks.map((track) => (
      <li key={`${track.title}-${track.credit ?? ""}`}>
        {track.songId ? (
          <Link href={songPath(track.songId)}>{track.title}</Link>
        ) : (
          track.title
        )}
        <span className="game-songs__credit">{trackNote(track)}</span>
      </li>
    ))}
  </ul>
)

export const GameSource: FC<{ game: Game }> = ({ game }) => (
  <p className="muted">
    {formatDate(game.asOf)}時点。曲名と作者名はゲーム内の表記によります。 出典:{" "}
    <a href={game.source} target="_blank" rel="noopener noreferrer">
      {game.sourceLabel}
    </a>
    。リンクのない曲は当サイトに掲載していません。
  </p>
)

/** MDX からゲームの収録曲一覧を載せる。掲載している楽曲は楽曲ページへリンクする */
export const GameSongs: FC<{ id: string }> = ({ id }) => {
  const game = repo.getGame(id)
  if (!game) return null
  return (
    <div className="game-songs">
      {game.groups.map((group) => (
        <details key={group.label} className="game-songs__group">
          <summary>
            {group.label}
            <span className="game-songs__count">{group.songs.length}曲</span>
          </summary>
          <GameTracks tracks={group.songs} />
        </details>
      ))}
      <GameSource game={game} />
    </div>
  )
}
