/** プレイリストに入れられる曲（YouTube の公式動画がある曲） */
export type PlaylistTrack = {
  songId: string
  title: string
  producers: string
  /** YouTube の動画 ID */
  videoId: string
}

/** items から重複なしで最大 count 件をランダムに選ぶ（Fisher–Yates の部分シャッフル） */
export const pickRandom = <T>(
  items: readonly T[],
  count: number,
  random: () => number = Math.random
): T[] => {
  const pool = [...items]
  const n = Math.max(0, Math.min(count, pool.length))
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(random() * (pool.length - i))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, n)
}

/**
 * 複数の YouTube 動画を順に連続再生する埋め込み URL。
 * 先頭の動画を再生したあと、playlist パラメータに並べた動画を順に再生する
 */
export const playlistEmbedUrl = (videoIds: string[]): string => {
  const [first, ...rest] = videoIds
  const playlist = rest.length > 0 ? `&playlist=${rest.join(",")}` : ""
  return `https://www.youtube-nocookie.com/embed/${first}?autoplay=1${playlist}`
}
