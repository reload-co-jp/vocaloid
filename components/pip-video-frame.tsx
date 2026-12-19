"use client"

import { FC, useEffect, useRef, useState } from "react"

/** 別の動画が再生対象になったことを他のプレーヤーへ知らせるイベント */
const ACTIVATE_EVENT = "pip-video:activate"

type Props = {
  src: string
  title: string
}

/**
 * 埋め込み動画のフレーム。
 * 再生操作をした動画が画面外へスクロールすると、右下に小窓（ピクチャー・イン・ピクチャー）で表示し続ける。
 * iframe 自体は DOM 上で移動させず CSS の配置だけを切り替えるため、再生は途切れない。
 */
export const PipVideoFrame: FC<Props> = ({ src, title }) => {
  const placeholderRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [active, setActive] = useState(false)
  const [inView, setInView] = useState(true)
  const [dismissed, setDismissed] = useState(false)

  // クロスオリジンの iframe では再生状態を取得できないため、
  // iframe がフォーカスを得た（＝プレーヤーを操作した）ことをもって再生中とみなす
  useEffect(() => {
    const onBlur = () => {
      // フォーカス移動の反映を待ってから判定する
      setTimeout(() => {
        if (document.activeElement !== iframeRef.current) return
        window.dispatchEvent(
          new CustomEvent(ACTIVATE_EVENT, { detail: iframeRef.current })
        )
      }, 0)
    }
    const onActivate = (e: Event) => {
      const isSelf = (e as CustomEvent).detail === iframeRef.current
      setActive(isSelf)
      if (isSelf) setDismissed(false)
    }
    window.addEventListener("blur", onBlur)
    window.addEventListener(ACTIVATE_EVENT, onActivate)
    return () => {
      window.removeEventListener("blur", onBlur)
      window.removeEventListener(ACTIVATE_EVENT, onActivate)
    }
  }, [])

  useEffect(() => {
    const el = placeholderRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        // 元の位置に戻ったら、閉じた状態をリセットする
        if (entry.isIntersecting) setDismissed(false)
      },
      { threshold: 0.25 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const floating = active && !inView && !dismissed

  const backToInline = () => {
    placeholderRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    })
  }

  return (
    <div ref={placeholderRef} className="video__frame">
      <div className={`pip${floating ? " pip--floating" : ""}`}>
        {floating && (
          <div className="pip__bar">
            <button
              type="button"
              className="pip__title"
              onClick={backToInline}
              title="動画の位置に戻る"
            >
              {title}
            </button>
            <button
              type="button"
              className="pip__close"
              onClick={() => setDismissed(true)}
              aria-label="小窓表示を閉じる"
            >
              ×
            </button>
          </div>
        )}
        <div className="pip__frame">
          <iframe
            ref={iframeRef}
            src={src}
            title={title}
            loading="lazy"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    </div>
  )
}
