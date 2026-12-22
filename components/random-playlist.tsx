"use client"

import Link from "next/link"
import { FC, useState } from "react"
import { PipVideoFrame, useIsPipActive } from "@/components/pip-video-frame"
import {
  pickRandom,
  playlistEmbedUrl,
  type PlaylistTrack,
} from "@/lib/playlist"

/** ランダムに選ぶときの曲数 */
const RANDOM_COUNT = 10

/** 最後に再生したプレイリスト。小窓で再生したままページに戻ったときの復元に使う */
let lastPlayed: { label: string; playlist: PlaylistTrack[] } | null = null

const embedUrl = (playlist: PlaylistTrack[]) =>
  playlistEmbedUrl(playlist.map((t) => t.videoId))

type Props = {
  /** 選曲の範囲の名前（「2012年」「ロック」「DECO*27」など） */
  label: string
  tracks: PlaylistTrack[]
  /** true なら曲数を絞らず、全曲をシャッフルして再生する */
  playAll?: boolean
}

/**
 * 曲をシャッフルしたプレイリストを作り、YouTube の埋め込みで連続再生する。
 * 候補からランダムに10曲を選ぶ。playAll のときと候補が10曲以下のときは全曲を再生する。
 * 再生中に画面外へスクロールしたり別ページへ移ったりすると、小窓で再生を続ける。
 * 選曲はクリック時にのみ行い、静的書き出しの HTML とのハイドレーションのずれを避ける
 */
export const RandomPlaylist: FC<Props> = ({
  label,
  tracks,
  playAll = false,
}) => {
  const playsAll = playAll || tracks.length <= RANDOM_COUNT
  const isPipActive = useIsPipActive()
  const [playlist, setPlaylist] = useState<PlaylistTrack[] | null>(() =>
    lastPlayed?.label === label && isPipActive(embedUrl(lastPlayed.playlist))
      ? lastPlayed.playlist
      : null
  )

  const shuffle = () => {
    const picked = pickRandom(tracks, playsAll ? tracks.length : RANDOM_COUNT)
    // 曲が少ないと同じ並びになりやすく、押しても何も変わらないため1曲ずらす
    if (playlist && embedUrl(picked) === embedUrl(playlist))
      picked.push(...picked.splice(0, 1))
    lastPlayed = { label, playlist: picked }
    setPlaylist(picked)
  }

  const buttonLabel = playsAll
    ? tracks.length === 1
      ? "再生"
      : playlist
        ? "シャッフルし直して再生"
        : "シャッフルして再生"
    : playlist
      ? "選び直して再生"
      : `ランダムに${RANDOM_COUNT}曲を選んで再生`

  return (
    <div className="playlist">
      <div className="playlist__controls">
        <button
          type="button"
          className="playlist__button"
          onClick={shuffle}
          disabled={playlist !== null && tracks.length === 1}
        >
          {buttonLabel}
        </button>
        <span className="muted playlist__note">
          {label}の YouTube 公式動画がある{tracks.length}曲
          {playsAll ? "をすべて再生" : "から選曲"}
        </span>
      </div>
      {playlist && playlist.length > 0 && (
        <div className="playlist__body">
          <PipVideoFrame
            src={embedUrl(playlist)}
            title={`${label}のランダムプレイリスト`}
            autoplay
          />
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
