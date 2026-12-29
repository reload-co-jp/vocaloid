import Link from "next/link"
import { FC, Fragment } from "react"
import { concertPath, gamePath, themePath } from "@/components/archive"
import { concertYear, repo } from "@/lib/data"
import { formatDate } from "@/lib/format"
import { formatLength, getVideoStats, videoStats } from "@/lib/song-facts"
import { getThemesBySong } from "@/lib/themes"
import type { Song } from "@/lib/types"

/** 再生数の順位を本文に書く範囲 */
const RANK_LIMIT = 300

const num = (n: number) => n.toLocaleString("ja-JP")

/** 再生数・収録ゲーム・ライブなどの記録を文章で載せる */
export const SongFacts: FC<{ song: Song }> = ({ song }) => {
  const stats = getVideoStats(song.id)
  const games = repo.getGamesBySong(song.id)
  const concerts = repo.getConcertsBySong(song.id)
  const themes = getThemesBySong(song.id)
  if (!stats && games.length + concerts.length + themes.length === 0)
    return null
  return (
    <>
      <h3 className="song-about__title">再生数・収録の記録</h3>
      {stats && (
        <p>
          ニコニコ動画の本家動画は長さ{formatLength(stats.seconds)}。
          {formatDate(videoStats.fetchedAt)}時点の再生数は{num(stats.views)}
          回、マイリスト登録は{num(stats.mylists)}件
          {stats.rank <= RANK_LIMIT &&
            `で、再生数は当サイトが集計した${num(videoStats.items.length)}曲中${stats.rank}位`}
          。
        </p>
      )}
      {games.map((game) => {
        const group = game.groups.find((g) =>
          g.songs.some((t) => t.songId === song.id)
        )
        const track = group?.songs.find((t) => t.songId === song.id)
        return (
          <p key={game.id}>
            ゲーム『<Link href={gamePath(game.id)}>{game.shortName}</Link>
            』の収録曲（{group?.label}）
            {track?.original &&
              `。${track.unit ? `${track.unit}のための` : ""}書き下ろし楽曲`}
            。
          </p>
        )
      })}
      {concerts.length > 0 && (
        <p>
          ライブ「マジカルミライ」では
          {concerts.map((c, i) => (
            <Fragment key={c.id}>
              {i > 0 && "・"}
              <Link href={concertPath(c.id)}>{concertYear(c)}年</Link>
            </Fragment>
          ))}
          の{concerts.length > 1 && `${concerts.length}回の`}開催で歌われた。
        </p>
      )}
      {themes.length > 0 && (
        <p>
          この曲を選んだ特集:{" "}
          {themes.map((t, i) => (
            <Fragment key={t.id}>
              {i > 0 && "、"}
              <Link href={themePath(t.id)}>{t.title}</Link>
            </Fragment>
          ))}
        </p>
      )}
    </>
  )
}
