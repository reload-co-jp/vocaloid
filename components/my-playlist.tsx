"use client"

import Link from "next/link"
import { FC } from "react"
import { PipVideoFrame } from "@/components/pip-video-frame"
import { MY_PLAYLIST_LIMIT, myPlaylist, useMyPlaylist } from "@/lib/my-playlist"
import { pickRandom, type PlaylistTrack } from "@/lib/playlist"
import { usePlayback } from "@/lib/use-playback"

const LABEL = "マイ再生リスト"

/** 自分で追加した曲の一覧。並べ替え・削除と、YouTube の埋め込みでの連続再生ができる */
export const MyPlaylist: FC = () => {
  const tracks = useMyPlaylist()
  const { playback, play } = usePlayback(LABEL)

  if (!tracks) return <p className="muted">再生リストを読み込んでいます…</p>

  const clear = () => {
    if (window.confirm("再生リストの曲をすべて削除しますか？"))
      myPlaylist.clear()
  }

  const rowActions = (t: PlaylistTrack, i: number) => [
    {
      icon: "▶",
      label: `「${t.title}」から再生`,
      onClick: () => play(tracks.slice(i)),
    },
    {
      icon: "↑",
      label: `「${t.title}」を上へ移動`,
      onClick: () => myPlaylist.move(i, -1),
      disabled: i === 0,
    },
    {
      icon: "↓",
      label: `「${t.title}」を下へ移動`,
      onClick: () => myPlaylist.move(i, 1),
      disabled: i === tracks.length - 1,
    },
    {
      icon: "×",
      label: `「${t.title}」を再生リストから外す`,
      onClick: () => myPlaylist.remove(t.songId),
    },
  ]

  return (
    <div className="my-playlist">
      {playback && (
        <div className="my-playlist__video">
          <PipVideoFrame src={playback.src} title={LABEL} autoplay />
          <p className="muted playlist__note">
            再生中に変更した曲や曲順は、次に再生を始めたときに反映されます。
          </p>
        </div>
      )}
      {tracks.length === 0 ? (
        <p>
          まだ曲がありません。
          <Link className="my-playlist__link" href="/song/">
            楽曲データベース
          </Link>
          などの曲の「＋」ボタンから追加できます。
        </p>
      ) : (
        <>
          <div className="playlist__controls">
            <button
              type="button"
              className="playlist__button"
              onClick={() => play(tracks)}
            >
              上から順に再生
            </button>
            {tracks.length > 1 && (
              <button
                type="button"
                className="playlist__button playlist__button--sub"
                onClick={() => play(pickRandom(tracks, tracks.length))}
              >
                シャッフルして再生
              </button>
            )}
            <button
              type="button"
              className="playlist__button playlist__button--sub"
              onClick={clear}
            >
              すべて削除
            </button>
            <span className="muted playlist__note">
              {tracks.length}曲（{MY_PLAYLIST_LIMIT}曲まで）
            </span>
          </div>
          <ol className="my-playlist__tracks" aria-label={LABEL}>
            {tracks.map((t, i) => (
              <li key={t.songId}>
                <span className="my-playlist__song">
                  <Link href={`/song/${t.songId}/`} prefetch={false}>
                    {t.title}
                  </Link>
                  <span className="muted"> / {t.producers}</span>
                </span>
                <span className="my-playlist__actions">
                  {rowActions(t, i).map(({ icon, label, ...props }) => (
                    <button
                      key={icon}
                      type="button"
                      aria-label={label}
                      title={label}
                      {...props}
                    >
                      {icon}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
