"use client"

import Link from "next/link"
import { FC } from "react"
import { AddToPlaylistButton } from "@/components/add-to-playlist-button"
import { PipVideoFrame } from "@/components/pip-video-frame"
import { pickRandom, type PlaylistTrack } from "@/lib/playlist"
import { usePlayback } from "@/lib/use-playback"

/** ランダムに選ぶときの曲数 */
const RANDOM_COUNT = 10

const isSameOrder = (a: PlaylistTrack[], b: PlaylistTrack[]) =>
  a.length === b.length && a.every((t, i) => t.videoId === b[i].videoId)

type Props = {
  /** 選曲の範囲の名前（「2012年」「ロック」「DECO*27」など） */
  label: string
  tracks: PlaylistTrack[]
  /** true なら曲数を絞らず全曲を再生する。tracks の順（投稿順）でも再生できる */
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
  const { playback, play } = usePlayback(label)
  const playlist = playback?.tracks

  const shuffle = () => {
    const picked = pickRandom(tracks, playsAll ? tracks.length : RANDOM_COUNT)
    // 曲が少ないと同じ並びになりやすく、押しても何も変わらないため1曲ずらす
    if (playlist && isSameOrder(picked, playlist))
      picked.push(...picked.splice(0, 1))
    play(picked)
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
        {playAll && tracks.length > 1 && (
          <button
            type="button"
            className="playlist__button"
            onClick={() => play(tracks)}
          >
            投稿順に再生
          </button>
        )}
        <button type="button" className="playlist__button" onClick={shuffle}>
          {buttonLabel}
        </button>
        <span className="muted playlist__note">
          {label}の YouTube 公式動画がある{tracks.length}曲
          {playsAll ? "をすべて再生" : "から選曲"}
        </span>
      </div>
      {playback && playback.tracks.length > 0 && (
        <div className="playlist__body">
          <PipVideoFrame
            src={playback.src}
            title={`${label}の${playAll ? "全曲" : "ランダム"}プレイリスト`}
            autoplay
          />
          <ol className="playlist__tracks" aria-label="再生順">
            {playback.tracks.map((t) => (
              <li key={t.songId}>
                <span className="playlist__song">
                  <Link href={`/song/${t.songId}/`}>{t.title}</Link>
                  <span className="muted"> / {t.producers}</span>
                </span>
                <AddToPlaylistButton track={t} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
