"use client"

import { FC, useState } from "react"
import { PipVideoFrame, useIsPipActive } from "@/components/pip-video-frame"
import { ThumbnailImage } from "@/components/thumbnail-image"
import {
  embedUrl,
  formatDate,
  platformLabel,
  videoThumbnail,
  videoThumbnailSize,
  watchUrl,
} from "@/lib/format"
import type { Cover } from "@/lib/types"

const playerUrl = ({ platform, videoId }: Cover) =>
  platform === "youtube"
    ? `${embedUrl(platform, videoId)}?autoplay=1`
    : embedUrl(platform, videoId)

const CoverCard: FC<{ cover: Cover; explicit?: boolean }> = ({
  cover,
  explicit,
}) => {
  const { platform, videoId, title, author, publishedAt, views } = cover
  const src = playerUrl(cover)
  const isPipActive = useIsPipActive()
  // 小窓で再生したままページに戻ったときは、プレーヤーを開いた状態から始める
  const [open, setOpen] = useState(() => isPipActive(src))
  return (
    <li className="cover">
      {open ? (
        <PipVideoFrame
          src={src}
          title={title}
          autoplay={platform === "youtube"}
        />
      ) : (
        <button
          type="button"
          className={`cover__open${explicit ? " thumb--explicit" : ""}`}
          onClick={() => setOpen(true)}
          aria-label={`${title}を再生`}
        >
          <ThumbnailImage
            src={videoThumbnail(cover)}
            {...videoThumbnailSize(cover)}
          />
          <span className="cover__play" aria-hidden="true">
            ▶
          </span>
        </button>
      )}
      <p className="cover__title">{title}</p>
      <p className="video__caption">
        <span className={`platform platform--${platform}`}>
          {platformLabel[platform]}
        </span>
        {[
          author,
          views !== undefined && `${views.toLocaleString("ja-JP")}再生`,
          publishedAt && formatDate(publishedAt),
        ]
          .filter(Boolean)
          .join(" ・ ")}
        {" ・ "}
        <a
          href={watchUrl(platform, videoId)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {platformLabel[platform]}で見る
        </a>
      </p>
    </li>
  )
}

/**
 * 楽曲ページ: 有名なカバー動画。件数が多く iframe が重いため、
 * サムネイルを押したときに初めて公式の埋め込みプレーヤーを読み込む
 */
export const SongCovers: FC<{ covers: Cover[]; explicit?: boolean }> = ({
  covers,
  explicit,
}) => (
  <ul className="covers">
    {covers.map((c) => (
      <CoverCard key={c.videoId} cover={c} explicit={explicit} />
    ))}
  </ul>
)
