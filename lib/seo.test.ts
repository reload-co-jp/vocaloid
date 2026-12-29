import { describe, expect, it } from "vitest"
import {
  breadcrumbJsonLd,
  pageMetadata,
  serializeJsonLd,
  truncate,
  videoJsonLd,
  voicebankLabel,
} from "./seo"

describe("pageMetadata", () => {
  it("sets canonical, OGP and Twitter card with the page image", () => {
    const m = pageMetadata({
      title: "メルト",
      description: "説明",
      path: "/song/melt/",
      image: "/song/melt/og.png",
    })
    expect(m.alternates?.canonical).toBe("/song/melt/")
    expect(m.openGraph).toMatchObject({
      url: "/song/melt/",
      siteName: "ボカロアーカイブ",
      locale: "ja_JP",
    })
    expect(m.twitter).toMatchObject({ card: "summary_large_image" })
    expect(JSON.stringify(m.openGraph)).toContain("/song/melt/og.png")
  })

  it("drops the site name from titles that would be cut off", () => {
    const base = { description: "説明", path: "/" }
    expect(pageMetadata({ ...base, title: "メルト" }).title).toBe("メルト")
    const long = "あ".repeat(40)
    expect(pageMetadata({ ...base, title: long }).title).toEqual({
      absolute: long,
    })
  })

  it("shortens the voicebank list of songs with many singers", () => {
    expect(voicebankLabel(["初音ミク", "GUMI"])).toBe("初音ミク・GUMI")
    expect(voicebankLabel(["初音ミク", "GUMI", "IA"])).toBe("初音ミクほか")
  })

  it("truncates long descriptions", () => {
    expect(truncate("あ".repeat(200), 120)).toHaveLength(120)
    expect(truncate("短い", 120)).toBe("短い")
  })
})

describe("JSON-LD", () => {
  it("builds breadcrumbs with absolute URLs starting from TOP", () => {
    const ld = breadcrumbJsonLd([
      { label: "SONG", href: "/song/" },
      { label: "メルト" },
    ]) as { itemListElement: Record<string, unknown>[] }
    expect(ld.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "TOP",
        item: "https://vocaloid.reload.co.jp/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "SONG",
        item: "https://vocaloid.reload.co.jp/song/",
      },
      { "@type": "ListItem", position: 3, name: "メルト" },
    ])
  })

  it("escapes < so the script tag cannot be closed early", () => {
    expect(serializeJsonLd({ name: "</script>" })).not.toContain("</script>")
  })

  it("describes niconico videos with thumbnail and embed URL", () => {
    expect(
      videoJsonLd(
        {
          id: "sm1715919",
          songId: "melt",
          platform: "niconico",
          videoId: "sm1715919",
          kind: "original",
          label: "オリジナル投稿",
          publishedAt: "2007-12-07",
        },
        "メルト"
      )
    ).toMatchObject({
      "@type": "VideoObject",
      thumbnailUrl: "https://nicovideo.cdn.nimg.jp/thumbnails/1715919/1715919",
      embedUrl: "https://embed.nicovideo.jp/watch/sm1715919",
      uploadDate: "2007-12-07T00:00:00+09:00",
    })
  })

  it("uses the recorded thumbnail URL for newer niconico videos", () => {
    expect(
      videoJsonLd(
        {
          id: "sm45739389",
          songId: "x",
          platform: "niconico",
          videoId: "sm45739389",
          kind: "original",
          label: "オリジナル投稿",
          thumbnailUrl:
            "https://nicovideo.cdn.nimg.jp/thumbnails/45739389/45739389.91150782.M",
        },
        "X"
      )
    ).toMatchObject({
      thumbnailUrl:
        "https://nicovideo.cdn.nimg.jp/thumbnails/45739389/45739389.91150782.M",
    })
  })

  it("omits uploadDate when only year or month is known", () => {
    const video = videoJsonLd(
      {
        id: "sm1",
        songId: "x",
        platform: "niconico",
        videoId: "sm1",
        kind: "original",
        label: "オリジナル投稿",
        publishedAt: "2007-12",
      },
      "x"
    )
    expect(video).not.toHaveProperty("uploadDate")
  })
})
