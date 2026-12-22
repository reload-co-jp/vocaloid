"use client"

import { usePathname, useRouter } from "next/navigation"
import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"

type Player = {
  id: number
  src: string
  title: string
  /** 動画を埋め込んでいるページのパス（小窓から戻るときに使う） */
  href: string
  /** 動画を表示する位置の要素。ページ遷移で失われると null になる */
  placeholder: HTMLElement | null
  inView: boolean
}

type State = {
  players: Player[]
  activeId: number | null
  dismissed: boolean
}

type PipContextValue = {
  register: (
    src: string,
    title: string,
    href: string,
    el: HTMLElement,
    autoplay: boolean
  ) => void
  unregister: (el: HTMLElement) => void
  setInView: (el: HTMLElement, inView: boolean) => void
  isActive: (src: string) => boolean
}

const PipContext = createContext<PipContextValue | null>(null)

/** 再生中以外の、表示位置を失った動画を取り除く */
const prune = (state: State): State => ({
  ...state,
  players: state.players.filter(
    (p) => p.placeholder !== null || p.id === state.activeId
  ),
})

const isFloating = (p: Player, state: State) =>
  p.id === state.activeId &&
  !state.dismissed &&
  (p.placeholder === null || !p.inView)

/**
 * 埋め込み動画の iframe をまとめて持つホスト。ルートレイアウトに置く。
 * iframe はページ側ではなくここで描画し、ページ側のプレースホルダーの位置に重ねて表示する。
 * レイアウトはページ遷移で作り直されないため、遷移しても iframe が破棄されず再生が途切れない。
 * 再生操作をした動画は、画面外へスクロールしたときや別ページへ移ったときに右下の小窓で表示し続ける。
 */
export const PipProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const router = useRouter()
  const [state, setState] = useState<State>({
    players: [],
    activeId: null,
    dismissed: false,
  })
  const nextId = useRef(1)
  const frameRefs = useRef(new Map<number, HTMLDivElement>())
  const iframeRefs = useRef(new Map<number, HTMLIFrameElement>())
  const stateRef = useRef(state)

  const register = useCallback<PipContextValue["register"]>(
    (src, title, href, el, autoplay) => {
      setState((s) => {
        // 小窓で再生中の同じ動画があれば、新しい表示位置に引き継ぐ
        const orphan = s.players.find(
          (p) => p.src === src && p.placeholder === null
        )
        const player: Player = {
          id: orphan?.id ?? nextId.current++,
          src,
          title,
          href,
          placeholder: el,
          inView: orphan?.inView ?? true,
        }
        return prune({
          ...s,
          // 自動再生の動画は iframe の操作を待たずに再生中とみなす
          ...(autoplay && { activeId: player.id, dismissed: false }),
          players: orphan
            ? s.players.map((p) => (p === orphan ? player : p))
            : [...s.players, player],
        })
      })
    },
    []
  )

  const unregister = useCallback((el: HTMLElement) => {
    setState((s) => {
      const target = s.players.find((p) => p.placeholder === el)
      // 小窓を閉じた動画は、ページを離れたら見えないまま再生が続かないように破棄する
      const discard = s.dismissed && target?.id === s.activeId
      return prune({
        ...s,
        ...(discard && { activeId: null, dismissed: false }),
        players: s.players.map((p) =>
          p === target ? { ...p, placeholder: null } : p
        ),
      })
    })
  }, [])

  const setInView = useCallback((el: HTMLElement, inView: boolean) => {
    setState((s) => {
      const target = s.players.find((p) => p.placeholder === el)
      if (!target || target.inView === inView) return s
      return {
        ...s,
        // 元の位置に戻ったら、閉じた状態をリセットする
        dismissed: inView && target.id === s.activeId ? false : s.dismissed,
        players: s.players.map((p) => (p === target ? { ...p, inView } : p)),
      }
    })
  }, [])

  const isActive = useCallback((src: string) => {
    const { players, activeId } = stateRef.current
    return players.some((p) => p.id === activeId && p.src === src)
  }, [])

  // クロスオリジンの iframe では再生状態を取得できないため、
  // iframe がフォーカスを得た（＝プレーヤーを操作した）ことをもって再生中とみなす
  useEffect(() => {
    const onBlur = () => {
      // フォーカス移動の反映を待ってから判定する
      setTimeout(() => {
        for (const [id, iframe] of iframeRefs.current) {
          if (document.activeElement !== iframe) continue
          setState((s) =>
            s.activeId === id && !s.dismissed
              ? s
              : prune({ ...s, activeId: id, dismissed: false })
          )
          return
        }
      }, 0)
    }
    window.addEventListener("blur", onBlur)
    return () => window.removeEventListener("blur", onBlur)
  }, [])

  // iframe をプレースホルダーの位置に重ねる
  const sync = useCallback(() => {
    const s = stateRef.current
    for (const p of s.players) {
      const el = frameRefs.current.get(p.id)
      if (!el) continue
      const style = el.style
      if (isFloating(p, s) || !p.placeholder) {
        style.top = style.left = style.width = style.height = ""
        style.visibility = isFloating(p, s) ? "" : "hidden"
        continue
      }
      const rect = p.placeholder.getBoundingClientRect()
      style.top = `${rect.top + window.scrollY}px`
      style.left = `${rect.left + window.scrollX}px`
      style.width = `${rect.width}px`
      style.height = `${rect.height}px`
      style.visibility = rect.width > 0 ? "" : "hidden"
    }
  }, [])

  useLayoutEffect(() => {
    stateRef.current = state
    sync()
  }, [state, sync])

  useEffect(() => {
    // 画像や広告の読み込みでレイアウトがずれたときに追従する
    const observer = new ResizeObserver(sync)
    observer.observe(document.body)
    for (const p of state.players)
      if (p.placeholder) observer.observe(p.placeholder)
    window.addEventListener("resize", sync)
    const timer = window.setInterval(sync, 1000)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", sync)
      window.clearInterval(timer)
    }
  }, [state.players, sync])

  const backToInline = (p: Player) => {
    if (p.placeholder) {
      p.placeholder.scrollIntoView({ behavior: "smooth", block: "center" })
    } else {
      router.push(p.href)
    }
  }

  const close = (p: Player) => {
    setState((s) =>
      p.placeholder
        ? { ...s, dismissed: true }
        : prune({ ...s, activeId: null, dismissed: false })
    )
  }

  const value = useMemo(
    () => ({ register, unregister, setInView, isActive }),
    [register, unregister, setInView, isActive]
  )

  return (
    <PipContext.Provider value={value}>
      {children}
      {state.players.map((p) => {
        const floating = isFloating(p, state)
        return (
          <div
            key={p.id}
            ref={(el) => {
              if (el) frameRefs.current.set(p.id, el)
              else frameRefs.current.delete(p.id)
            }}
            className={`pip ${floating ? "pip--floating" : "pip--inline"}`}
          >
            {floating && (
              <div className="pip__bar">
                <button
                  type="button"
                  className="pip__title"
                  onClick={() => backToInline(p)}
                  title="動画の位置に戻る"
                >
                  {p.title}
                </button>
                <button
                  type="button"
                  className="pip__close"
                  onClick={() => close(p)}
                  aria-label="小窓表示を閉じる"
                >
                  ×
                </button>
              </div>
            )}
            <div className="pip__frame">
              <iframe
                ref={(el) => {
                  if (el) iframeRefs.current.set(p.id, el)
                  else iframeRefs.current.delete(p.id)
                }}
                src={p.src}
                title={p.title}
                loading="lazy"
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        )
      })}
    </PipContext.Provider>
  )
}

/** src の動画が再生中（小窓表示を含む）かどうかを調べる関数を返す */
export const useIsPipActive = (): ((src: string) => boolean) => {
  const ctx = useContext(PipContext)
  return ctx?.isActive ?? (() => false)
}

type Props = {
  src: string
  title: string
  /** 表示と同時に再生が始まる動画か。true なら操作を待たずに小窓表示の対象にする */
  autoplay?: boolean
}

/**
 * 埋め込み動画の表示位置。iframe 本体は PipProvider が描画してこの位置に重ねる。
 */
export const PipVideoFrame: FC<Props> = ({ src, title, autoplay = false }) => {
  const ctx = useContext(PipContext)
  const pathname = usePathname()
  const placeholderRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = placeholderRef.current
    if (!ctx || !el) return
    ctx.register(src, title, pathname, el, autoplay)
    const observer = new IntersectionObserver(
      ([entry]) => ctx.setInView(el, entry.isIntersecting),
      { threshold: 0.25 }
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      ctx.unregister(el)
    }
  }, [ctx, src, title, pathname, autoplay])

  return <div ref={placeholderRef} className="video__frame" />
}
