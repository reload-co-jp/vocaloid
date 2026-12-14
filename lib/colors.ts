/** 音声ライブラリのイメージカラー（ジャケット生成用） */
export const voicebankColors: Record<string, string> = {
  初音ミク: "#39c5bb",
  鏡音リン: "#f5b700",
  鏡音レン: "#e8a317",
  巡音ルカ: "#e86b9a",
  GUMI: "#5fae4f",
  IA: "#9aa6c9",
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
