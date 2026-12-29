#!/usr/bin/env node
/**
 * ボカロ白書の集計結果を data/report-2026.json に書き出す。
 * 引用された数値が変わらないよう、記事とグラフはこのファイルの値を使う。
 * 曲を追加しても作り直さず、作り直したときは記事の本文も直すこと。
 *
 *   node scripts/build-report.mjs
 */
/* global URL, console */
import fs from "node:fs"

const file = (name) => new URL(`../data/${name}.json`, import.meta.url)
const read = (name) => JSON.parse(fs.readFileSync(file(name), "utf8"))

const songs = read("songs")
const stats = read("video-stats")
const derivatives = read("derivatives")
const concerts = read("concerts")
const sekai = read("games").find((g) => g.id === "project-sekai")

const songById = new Map(songs.map((s) => [s.id, s]))
const yearOf = (date) => Number(date.slice(0, 4))
const songYear = (id) => yearOf(songById.get(id).date)

const round = (n) => Math.round(n * 100) / 100
const sum = (values) => values.reduce((a, b) => a + b, 0)
const average = (values) => sum(values) / values.length
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}
const percent = (items, test) =>
  (items.filter(test).length / items.length) * 100

/** 年ごとに集計した行（年の昇順） */
const byYear = (items, year, value) => {
  const groups = new Map()
  items.forEach((item) => {
    const key = year(item)
    groups.set(key, [...(groups.get(key) ?? []), item])
  })
  return [...groups]
    .sort((a, b) => a[0] - b[0])
    .map(([key, group]) => ({
      label: String(key),
      value: round(value(group, key)),
      samples: group.length,
    }))
}

// 動画の長さ・派生動画
const videoYear = (item) => songYear(item.songId)
const tagKey = (tag) =>
  tag
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u3041-\u3096]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) + 0x60)
    )

const tagSongs = new Map()
derivatives.items.forEach((d) =>
  tagSongs.set(tagKey(d.tag), (tagSongs.get(tagKey(d.tag)) ?? 0) + 1)
)
const countable = derivatives.items.filter(
  (d) => !d.ambiguous && tagSongs.get(tagKey(d.tag)) === 1
)

// 曲名（記号と空白を除いた文字。カタカナの判定では数字も除く）
const titleChars = (title) =>
  title.normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "")
const isKatakana = (song) =>
  /^[ァ-ヴー]+$/.test(titleChars(song.title).replace(/\p{N}/gu, ""))
const titleLength = (song) => [...titleChars(song.title)].length

// プロセカの既存曲
const sekaiExisting = sekai.groups.flatMap((g) =>
  g.songs
    .filter((t) => !t.original && t.songId)
    .map((t) => ({
      songId: t.songId,
      addedYear: Number(g.label.match(/\d{4}/)[0]),
    }))
)

// マジカルミライ
const seen = new Set()
const performed = concerts.flatMap((c) => {
  const year = yearOf(c.venues[0].startAt)
  const ids = [
    ...new Set(c.setlists.flatMap((l) => l.songs.map((t) => t.songId))),
  ]
  const rows = ids.map((songId) => ({ songId, year, first: !seen.has(songId) }))
  ids.forEach((id) => seen.add(id))
  return rows
})

const charts = {
  length: byYear(stats.items, videoYear, (v) =>
    median(v.map((i) => i.seconds))
  ),
  "short-songs": byYear(stats.items, videoYear, (v) =>
    percent(v, (i) => i.seconds < 180)
  ),
  mmd: byYear(
    countable,
    videoYear,
    (v) =>
      (sum(v.map((d) => d.mmd.count)) / sum(v.map((d) => d.utattemita.count))) *
      100
  ),
  "title-katakana": byYear(
    songs,
    (s) => yearOf(s.date),
    (v) => percent(v, isKatakana)
  ),
  "title-length": byYear(
    songs,
    (s) => yearOf(s.date),
    (v) => average(v.map(titleLength))
  ),
  "sekai-new-songs": byYear(
    sekaiExisting,
    (t) => t.addedYear,
    (v, year) => percent(v, (t) => year - songYear(t.songId) <= 1)
  ),
  "sekai-song-years": byYear(
    [...new Map(sekaiExisting.map((t) => [t.songId, t])).values()],
    videoYear,
    (v) => v.length
  ),
  "mirai-first": byYear(
    performed.filter((p) => p.year > 2013),
    (p) => p.year,
    (v) => percent(v, (p) => p.first)
  ),
  "mirai-age": byYear(
    performed,
    (p) => p.year,
    (v, year) => median(v.map((p) => year - songYear(p.songId)))
  ),
}

const mostViewed = [...stats.items]
  .sort((a, b) => b.views - a.views)
  .slice(0, 100)

fs.writeFileSync(
  file("report-2026"),
  `${JSON.stringify(
    {
      charts,
      mostViewed: mostViewed
        .slice(0, 10)
        .map(({ songId, views }) => ({ songId, views })),
    },
    null,
    2
  )}\n`
)

// 記事の本文に書く数値
const period = (from, to) =>
  songs.filter((s) => yearOf(s.date) >= from && yearOf(s.date) <= to)
const periods = [
  [2007, 2010],
  [2011, 2015],
  [2016, 2020],
  [2021, 2026],
].map(([from, to]) => {
  const group = period(from, to)
  return {
    period: `${from}-${to}`,
    songs: group.length,
    katakana: round(percent(group, isKatakana)),
    length: round(average(group.map(titleLength))),
  }
})
const times = new Map()
performed.forEach((p) => times.set(p.songId, (times.get(p.songId) ?? 0) + 1))
console.log(
  JSON.stringify(
    {
      periods,
      katakana: round(percent(songs, isKatakana)),
      katakanaTop100: mostViewed.filter((v) =>
        isKatakana(songById.get(v.songId))
      ).length,
      sekaiTracks: sum(sekai.groups.map((g) => g.songs.length)),
      sekaiExistingDated: sekaiExisting.length,
      miraiSongs: times.size,
      miraiOnce: [...times.values()].filter((n) => n === 1).length,
      charts,
    },
    null,
    0
  )
)
