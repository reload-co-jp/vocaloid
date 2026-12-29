#!/usr/bin/env node
/**
 * 本家動画（ニコニコ動画）の再生数・マイリスト数・長さを公開 API から取得し、
 * data/video-stats.json に書き出す。
 *
 *   node scripts/fetch-video-stats.mjs
 */
/* global URL, URLSearchParams, setTimeout, fetch, console */
import fs from "node:fs"

const file = (name) => new URL(`../data/${name}.json`, import.meta.url)
const ENDPOINT =
  "https://snapshot.search.nicovideo.jp/api/v2/snapshot/video/contents/search"
const BATCH = 50

const videos = JSON.parse(fs.readFileSync(file("videos"), "utf8")).filter(
  (v) => v.platform === "niconico" && v.kind === "original"
)
const songIdOf = new Map(videos.map((v) => [v.videoId, v.songId]))
const items = []
const ids = [...songIdOf.keys()]

for (let i = 0; i < ids.length; i += BATCH) {
  const params = new URLSearchParams({
    q: "",
    targets: "title",
    fields: "contentId,viewCounter,mylistCounter,lengthSeconds",
    _sort: "-viewCounter",
    _limit: String(BATCH),
    _context: "vocaloid-archive",
  })
  ids
    .slice(i, i + BATCH)
    .forEach((id, n) => params.set(`filters[contentId][${n}]`, id))
  const res = await fetch(`${ENDPOINT}?${params}`, {
    headers: { "User-Agent": "vocaloid-archive-video-stats/1.0" },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const { data } = await res.json()
  data.forEach((d) =>
    items.push({
      songId: songIdOf.get(d.contentId),
      videoId: d.contentId,
      views: d.viewCounter,
      mylists: d.mylistCounter,
      seconds: d.lengthSeconds,
    })
  )
  await new Promise((r) => setTimeout(r, 300))
}

items.sort((a, b) => (a.songId < b.songId ? -1 : 1))
fs.writeFileSync(
  file("video-stats"),
  `${JSON.stringify(
    { fetchedAt: new Date().toISOString().slice(0, 10), items },
    null,
    2
  )}\n`
)
console.log(`${items.length} / ${ids.length} 件`)
