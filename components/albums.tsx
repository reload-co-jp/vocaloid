import Link from "next/link"
import { FC } from "react"
import { songPath } from "@/components/archive"
import { repo } from "@/lib/data"
import { formatDate } from "@/lib/format"
import type { Album, AlbumKind, AlbumTrack } from "@/lib/types"

const producerNames = (songId: string): string =>
  repo
    .getProducersByIds(repo.getSong(songId)?.producerIds ?? [])
    .map((p) => p.name)
    .join("・")

const Track: FC<{ album: Album; track: AlbumTrack }> = ({ album, track }) => {
  const credit =
    album.kind === "compilation" && track.songId
      ? producerNames(track.songId)
      : track.credit
  return (
    <li>
      {track.songId ? (
        <Link href={songPath(track.songId)}>{track.title}</Link>
      ) : (
        track.title
      )}
      {credit && <span className="game-songs__credit">{credit}</span>}
    </li>
  )
}

/** MDX から CD ごとの収録曲を載せる。掲載している楽曲は楽曲ページへリンクする */
export const AlbumTracks: FC<{ kind: AlbumKind }> = ({ kind }) => (
  <div className="game-songs">
    {repo.getAlbums(kind).map((album) => (
      <details key={album.id} id={album.id} className="game-songs__group">
        <summary>
          {album.kind === "artist" && `${album.artist} `}『{album.title}』
          <span className="game-songs__count">
            {album.releasedAt.slice(0, 4)}年・{album.tracks.length}トラック
          </span>
        </summary>
        <p className="setlist__meta">
          {formatDate(album.releasedAt)}発売
          {album.label && ` ・ ${album.label}`}
          <br />
          出典:{" "}
          <a href={album.source} target="_blank" rel="noopener noreferrer">
            VocaDB
          </a>
        </p>
        <ol className="game-songs__list game-songs__list--ordered">
          {album.tracks.map((track, i) => (
            <Track key={i} album={album} track={track} />
          ))}
        </ol>
      </details>
    ))}
  </div>
)

/** MDX から、多くの CD に収録された曲の一覧を載せる */
export const MostReleasedSongs: FC<{ minCount?: number }> = ({
  minCount = 3,
}) => (
  <ul>
    {repo.getMostReleasedSongs(minCount).map(({ song, count }) => (
      <li key={song.id}>
        <Link href={songPath(song.id)}>{song.title}</Link> /{" "}
        {producerNames(song.id)}（{count}枚）
      </li>
    ))}
  </ul>
)
