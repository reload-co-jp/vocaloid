"use client"

import { FC } from "react"
import { MY_PLAYLIST_LIMIT, myPlaylist, useMyPlaylist } from "@/lib/my-playlist"
import type { PlaylistTrack } from "@/lib/playlist"

type Props = {
  track: PlaylistTrack
  /** icon は一覧で使う記号だけのボタン */
  variant?: "icon" | "text"
}

/** 曲を自分の再生リストに追加する・外すボタン */
export const AddToPlaylistButton: FC<Props> = ({ track, variant = "icon" }) => {
  const tracks = useMyPlaylist()
  const added = tracks?.some((t) => t.songId === track.songId) ?? false
  const full = !added && (tracks?.length ?? 0) >= MY_PLAYLIST_LIMIT
  const action = added ? "再生リストから外す" : "再生リストに追加"
  const label = `「${track.title}」を${action}`

  return (
    <button
      type="button"
      className={`add-button add-button--${variant}${added ? " add-button--added" : ""}`}
      aria-label={label}
      title={full ? `再生リストは${MY_PLAYLIST_LIMIT}曲までです` : label}
      disabled={full}
      onClick={() =>
        added ? myPlaylist.remove(track.songId) : myPlaylist.add(track)
      }
    >
      <span aria-hidden="true">{added ? "✓" : "＋"}</span>
      {variant === "text" && ` ${action}`}
    </button>
  )
}
