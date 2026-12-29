import { ImageResponse } from "next/og"
import { site } from "./site"

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = "image/png"

const fontCache = new Map<string, Promise<ArrayBuffer | null>>()

/**
 * 画像内で使う文字だけを含む Noto Sans JP のサブセットを Google Fonts から取得する。
 * 取得できなかった場合は null（英字のみのレイアウトにフォールバック）。
 */
export const loadFont = (text: string): Promise<ArrayBuffer | null> => {
  const chars = [...new Set(text)].sort().join("")
  const cached = fontCache.get(chars)
  if (cached) return cached
  const promise = (async () => {
    try {
      const css = await fetch(
        `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${encodeURIComponent(chars)}`
      ).then((r) => r.text())
      const url = css.match(
        /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/
      )?.[1]
      if (!url) return null
      const res = await fetch(url)
      return res.ok ? await res.arrayBuffer() : null
    } catch {
      return null
    }
  })()
  fontCache.set(chars, promise)
  return promise
}

export type OgInput = {
  /** 左上の小さなラベル（例: SONG / ERA） */
  label: string
  title: string
  sub?: string
  /** 右上に大きく薄く表示する文字（年など） */
  big?: string
  background: string
}

export const renderOg = async ({
  label,
  title,
  sub,
  big,
  background,
}: OgInput): Promise<ImageResponse> => {
  const font = await loadFont(
    `${label}${title}${sub ?? ""}${big ?? ""}${site.name} ・ VOCALOID ARCHIVE`
  )
  const titleSize = title.length > 22 ? 56 : title.length > 12 ? 72 : 96
  return new ImageResponse(
    <div
      style={{
        background,
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        fontFamily: font ? "Noto Sans JP" : "sans-serif",
        height: "100%",
        padding: "56px 72px",
        position: "relative",
        width: "100%",
      }}
    >
      {big && (
        <div
          style={{
            color: "rgba(255,255,255,0.18)",
            display: "flex",
            fontSize: 300,
            fontWeight: 700,
            lineHeight: 1,
            position: "absolute",
            right: 40,
            top: 10,
          }}
        >
          {big}
        </div>
      )}
      <div
        style={{
          display: "flex",
          fontSize: 26,
          letterSpacing: 6,
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: "auto",
        }}
      >
        {font && (
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.25,
              textShadow: "0 2px 12px rgba(0,0,0,0.25)",
            }}
          >
            {title}
          </div>
        )}
        {font && sub && (
          <div style={{ display: "flex", fontSize: 34, marginTop: 16 }}>
            {sub}
          </div>
        )}
        <div
          style={{
            display: "flex",
            fontSize: 26,
            letterSpacing: 4,
            marginTop: 32,
            opacity: 0.85,
          }}
        >
          {font ? `${site.name} ・ VOCALOID ARCHIVE` : "VOCALOID ARCHIVE"}
        </div>
      </div>
    </div>,
    {
      ...ogSize,
      ...(font
        ? {
            fonts: [{ name: "Noto Sans JP", data: font, weight: 700 as const }],
          }
        : {}),
    }
  )
}
