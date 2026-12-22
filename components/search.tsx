"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { FC, ReactNode, useEffect, useMemo, useState } from "react"
import { SearchForm } from "@/components/search-form"
import { formatDot } from "@/lib/format"
import {
  createSearcher,
  type SearchIndex,
  type SearchProducer,
  type SearchSong,
} from "@/lib/search"

/** 最初に表示する件数。残りはボタンで表示する */
const INITIAL_LIMIT = 30
/** 入力が止まってから URL に反映するまでの時間（ミリ秒） */
const URL_DELAY = 500

const fetchIndex = async (): Promise<SearchIndex> => {
  const res = await fetch("/search-index.json")
  if (!res.ok) throw new Error(`search-index.json: ${res.status}`)
  return res.json()
}

const ResultList = <T extends { id: string }>({
  title,
  unit,
  items,
  children,
}: {
  title: string
  unit: string
  items: T[]
  children: (item: T) => ReactNode
}) => {
  const [expanded, setExpanded] = useState(false)
  if (items.length === 0) return null
  const shown = expanded ? items : items.slice(0, INITIAL_LIMIT)
  return (
    <section className="search-results">
      <h2 className="search-results__title">
        {title}
        <small>
          {items.length}
          {unit}
        </small>
      </h2>
      <ul>
        {shown.map((item) => (
          <li key={item.id}>{children(item)}</li>
        ))}
      </ul>
      {shown.length < items.length && (
        <button
          type="button"
          className="search-results__more"
          onClick={() => setExpanded(true)}
        >
          残り{items.length - shown.length}
          {unit}を表示
        </button>
      )}
    </section>
  )
}

const ProducerRow: FC<{ producer: SearchProducer }> = ({ producer }) => (
  <Link href={`/producer/${producer.id}/`} prefetch={false}>
    <span className="search-results__name">{producer.name}</span>
    <span className="search-results__meta">
      {producer.activeFrom}年〜・{producer.songCount}曲
    </span>
  </Link>
)

const SongRow: FC<{ song: SearchSong; producers: string }> = ({
  song,
  producers,
}) => (
  <Link href={`/song/${song.id}/`} prefetch={false}>
    <span className="search-results__name">
      {song.title}
      {song.explicit && <span className="explicit-badge">下ネタ注意</span>}
    </span>
    <span className="search-results__meta">
      {producers}・<time dateTime={song.date}>{formatDot(song.date)}</time>
    </span>
  </Link>
)

/** 曲とボカロPを、入力に合わせてブラウザ上で検索する。検索語は URL の q に残す */
export const Search: FC = () => {
  const urlQuery = useSearchParams().get("q") ?? ""
  const [query, setQuery] = useState(urlQuery)
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery)
  // 自分で URL に書いた検索語。リンクなどで URL が変わった場合と区別する
  const [writtenQuery, setWrittenQuery] = useState(urlQuery)
  const [index, setIndex] = useState<SearchIndex | null>(null)
  const [failed, setFailed] = useState(false)

  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery)
    if (urlQuery !== writtenQuery) {
      setWrittenQuery(urlQuery)
      setQuery(urlQuery)
    }
  }

  useEffect(() => {
    let ignore = false
    fetchIndex().then(
      (data) => !ignore && setIndex(data),
      () => !ignore && setFailed(true)
    )
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    if (query === urlQuery) return
    const timer = setTimeout(() => {
      setWrittenQuery(query)
      window.history.replaceState(
        null,
        "",
        query ? `?q=${encodeURIComponent(query)}` : window.location.pathname
      )
    }, URL_DELAY)
    return () => clearTimeout(timer)
  }, [query, urlQuery])

  const search = useMemo(() => index && createSearcher(index), [index])
  const producerNames = useMemo(
    () => new Map(index?.producers.map((p) => [p.id, p.name])),
    [index]
  )
  const result = useMemo(() => search?.(query), [search, query])
  const total = result ? result.songs.length + result.producers.length : 0

  const status = () => {
    if (!query.trim()) return "曲名かボカロP名を入力してください。"
    if (failed)
      return "検索データを読み込めませんでした。ページを再読み込みしてください。"
    if (!result) return "検索データを読み込んでいます…"
    return total > 0
      ? `${total}件見つかりました。`
      : "一致する曲やボカロPは見つかりませんでした。"
  }

  return (
    <>
      <SearchForm value={query} onChange={(e) => setQuery(e.target.value)} />
      <p className="muted search-status" role="status">
        {status()}
      </p>
      {result && (
        <div key={query}>
          <ResultList title="ボカロP" unit="名" items={result.producers}>
            {(p) => <ProducerRow producer={p} />}
          </ResultList>
          <ResultList title="楽曲" unit="曲" items={result.songs}>
            {(s) => (
              <SongRow
                song={s}
                producers={s.producerIds
                  .map((id) => producerNames.get(id))
                  .filter(Boolean)
                  .join("・")}
              />
            )}
          </ResultList>
        </div>
      )}
    </>
  )
}
