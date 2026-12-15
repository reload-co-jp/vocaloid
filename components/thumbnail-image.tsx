"use client"

import { FC, useEffect, useRef, useState } from "react"

/** 読み込みに失敗したら非表示にし、下に敷いた要素を見せる画像 */
export const ThumbnailImage: FC<{
  src: string
  width: number
  height: number
}> = ({ src, width, height }) => {
  const ref = useRef<HTMLImageElement>(null)
  const [failed, setFailed] = useState(false)
  // ハイドレーション前に失敗した場合は onError が届かないため、マウント時にも確認する
  useEffect(() => {
    const img = ref.current
    if (img?.complete && img.naturalWidth === 0) setFailed(true)
  }, [])
  if (failed) return null
  return (
    <img
      ref={ref}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      width={width}
      height={height}
      onError={() => setFailed(true)}
    />
  )
}
