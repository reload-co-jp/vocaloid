import type { VideoPlatform } from "./types"

/** "2007-08-31" → "2007年8月31日"、"2012-01" → "2012年1月" */
export const formatDate = (date: string): string => {
  const [y, m, d] = date.split("-")
  return [`${y}年`, m ? `${Number(m)}月` : "", d ? `${Number(d)}日` : ""].join(
    ""
  )
}

export const platformLabel: Record<VideoPlatform, string> = {
  niconico: "ニコニコ動画",
  youtube: "YouTube",
}

export const watchUrl = (platform: VideoPlatform, videoId: string): string =>
  platform === "niconico"
    ? `https://www.nicovideo.jp/watch/${videoId}`
    : `https://www.youtube.com/watch?v=${videoId}`

export const embedUrl = (platform: VideoPlatform, videoId: string): string =>
  platform === "niconico"
    ? `https://embed.nicovideo.jp/watch/${videoId}`
    : `https://www.youtube-nocookie.com/embed/${videoId}`

/** "2007-12-07" → "2007.12.07" */
export const formatDot = (date: string): string => date.replaceAll("-", ".")

export const youtubeThumbnail = (videoId: string): string =>
  `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`

/** ニコニコ動画のサムネイル（初期の動画は 130×100 の小サイズのみ） */
export const niconicoThumbnail = (videoId: string): string => {
  const num = videoId.replace(/^\D+/, "")
  return `https://nicovideo.cdn.nimg.jp/thumbnails/${num}/${num}`
}

export const videoThumbnail = (
  platform: VideoPlatform,
  videoId: string
): string =>
  platform === "youtube"
    ? youtubeThumbnail(videoId)
    : niconicoThumbnail(videoId)
