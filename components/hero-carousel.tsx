"use client"

import Link from "next/link"
import { FC, useCallback, useEffect, useState } from "react"

export type HeroSlide = {
  id: string
  href: string
  title: string
  producer: string
  voicebanks: string
  date: string
  year: number
  background: string
}

const INTERVAL = 6000

export const HeroCarousel: FC<{ slides: HeroSlide[] }> = ({ slides }) => {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = slides.length

  const go = useCallback(
    (next: number) => setIndex(((next % count) + count) % count),
    [count]
  )

  useEffect(() => {
    if (paused || count < 2) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setTimeout(() => go(index + 1), INTERVAL)
    return () => window.clearTimeout(timer)
  }, [index, paused, count, go])

  if (count === 0) return null
  const at = (offset: number) => slides[(index + offset + count) % count]

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="おすすめ楽曲"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero__stage">
        <div
          className="hero__peek hero__peek--prev"
          style={{ background: at(-1).background }}
          aria-hidden="true"
        />
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className="hero__slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            aria-hidden={i !== index}
            data-active={i === index}
            style={{ background: slide.background }}
          >
            <span className="hero__year" aria-hidden="true">
              {slide.year}
            </span>
            <div className="hero__jacket" aria-hidden="true">
              <span className="hero__jacket-title">{slide.title}</span>
              <span className="hero__jacket-producer">{slide.producer}</span>
            </div>
            <div className="hero__copy">
              <p className="hero__eyebrow">
                {slide.producer} feat. {slide.voicebanks}
              </p>
              <p className="hero__title">「{slide.title}」</p>
              <p className="hero__date">{slide.date} Upload</p>
              <Link
                className="hero__link"
                href={slide.href}
                tabIndex={i === index ? 0 : -1}
              >
                楽曲ページで聴く
              </Link>
            </div>
          </div>
        ))}
        <div
          className="hero__peek hero__peek--next"
          style={{ background: at(1).background }}
          aria-hidden="true"
        />
        <button
          type="button"
          className="hero__arrow hero__arrow--prev"
          onClick={() => go(index - 1)}
          aria-label="前のスライド"
        />
        <button
          type="button"
          className="hero__arrow hero__arrow--next"
          onClick={() => go(index + 1)}
          aria-label="次のスライド"
        />
      </div>
      <div className="hero__bar">
        <ol className="hero__dots">
          {slides.map((slide, i) => (
            <li key={slide.id}>
              <button
                type="button"
                aria-label={`${slide.title}を表示`}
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
