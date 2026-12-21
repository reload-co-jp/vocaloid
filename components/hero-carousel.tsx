"use client"

import Link from "next/link"
import { FC, useCallback, useEffect, useState } from "react"
import { ThumbnailImage } from "@/components/thumbnail-image"

export type HeroTile = {
  id: string
  title: string
  background: string
  thumbnail?: { src: string; width: number; height: number }
}

export type HeroSlide = {
  year: number
  href: string
  title: string
  summary: string
  tiles: HeroTile[]
}

const INTERVAL = 6000

/** 年代の代表曲のサムネイルを並べたコラージュ。読み込めないサムネイルは下のジャケット色が見える */
const Collage: FC<{ tiles: HeroTile[]; load: boolean }> = ({ tiles, load }) => (
  <div className="hero__collage" aria-hidden="true">
    {tiles.map((tile) => (
      <span
        key={tile.id}
        className="hero__tile"
        style={{ background: tile.background }}
      >
        {load && tile.thumbnail && <ThumbnailImage {...tile.thumbnail} />}
      </span>
    ))}
  </div>
)

export const HeroCarousel: FC<{ slides: HeroSlide[] }> = ({ slides }) => {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  // 表示したことのあるスライドと前後だけ画像を読み込む
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]))
  const count = slides.length

  const go = useCallback(
    (next: number) => {
      const i = ((next % count) + count) % count
      setIndex(i)
      setSeen((prev) => (prev.has(i) ? prev : new Set(prev).add(i)))
    },
    [count]
  )

  useEffect(() => {
    if (paused || count < 2) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setTimeout(() => go(index + 1), INTERVAL)
    return () => window.clearTimeout(timer)
  }, [index, paused, count, go])

  if (count === 0) return null
  const wrap = (i: number) => (i + count) % count
  const near = (i: number) =>
    seen.has(i) || i === wrap(index - 1) || i === wrap(index + 1)

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="年代別の代表曲"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero__stage">
        {[-1, 1].map((offset) => {
          const i = wrap(index + offset)
          const tile = slides[i].tiles[0]
          return (
            <div
              key={offset}
              className={`hero__peek hero__peek--${offset < 0 ? "prev" : "next"}`}
              aria-hidden="true"
            >
              {tile && (
                <span
                  className="hero__tile"
                  style={{ background: tile.background }}
                >
                  {near(i) && tile.thumbnail && (
                    <ThumbnailImage {...tile.thumbnail} />
                  )}
                </span>
              )}
            </div>
          )
        })}
        {slides.map((slide, i) => (
          <div
            key={slide.year}
            className="hero__slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            aria-hidden={i !== index}
            data-active={i === index}
          >
            <Collage tiles={slide.tiles} load={near(i)} />
            <span className="hero__year" aria-hidden="true">
              {slide.year}
            </span>
            <div className="hero__copy">
              <p className="hero__eyebrow">ERA {slide.year}</p>
              <p className="hero__title">{slide.title}</p>
              <p className="hero__summary">{slide.summary}</p>
              <p className="hero__songs">
                {slide.tiles.map((t) => `「${t.title}」`).join("")}
              </p>
              <Link
                className="hero__link"
                href={slide.href}
                tabIndex={i === index ? 0 : -1}
              >
                {slide.year}年のボカロを見る
              </Link>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="hero__arrow hero__arrow--prev"
          onClick={() => go(index - 1)}
          aria-label="前の年"
        />
        <button
          type="button"
          className="hero__arrow hero__arrow--next"
          onClick={() => go(index + 1)}
          aria-label="次の年"
        />
      </div>
      <div className="hero__bar">
        <ol className="hero__dots">
          {slides.map((slide, i) => (
            <li key={slide.year}>
              <button
                type="button"
                aria-label={`${slide.year}年を表示`}
                aria-current={i === index}
                onClick={() => go(i)}
              />
            </li>
          ))}
        </ol>
        <a
          className="hero__scroll"
          href="#pickup"
          aria-label="コンテンツへ移動"
        />
        <p className="hero__caption">VOCALOID ARCHIVE 2007–2026</p>
      </div>
    </section>
  )
}
