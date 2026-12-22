import { useState } from "react"
import { useIsPipActive } from "@/components/pip-video-frame"
import { playlistEmbedUrl, type PlaylistTrack } from "./playlist"

type Playback = { label: string; tracks: PlaylistTrack[]; src: string }

/** 最後に再生したプレイリスト。小窓で再生したままページに戻ったときの復元に使う */
let lastPlayed: Playback | null = null
let playCount = 0

/**
 * 連続再生中のプレイリストと、再生を始める関数を返す。
 * label はプレイリストの識別に使うため、プレイリストごとに別の名前にする
 */
export const usePlayback = (label: string) => {
  const isPipActive = useIsPipActive()
  const [playback, setPlayback] = useState<Playback | null>(() =>
    lastPlayed?.label === label && isPipActive(lastPlayed.src)
      ? lastPlayed
      : null
  )

  const play = (tracks: PlaylistTrack[]) => {
    // 同じ曲順でも、押すたびに先頭から再生し直せるように URL を変える
    const src = `${playlistEmbedUrl(tracks.map((t) => t.videoId))}#${++playCount}`
    lastPlayed = { label, tracks, src }
    setPlayback(lastPlayed)
  }

  return { playback, play }
}
