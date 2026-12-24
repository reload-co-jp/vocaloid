#!/usr/bin/env node
/**
 * 楽曲ごとの有名なカバー動画（歌ってみた）を集め、data/covers.json に書き出す。
 *
 *   node scripts/fetch-covers.mjs            # 全曲のニコニコ動画のカバーを更新
 *   node scripts/fetch-covers.mjs melt ...   # 指定した楽曲だけ更新
 *   node scripts/fetch-covers.mjs --youtube  # 手で追加した YouTube の動画の情報だけ補完・確認
 *
 * - ニコニコ動画: 楽曲タグと「歌ってみた」タグが付いた再生数上位の動画から、タイトルに曲名があり、
 *   埋め込みが許可されているものを最大 MAX_NICONICO 件選ぶ（data/derivatives.json の楽曲タグを使う）
 * - YouTube: songId と videoId を手で書いた項目を残し、oEmbed で題名・投稿者を記録する。
 *   埋め込めない動画は警告を出して取り除く
 */
/* global AbortSignal, URL, URLSearchParams, setTimeout, fetch, process, console */
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const outFile = path.join(root, "data/covers.json")
const readJson = (file) =>
  JSON.parse(fs.readFileSync(path.join(root, file), "utf8"))
const songs = readJson("data/songs.json")
const producers = new Map(
  readJson("data/producers.json").map((p) => [p.id, p.name])
)
const videos = readJson("data/videos.json")
const siteVideoIds = new Set(videos.map((v) => v.videoId))
const derivatives = new Map(
  readJson("data/derivatives.json").items.map((d) => [d.songId, d])
)

const SNAPSHOT =
  "https://snapshot.search.nicovideo.jp/api/v2/snapshot/video/contents/search"
const UA = "vocaloid-archive-covers/1.0"
const MAX_NICONICO = 3
/** 「有名なカバー」とみなす最低の再生数 */
const MIN_VIEWS = 10000

/** カバーではない動画・複数曲をまとめた動画・無断転載とみなす語 */
const EXCLUDE_TITLE =
  /合わせてみた|ニコカラ|(?<!NO)MAD|描いた|描いて|手描き|吐いて|語って|にしてみた|cv[:：]|Live from|踊って|踊りま|ダンス|振付|MMD|演奏して|弾いて|叩いて|吹いて|ピアノ|ギター|ベース|ドラム|替え?歌|カラオケ|off ?vocal|作業用|メドレー|まとめ|選手権|比較|聴き比べ|聞き比べ|聞いてみた|聴いてみた|人力|音MAD|転載|歌わせ|歌ってもら|UTAU|重音テト|初音ミク feat|アンサー|BGM|[1-9１-９][0-9０-９]曲/i
const EXCLUDE_TAG =
  /^(踊ってみた|MMD|VOCALOIDカバー曲?|ボカロカバー|UTAUカバー曲?|人力VOCALOID|音MAD|作業用BGM|歌ってみたメドレー|替え歌.*|無断転載.*|転載.*|.*メドレー|カラオケ|ニコカラ|R-18)$/i

/** 自動の条件では除けない、カバーではない動画（公式 PV・手描き PV・別の曲・本人のライブなど） */
const EXCLUDE_IDS = new Set([
  "sm9449939",
  "sm21549447",
  "sm23157518",
  "sm20617961",
  "sm20637961",
  "sm22553759",
  "sm3459828",
  "sm23070170",
  "sm24064499",
  "sm24904967",
  "sm24802519",
  "sm1541093",
  "sm25089482",
  "sm16565150",
  "sm27071257",
  "sm21561427",
  "sm21685499",
  "sm30535774",
  "sm32247678",
  "sm36300100",
  "sm33779730",
  "sm38800792",
  "sm30627439",
  "sm32496055",
])

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const fetchText = async (url, tries = 5) => {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(20000),
      })
      if (res.status === 429 || res.status >= 500)
        throw new Error(`HTTP ${res.status}`)
      return { status: res.status, text: await res.text() }
    } catch (e) {
      if (i === tries - 1) throw e
      await sleep(1000 * 2 ** i)
    }
  }
}

const decodeEntities = (s) =>
  s
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#039;", "'")
    .replaceAll("&amp;", "&")

const normalize = (s) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・☆★♪!?。、,.'"“”’「」『』~〜\-－⇔]/g, "")

const quote = (tag) =>
  /[\s()"]|^-|^(OR|AND)$/i.test(tag) ? `"${tag.replaceAll('"', '\\"')}"` : tag

/** 「【】」や括弧の補足を除いた曲名 */
const baseTitle = (title) =>
  title.replace(/【[^】]*】|\[[^\]]*\]|[（(][^）)]*[）)]/g, "").trim() || title

const search = async (tag) => {
  const qs = new URLSearchParams({
    q: `${quote(tag)} 歌ってみた`,
    targets: "tagsExact",
    fields: "contentId,title,description,viewCounter,startTime,tags",
    "filters[viewCounter][gte]": String(MIN_VIEWS),
    _sort: "-viewCounter",
    _limit: "20",
    _context: "vocaloid-archive",
  })
  const json = JSON.parse((await fetchText(`${SNAPSHOT}?${qs}`)).text)
  if (json.meta.status !== 200)
    throw new Error(`snapshot ${json.meta.errorMessage} (${tag})`)
  await sleep(150)
  return json.data
}

/** 投稿者名と埋め込みの可否。削除・非公開の動画は null */
const thumbInfo = async (id) => {
  const { text } = await fetchText(
    `https://ext.nicovideo.jp/api/getthumbinfo/${id}`
  )
  await sleep(150)
  if (!text.includes('status="ok"')) return null
  const pick = (name) => {
    const m = text.match(new RegExp(`<${name}>([^<]*)</${name}>`))
    return m ? decodeEntities(m[1]) : undefined
  }
  if (pick("embeddable") !== "1") return null
  let thumbnailUrl = pick("thumbnail_url")
  // ハッシュ付きの URL は末尾に .M を付けると大サイズが取得できることが多い
  if (thumbnailUrl && /\.\d+$/.test(thumbnailUrl)) {
    const res = await fetch(`${thumbnailUrl}.M`, {
      method: "HEAD",
      signal: AbortSignal.timeout(20000),
    })
    if (res.ok) thumbnailUrl += ".M"
  } else {
    // 動画 ID から組み立てられる URL は記録しない
    thumbnailUrl = undefined
  }
  return {
    author: pick("user_nickname") ?? pick("ch_name"),
    thumbnailUrl,
  }
}

const collectNiconico = async (song) => {
  const d = derivatives.get(song.id)
  const title = normalize(baseTitle(song.title))
  const tag = d?.tag ?? baseTitle(song.title)
  const shared = [...derivatives.values()].some(
    (o) => o.songId !== song.id && normalize(o.tag) === normalize(tag)
  )
  // 同名の別の曲が混ざるおそれがあるときは、ボカロP名か本家動画の記載がある動画に限る
  const needsProducer =
    !d ||
    d.ambiguous ||
    shared ||
    // 短い曲名は同名の別の曲が多い（「曲名(ボカロP名)」のタグで区別されている場合を除く）
    (title.length <= 4 && normalize(tag) === title) ||
    songs.some(
      (o) => o.id !== song.id && normalize(baseTitle(o.title)) === title
    )
  const names = song.producerIds.map((id) =>
    normalize(baseTitle(producers.get(id) ?? ""))
  )
  // 動画説明文などに、ボカロP名か本家動画の ID があれば同じ曲とみなす
  const originalIds = videos
    .filter((v) => v.songId === song.id)
    .map((v) => normalize(v.videoId))
  const isSameSong = (text) =>
    [...names, ...originalIds].some((x) => x && text.includes(x))
  // 曲名を含む別の曲（「ピエロ」に対する「からくりピエロ」など）
  const longerTitles = songs
    .map((o) => normalize(baseTitle(o.title)))
    .filter((t) => t !== title && t.includes(title))
  // 別の掲載曲の名前も並ぶ動画はメドレーとみなす（短い曲名は偶然一致しやすいため除く）
  const otherTitles = songs
    .map((o) => normalize(baseTitle(o.title)))
    .filter((t) => t.length >= 4 && !title.includes(t) && !t.includes(title))
  const candidates = (await search(tag)).filter((v) => {
    const t = decodeEntities(v.title)
    const n = normalize(t)
    return (
      n.includes(title) &&
      !longerTitles.some((l) => n.includes(l)) &&
      !otherTitles.some((o) => n.includes(o)) &&
      !EXCLUDE_TITLE.test(t.replace(song.title, "")) &&
      !v.tags.split(" ").some((x) => EXCLUDE_TAG.test(x)) &&
      !siteVideoIds.has(v.contentId) &&
      !EXCLUDE_IDS.has(v.contentId) &&
      (!needsProducer ||
        isSameSong(normalize(`${t} ${v.tags} ${v.description ?? ""}`)))
    )
  })
  const result = []
  const authors = new Set()
  for (const v of candidates) {
    if (result.length >= MAX_NICONICO) break
    const info = await thumbInfo(v.contentId)
    // 同じ歌い手の動画ばかりにならないようにする
    if (!info || (info.author && authors.has(info.author))) continue
    authors.add(info.author)
    result.push({
      songId: song.id,
      platform: "niconico",
      videoId: v.contentId,
      title: decodeEntities(v.title).trim(),
      ...(info.author ? { author: info.author } : {}),
      publishedAt: v.startTime.slice(0, 10),
      views: v.viewCounter,
      ...(info.thumbnailUrl ? { thumbnailUrl: info.thumbnailUrl } : {}),
    })
  }
  return result
}

/** oEmbed で題名とチャンネル名を取得する。埋め込めない動画は null */
const completeYoutube = async (cover) => {
  const watch = `https://www.youtube.com/watch?v=${cover.videoId}`
  const { status, text } = await fetchText(
    `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`
  )
  await sleep(150)
  if (status !== 200) {
    console.warn(`! ${cover.songId}: YouTube ${cover.videoId} HTTP ${status}`)
    return null
  }
  const json = JSON.parse(text)
  return {
    songId: cover.songId,
    platform: "youtube",
    videoId: cover.videoId,
    title: json.title,
    author: json.author_name,
  }
}

const main = async () => {
  const args = process.argv.slice(2)
  const youtubeOnly = args.includes("--youtube")
  const only = new Set(args.filter((a) => !a.startsWith("--")))
  const covers = fs.existsSync(outFile)
    ? readJson("data/covers.json").items
    : []
  const bySong = (platform) => {
    const map = new Map()
    for (const c of covers.filter((x) => x.platform === platform))
      map.set(c.songId, [...(map.get(c.songId) ?? []), c])
    return map
  }
  const niconico = bySong("niconico")
  const youtube = bySong("youtube")
  const queue = songs.filter((s) => only.size === 0 || only.has(s.id))
  const total = queue.length
  let done = 0
  const worker = async () => {
    for (let song = queue.shift(); song; song = queue.shift()) {
      try {
        if (!youtubeOnly) niconico.set(song.id, await collectNiconico(song))
        const checked = []
        for (const c of youtube.get(song.id) ?? [])
          checked.push(await completeYoutube(c))
        youtube.set(song.id, checked.filter(Boolean))
      } catch (e) {
        // 取得に失敗した楽曲は前回の内容を残す
        console.error(`! ${song.id}: ${e.message}`)
      }
      done++
      if (done % 100 === 0) console.log(`${done}/${total}`)
    }
  }
  await Promise.all([worker(), worker(), worker()])
  const items = songs.flatMap((s) => [
    ...(youtube.get(s.id) ?? []),
    ...(niconico.get(s.id) ?? []),
  ])
  const fetchedAt = new Date().toISOString().slice(0, 10)
  fs.writeFileSync(
    outFile,
    JSON.stringify({ fetchedAt, items }, null, 2) + "\n"
  )
  console.log(`done ${done}/${total}, ${items.length} covers`)
}

main()
