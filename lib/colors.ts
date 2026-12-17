/** 音声ライブラリのイメージカラー（ジャケット生成用） */
export const voicebankColors: Record<string, string> = {
  初音ミク: "#39c5bb",
  鏡音リン: "#f5b700",
  鏡音レン: "#e8a317",
  巡音ルカ: "#e86b9a",
  GUMI: "#5fae4f",
  IA: "#9aa6c9",
  MAYU: "#c9b3e6",
  重音テト: "#d0414f",
  可不: "#7fa7d6",
  星界: "#6b5bb8",
  裏命: "#a3343f",
  知声: "#e58fb0",
  足立レイ: "#d9a441",
  小春六花: "#8ec9e0",
}

export const colorOf = (voicebank: string): string =>
  voicebankColors[voicebank] ?? "#7a8290"

export const jacketBackground = (voicebanks: string[]): string => {
  const colors = voicebanks.map(colorOf)
  if (colors.length === 1) {
    return `linear-gradient(135deg, ${colors[0]} 0%, color-mix(in srgb, ${colors[0]} 55%, #10141a) 100%)`
  }
  return `linear-gradient(135deg, ${colors.join(", ")})`
}

/** "#39c5bb" を黒方向に混ぜる（ratio: 0〜1） */
export const darken = (hex: string, ratio: number): string => {
  const n = parseInt(hex.slice(1), 16)
  const mix = (c: number) => Math.round(c * (1 - ratio) + 0x10 * ratio)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`
}

/** color-mix を使わない版（OGP 画像生成用） */
export const plainGradient = (voicebanks: string[]): string => {
  const colors = voicebanks.map(colorOf)
  const stops =
    colors.length === 1 ? [colors[0], darken(colors[0], 0.45)] : colors
  return `linear-gradient(135deg, ${stops.join(", ")})`
}
