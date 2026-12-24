import Link from "next/link"
import { FC } from "react"
import { songPath } from "@/components/archive"
import { repo } from "@/lib/data"
import type { TieupCategory } from "@/lib/types"

const TieupSong: FC<{ songId: string; note?: string; source: string }> = ({
  songId,
  note,
  source,
}) => {
  const song = repo.getSong(songId)
  if (!song) return null
  const credit = repo
    .getProducersByIds(song.producerIds)
    .map((p) => p.name)
    .join("・")
  return (
    <li>
      <Link href={songPath(song.id)}>{song.title}</Link>
      <span className="game-songs__credit">
        {credit}（{song.date.slice(0, 4)}年{note && `・${note}`}）{" "}
        <a
          href={source}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`「${song.title}」の出典`}
        >
          出典
        </a>
      </span>
    </li>
  )
}

/** MDX からタイアップ先ごとの楽曲を載せる */
export const TieupSongs: FC<{ category: TieupCategory }> = ({ category }) => (
  <div className="game-songs">
    {repo.getTieups(category).map((t) => (
      <details key={t.id} id={t.id} className="game-songs__group">
        <summary>
          {t.client}
          <span className="game-songs__count">{t.songs.length}曲</span>
        </summary>
        <ul className="game-songs__list">
          {t.songs.map((s) => (
            <TieupSong key={s.songId} {...s} />
          ))}
        </ul>
      </details>
    ))}
  </div>
)
