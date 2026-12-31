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

/** 歌ってみた100件あたりの、ほかの派生動画の件数 */
const per100 = (kind) => (group) =>
  (sum(group.map((d) => d[kind].count)) /
    sum(group.map((d) => d.utattemita.count))) *
  100

/** 本家の投稿から最初の歌ってみたまでの日数（本家より前の動画しか残っていない曲は除く） */
const firstCovers = countable
  .filter((d) => d.utattemita.firstAt)
  .map((d) => ({
    songId: d.songId,
    days:
      (Date.parse(d.utattemita.firstAt) -
        Date.parse(songById.get(d.songId).date)) /
      86400000,
  }))
  .filter((d) => d.days >= 0)

/** 再生数のわりに歌ってみたが多い曲（100万回以上再生された曲） */
const viewsOf = new Map(stats.items.map((v) => [v.songId, v.views]))
const coverRates = countable
  .filter(
    (d) => viewsOf.get(d.songId) >= 1000000 && !songById.get(d.songId).explicit
  )
  .map((d) => ({
    songId: d.songId,
    count: d.utattemita.count,
    rate: Math.round((d.utattemita.count / viewsOf.get(d.songId)) * 1000000),
  }))
  .sort((a, b) => b.rate - a.rate)

// 曲名（記号と空白を除いた文字。カタカナの判定では数字も除く）
const titleChars = (title) =>
  title.normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "")
const isKatakana = (song) =>
  /^[ァ-ヴー]+$/.test(titleChars(song.title).replace(/\p{N}/gu, ""))
const titleLength = (song) => [...titleChars(song.title)].length

// 歌声（複数の歌声の曲は、それぞれの歌声で1曲と数える）
const CRYPTON = [
  "初音ミク",
  "鏡音リン",
  "鏡音レン",
  "巡音ルカ",
  "KAITO",
  "MEIKO",
]
const sungBy =
  (...names) =>
  (song) =>
    song.voicebanks.some((v) => names.includes(v))
const withoutCrypton = (song) => !sungBy(...CRYPTON)(song)
/** 投稿年ごとの、条件に合う曲の割合 */
const songShare = (test, items = songs) =>
  byYear(
    items,
    (s) => yearOf(s.date),
    (v) => percent(v, test)
  )

// ボカロPの活動年数（合作は最も長い人。活動開始より前の曲は0年とする）
const activeFrom = new Map(read("producers").map((p) => [p.id, p.activeFrom]))
const career = (song) =>
  Math.max(
    0,
    yearOf(song.date) -
      Math.min(...song.producerIds.map((id) => activeFrom.get(id)))
  )
const isNewcomer = (song) => career(song) <= 1
const isVeteran = (song) => career(song) >= 10

// ジャンル（複数のジャンルの曲は、それぞれのジャンルで1曲と数える）
const inGenre = (name) => (song) => song.genres.includes(name)

// 投稿日（年月までしかわからない曲は除く）
const dated = songs.filter((s) => s.date.length === 10)
const weekday = (song) => new Date(`${song.date}T00:00:00Z`).getUTCDay()
const isFriday = (song) => weekday(song) === 5
const isWeekend = (song) => [5, 6, 0].includes(weekday(song))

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
  mmd: byYear(countable, videoYear, per100("mmd")),
  "cover-count": byYear(countable, videoYear, (v) =>
    median(v.map((d) => d.utattemita.count))
  ),
  "cover-first-week": byYear(firstCovers, videoYear, (v) =>
    percent(v, (d) => d.days <= 7)
  ),
  dance: byYear(countable, videoYear, per100("odottemita")),
  instrument: byYear(countable, videoYear, per100("ensoushitemita")),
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
  "voice-miku": songShare(sungBy("初音ミク")),
  "voice-others": songShare(withoutCrypton),
  "voice-gumi": songShare(sungBy("GUMI")),
  "voice-teto": songShare(sungBy("重音テト")),
  "producer-career": byYear(
    songs,
    (s) => yearOf(s.date),
    (v) => median(v.map(career))
  ),
  "producer-new": songShare(isNewcomer),
  "producer-veteran": songShare(isVeteran),
  "genre-rock": songShare(inGenre("ロック")),
  "genre-electro": songShare(inGenre("エレクトロ")),
  "genre-ballad": songShare(inGenre("バラード")),
  "date-friday": songShare(isFriday, dated),
  "date-weekend": songShare(isWeekend, dated),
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
      mostCoveredPerView: coverRates.slice(0, 10),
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
const voiceCounts = new Map()
songs.forEach((s) =>
  s.voicebanks.forEach((v) => voiceCounts.set(v, (voiceCounts.get(v) ?? 0) + 1))
)
const top100Songs = mostViewed.map((v) => songById.get(v.songId))
/** 1つの歌声だけの曲の、本家動画の再生数の中央値 */
const soloViews = (name) => {
  const views = songs
    .filter((s) => s.voicebanks.length === 1 && s.voicebanks[0] === name)
    .flatMap((s) => viewsOf.get(s.id) ?? [])
  return { name, songs: views.length, views: median(views) }
}
const countBy = (values) => {
  const counts = new Map()
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1))
  return [...counts].sort((a, b) => b[1] - a[1])
}
const songsByProducer = countBy(songs.flatMap((s) => s.producerIds))
const prolific = new Set(
  songsByProducer.filter(([, n]) => n >= 10).map(([id]) => id)
)
const producerYears = songsByProducer.map(([id]) => {
  const years = songs
    .filter((s) => s.producerIds.includes(id))
    .map((s) => yearOf(s.date))
  return {
    id,
    span: Math.max(...years) - Math.min(...years),
    years: new Set(years).size,
  }
})
const genreNames = countBy(songs.flatMap((s) => s.genres))
/** ジャンルごとの本家動画の再生数と長さの中央値 */
const genreStats = genreNames.slice(0, 8).map(([name]) => {
  const videos = stats.items.filter((v) =>
    inGenre(name)(songById.get(v.songId))
  )
  return {
    name,
    videos: videos.length,
    views: median(videos.map((v) => v.views)),
    seconds: median(videos.map((v) => v.seconds)),
  }
})
/** ライブとゲームの影響を確かめるための、マジカルミライとプロセカの曲を除いた曲 */
const eventSongs = new Set([
  ...concerts.flatMap((c) => [
    c.themeSongId,
    c.contestSongId,
    ...c.setlists.flatMap((l) => l.songs.map((t) => t.songId)),
  ]),
  ...sekai.groups.flatMap((g) => g.songs.map((t) => t.songId)),
])
const shares = (group) => {
  const days = group.filter((s) => dated.includes(s))
  return {
    songs: group.length,
    career: median(group.map(career)),
    newcomer: round(percent(group, isNewcomer)),
    veteran: round(percent(group, isVeteran)),
    rock: round(percent(group, inGenre("ロック"))),
    electro: round(percent(group, inGenre("エレクトロ"))),
    ballad: round(percent(group, inGenre("バラード"))),
    story: round(percent(group, inGenre("物語音楽"))),
    friday: round(percent(days, isFriday)),
    weekend: round(percent(days, isWeekend)),
  }
}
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
      covers: {
        songs: countable.length,
        rated: coverRates.length,
        medianRate: median(coverRates.map((c) => c.rate)),
        ranks: ["senbonzakura", "melt", "miku-miku", "karakuri-pierrot"].map(
          (id) => [id, coverRates.findIndex((c) => c.songId === id) + 1]
        ),
        firstCovers: firstCovers.length,
        within1: round(percent(firstCovers, (d) => d.days <= 1)),
        within7: round(percent(firstCovers, (d) => d.days <= 7)),
      },
      voices: {
        kinds: voiceCounts.size,
        once: [...voiceCounts.values()].filter((n) => n === 1).length,
        counts: [...voiceCounts].sort((a, b) => b[1] - a[1]).slice(0, 10),
        withoutCrypton: songs.filter(withoutCrypton).length,
        multiple: songs.filter((s) => s.voicebanks.length > 1).length,
        top100: ["初音ミク", "GUMI", "IA"].map((name) => [
          name,
          top100Songs.filter(sungBy(name)).length,
        ]),
        top100WithoutCrypton: top100Songs.filter(withoutCrypton).length,
        soloViews: ["IA", "GUMI", "v flower", "鏡音リン", "初音ミク"].map(
          soloViews
        ),
      },
      byPeriod: [
        [2007, 2010],
        [2011, 2015],
        [2016, 2020],
        [2021, 2026],
      ].map(([from, to]) => ({
        period: `${from}-${to}`,
        all: shares(period(from, to)),
        withoutEvents: shares(
          period(from, to).filter((s) => !eventSongs.has(s.id))
        ),
      })),
      producers: {
        total: songsByProducer.length,
        once: songsByProducer.filter(([, n]) => n === 1).length,
        prolific: prolific.size,
        prolificSongs: songs.filter((s) =>
          s.producerIds.some((id) => prolific.has(id))
        ).length,
        top: songsByProducer.slice(0, 10),
        span10: producerYears.filter((p) => p.span >= 10).length,
        mostYears: [...producerYears]
          .sort((a, b) => b.years - a.years)
          .slice(0, 5),
        newcomers: songs.filter(isNewcomer).length,
        newcomersTop100: top100Songs.filter(isNewcomer).length,
        activeFrom: countBy(activeFrom.values()).slice(0, 3),
      },
      genres: {
        counts: genreNames,
        stats: genreStats,
        rockTop100: top100Songs.filter(inGenre("ロック")).length,
      },
      dates: {
        songs: dated.length,
        weekdays: countBy(dated.map(weekday)),
        months: countBy(dated.map((s) => s.date.slice(5, 7))),
        days: countBy(dated.map((s) => s.date)).slice(0, 5),
      },
      miraiSongs: times.size,
      miraiOnce: [...times.values()].filter((n) => n === 1).length,
      charts,
    },
    null,
    0
  )
)
