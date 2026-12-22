"use client"

import Link from "next/link"
import { FC, useState } from "react"
import {
  pickRandom,
  playlistEmbedUrl,
  type PlaylistTrack,
} from "@/lib/playlist"

const COUNTS = [5, 10, 20] as const

type Props = {
  /** 選曲の範囲の名前（「2012年」「ロック」など） */
  label: string
  tracks: PlaylistTrack[]
}

/**
 * 年代やジャンルの曲からランダムに数曲を選んでプレイリストを作り、YouTube の埋め込みで連続再生する。
 * 選曲はクリック時にのみ行い、静的書き出しの HTML とのハイドレーションのずれを避ける
 */
export const RandomPlaylist: FC<Props> = ({ label, tracks }) => {
  const counts = COUNTS.filter((n) => n <= tracks.length)
  // 候補が最小の曲数に満たないときは、全曲を選択肢にする
  const options = counts.length > 0 ? counts : [tracks.length]
  const [count, setCount] = useState<number>(options[0])
  const [playlist, setPlaylist] = useState<PlaylistTrack[] | null>(null)

  const shuffle = () => setPlaylist(pickRandom(tracks, count))

  return (
    <div className="playlist">
      <div className="playlist__controls">
        <label className="playlist__count">
          曲数
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          >
            {options.map((n) => (
              <option key={n} value={n}>
                {n}曲
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="playlist__button" onClick={shuffle}>
          {playlist ? "選び直して再生" : "ランダムに選んで再生"}
        </button>
        <span className="muted playlist__note">
          {label}の YouTube 公式動画がある{tracks.length}曲から選曲
        </span>
      </div>
      {playlist && playlist.length > 0 && (
        <div className="playlist__body">
          <div className="playlist__player video__frame">
            <iframe
              key={playlist.map((t) => t.videoId).join(",")}
              src={playlistEmbedUrl(playlist.map((t) => t.videoId))}
              title={`${label}のランダムプレイリスト`}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <ol className="playlist__tracks" aria-label="再生順">
            {playlist.map((t) => (
              <li key={t.songId}>
                <Link href={`/song/${t.songId}/`}>{t.title}</Link>
                <span className="muted"> / {t.producers}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
