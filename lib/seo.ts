import type { Metadata } from "next"
import { embedUrl, platformLabel, watchUrl, youtubeThumbnail } from "./format"
import type { Video } from "./types"
import { site } from "./site"

/** 検索結果で切れにくい長さに丸める */
export const truncate = (text: string, max: number): string =>
  text.length <= max ? text : `${text.slice(0, max - 1)}…`

export const absoluteUrl = (path: string): string =>
  new URL(path, site.url).toString()

/**
 * ページ共通のメタデータを組み立てる。
 * openGraph はレイアウトとシャローマージされるため、ここで毎回フルに指定する。
 */
export const pageMetadata = ({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  image = "/og.png",
  imageAlt,
}: {
  title?: string
  description: string
  path: string
  type?: "website" | "article" | "profile" | "music.song"
  publishedTime?: string
  /** OGP 画像のパス（各ページの og.png ルートで生成） */
  image?: string
  imageAlt?: string
}): Metadata => {
  const images = [
    {
      url: image,
      width: 1200,
      height: 630,
      alt: imageAlt ?? title ?? site.name,
    },
  ]
  const ogTitle = title
    ? `${title} | ${site.name}`
    : `${site.name} | ${site.tagline}`
  const ogType = type === "music.song" ? "music.song" : type
  return {
    ...(title ? { title } : {}),
    description: truncate(description, 120),
    alternates: { canonical: path },
    openGraph: {
      siteName: site.name,
      locale: "ja_JP",
      url: path,
      title: ogTitle,
      description,
      type: ogType,
      images,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      images,
    },
  }
}

type JsonLdValue = Record<string, unknown>

export const breadcrumbJsonLd = (
  items: { label: string; href?: string }[]
): JsonLdValue => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ label: "TOP", href: "/" }, ...items].map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.label,
    ...(item.href ? { item: absoluteUrl(item.href) } : {}),
  })),
})

export const itemListJsonLd = (
  items: { name: string; path: string }[]
): JsonLdValue => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  numberOfItems: items.length,
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    url: absoluteUrl(item.path),
  })),
})

export const organization = {
  "@type": "Organization",
  name: site.name,
  url: site.url,
} as const

/** JSON-LD を script タグに安全に埋め込むための文字列化（</script> 対策） */
export const serializeJsonLd = (data: JsonLdValue | JsonLdValue[]): string =>
  JSON.stringify(data).replace(/</g, "\\u003c")

const nicoThumbnail = (videoId: string): string => {
  const num = videoId.replace(/^\D+/, "")
  return `https://nicovideo.cdn.nimg.jp/thumbnails/${num}/${num}`
}

/**
 * Google の構造化データは日時にタイムゾーン付き ISO 8601 を要求する。
 * 日付まで分かるものだけ日本時間 0 時として返し、年・年月のみは無効値になるため返さない。
 */
export const toJstDateTime = (date: string): string | undefined =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00+09:00` : undefined

export const videoJsonLd = (video: Video, songTitle: string): JsonLdValue => {
  const uploadDate = video.publishedAt && toJstDateTime(video.publishedAt)
  return {
    "@type": "VideoObject",
    name: `${songTitle}（${video.label}）`,
    description: `「${songTitle}」の${platformLabel[video.platform]}動画（${video.label}）`,
    thumbnailUrl:
      video.platform === "youtube"
        ? youtubeThumbnail(video.videoId)
        : nicoThumbnail(video.videoId),
    embedUrl: embedUrl(video.platform, video.videoId),
    url: watchUrl(video.platform, video.videoId),
    ...(uploadDate ? { uploadDate } : {}),
  }
}
