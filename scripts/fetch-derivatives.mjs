#!/usr/bin/env node
/**
 * 楽曲ごとの派生動画（歌ってみた・演奏してみた・踊ってみた・MMD・アンサーソング）を
 * ニコニコ動画の公開 API から集計し、data/derivatives.json に書き出す。
 *
 *   node scripts/fetch-derivatives.mjs            # 全曲
 *   node scripts/fetch-derivatives.mjs melt ...   # 指定した楽曲だけ更新
 *   node scripts/fetch-derivatives.mjs --resume   # まだ集計していない楽曲だけ
 *
 * - 楽曲タグ: 本家動画のタグと曲名から候補を作り、「候補タグ AND 歌ってみた」の件数が最も多いものを採用
 * - 件数: スナップショット検索 API（タグ完全一致の AND 検索）の totalCount
 * - 代表動画: 各カテゴリで再生数上位 3 件
 * - コンテンツツリー: 本家動画に「親作品」として登録している子作品の総数
 */
/* global URL, URLSearchParams, setTimeout, fetch, process, console */
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..")
const songs = JSON.parse(
  fs.readFileSync(path.join(root, "data/songs.json"), "utf8")
)
const videos = JSON.parse(
  fs.readFileSync(path.join(root, "data/videos.json"), "utf8")
)
const outFile = path.join(root, "data/derivatives.json")

const SNAPSHOT =
  "https://snapshot.search.nicovideo.jp/api/v2/snapshot/video/contents/search"
const UA = "vocaloid-archive-derivatives/1.0"

/** 集計するカテゴリ（ニコニコ動画のカテゴリタグ） */
const CATEGORIES = [
  { key: "utattemita", tag: "歌ってみた" },
  { key: "ensoushitemita", tag: "演奏してみた" },
  { key: "odottemita", tag: "踊ってみた" },
  { key: "mmd", tag: "MMD" },
]

/** 楽曲タグの候補から除外するタグ */
const META_TAGS = new Set(
  [
    "音楽",
    "VOCALOID",
    "初音ミク",
    "鏡音リン",
    "鏡音レン",
    "巡音ルカ",
    "KAITO",
    "MEIKO",
    "GUMI",
    "IA",
    "歌ってみた",
    "演奏してみた",
    "踊ってみた",
    "MMD",
  ].map((t) => t.toLowerCase())
)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const fetchText = async (url, tries = 5) => {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } })
      if (res.status === 429 || res.status >= 500)
        throw new Error(`HTTP ${res.status}`)
      return await res.text()
    } catch (e) {
      if (i === tries - 1) throw e
      await sleep(1000 * 2 ** i)
    }
  }
}

const snapshot = async (params) => {
  const qs = new URLSearchParams({
    targets: "tagsExact",
    fields: "contentId,title,viewCounter,startTime",
    _sort: "-viewCounter",
    _limit: "0",
    _context: "vocaloid-archive",
    ...params,
  })
  const json = JSON.parse(await fetchText(`${SNAPSHOT}?${qs}`))
  if (json.meta.status !== 200)
    throw new Error(`snapshot ${json.meta.errorMessage} (${params.q})`)
  await sleep(150)
  return json
}

/**
 * 検索クエリ用にタグをエスケープ。空白・括弧を含むタグ、演算子と解釈される
 * 「-」始まりのタグや OR / AND はダブルクォートで囲む
 */
const quote = (tag) =>
  /[\s()"]|^-|^(OR|AND)$/i.test(tag) ? `"${tag.replaceAll('"', '\\"')}"` : tag

const decodeEntities = (s) =>
  s
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#039;", "'")
    .replaceAll("&amp;", "&")

/** アンサーソングを示す語（「フォーアンサー」「キュアアンサー」「アンサーズ」などは除く） */
const ANSWER_RE =
  /アンサーソング|answer ?song|(?<!フォー|キュア|ファイナル)アンサー(?![ァ-ヴ(（])/i

const normalize = (s) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・☆★♪!！?？。、,.'"“”「」『』~〜\-－]/g, "")

const titleVariants = (title) => {
  const set = new Set([title])
  const stripped = title
    .replace(/【[^】]*】/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[（(][^）)]*[）)]/g, "")
    .trim()
  if (stripped) set.add(stripped)
  set.add(title.replace(/\s+/g, ""))
  return [...set].filter(Boolean)
}

const originalTags = async (videoId) => {
  const xml = await fetchText(
    `https://ext.nicovideo.jp/api/getthumbinfo/${videoId}`
  )
  await sleep(200)
  return [...xml.matchAll(/<tag[^>]*>([^<]*)<\/tag>/g)].map((m) =>
    decodeEntities(m[1])
  )
}

const treeChildren = async (videoId) => {
  const text = await fetchText(
    `https://public-api.commons.nicovideo.jp/v1/tree/${videoId}/relatives/children?_offset=0&_limit=1`
  )
  await sleep(200)
  try {
    return JSON.parse(text).data?.children?.total ?? null
  } catch {
    return null
  }
}

/** 件数の比では判定できないが、楽曲タグが別の意味の動画（曲の投稿より前の動画など）に多く使われていると確認した楽曲 */
const AMBIGUOUS_IDS = new Set([
  "rest-nejishiki",
  "hirahira-agoaniki",
  "rhythm-deco",
  "blindness-john",
  "burning-burning-burning",
])

const pickTag = async (song, tags, children) => {
  const base = titleVariants(song.title)
  const baseNorm = base.map(normalize).filter((s) => s.length > 0)
  const candidates = new Set(base)
  for (const t of tags) {
    if (META_TAGS.has(t.toLowerCase())) continue
    const n = normalize(t)
    if (!n) continue
    // 曲名そのもの、または「曲名(ボカロP名)」のように括弧で区別されたタグだけを候補にする
    const qualifier = t.normalize("NFKC").match(/^(.+?)\s*\(([^()]+)\)$/)
    if (
      baseNorm.some(
        (b) => n === b || (qualifier && normalize(qualifier[1]) === b)
      )
    )
      candidates.add(t)
  }
  const scored = []
  for (const tag of candidates) {
    const { meta } = await snapshot({ q: `${quote(tag)} 歌ってみた` })
    scored.push({ tag, utattemita: meta.totalCount })
  }
  scored.sort((a, b) => b.utattemita - a.utattemita)
  let best = scored[0]
  if (!best) return null
  const isPlain = (c) => baseNorm.includes(normalize(c.tag))
  const qualified = scored.find((c) => !isPlain(c) && c.utattemita > 0)
  // 「曲名(ボカロP名)」のように同名曲と区別されたタグが十分使われていれば、そちらを優先する
  if (
    isPlain(best) &&
    qualified &&
    qualified.utattemita >= best.utattemita * 0.3
  )
    best = qualified
  let { meta: all } = await snapshot({ q: quote(best.tag) })
  // 曲名が一般的な語で、別の意味の動画が大量にタグ付けされている場合は区別されたタグを使う
  const ambiguous = all.totalCount > Math.max(1, children ?? 0) * 15
  if (ambiguous && isPlain(best) && qualified) {
    best = qualified
    ;({ meta: all } = await snapshot({ q: quote(best.tag) }))
  }
  return {
    ...best,
    total: all.totalCount,
    ambiguous:
      AMBIGUOUS_IDS.has(song.id) ||
      all.totalCount > Math.max(1, children ?? 0) * 15,
  }
}

const toItem = (d) => ({
  id: d.contentId,
  title: decodeEntities(d.title),
  views: d.viewCounter,
  publishedAt: d.startTime?.slice(0, 10),
})

const collect = async (song) => {
  const original = videos.find(
    (v) =>
      v.songId === song.id && v.platform === "niconico" && v.kind === "original"
  )
  if (!original) return null
  const tags = await originalTags(original.videoId)
  const children = await treeChildren(original.videoId)
  const picked = await pickTag(song, tags, children)
  if (!picked) return null
  const q = quote(picked.tag)
  const categories = {}
  for (const c of CATEGORIES) {
    const top = await snapshot({ q: `${q} ${c.tag}`, _limit: "3" })
    const first = await snapshot({
      q: `${q} ${c.tag}`,
      _limit: "1",
      _sort: "+startTime",
    })
    categories[c.key] = {
      count: top.meta.totalCount,
      firstAt: first.data[0]?.startTime?.slice(0, 10),
      top: top.data.map(toItem),
    }
  }
  // アンサーソング: 楽曲タグを持ち、タイトルかタグに「アンサー」を含む動画
  const answerRes = await snapshot({
    q: "アンサー",
    targets: "title,tags",
    jsonFilter: JSON.stringify({
      type: "equal",
      field: "tagsExact",
      value: picked.tag,
    }),
    fields: "contentId,title,viewCounter,startTime,tags",
    _limit: "100",
  })
  // タグが付いていない投稿も拾うため、タイトルに曲名と「アンサー」を含む動画も検索する
  // （1〜2文字の曲名は別の語の一部に一致しやすいため 3 文字以上のときだけ）
  const baseTitle = titleVariants(song.title).at(-1)
  const titleRes =
    normalize(baseTitle).length >= 3
      ? await snapshot({
          q: `${quote(baseTitle)} アンサー`,
          targets: "title",
          fields: "contentId,title,viewCounter,startTime,tags",
          _limit: "100",
        })
      : { data: [] }
  const baseNorm = titleVariants(song.title).map(normalize)
  // 曲名を含む別の曲名（「ピエロ」に対する「からくりピエロ」など）に一致した動画は除く
  const longerTitles = songs
    .map((o) => normalize(o.title))
    .filter((t) => baseNorm.some((b) => t !== b && t.includes(b)))
  const isAnswer = (d) =>
    ANSWER_RE.test(decodeEntities(d.title)) ||
    d.tags.split(" ").some((t) => ANSWER_RE.test(decodeEntities(t)))
  const seen = new Set()
  const answers = [
    ...(picked.ambiguous ? [] : answerRes.data.filter(isAnswer)),
    ...titleRes.data.filter(
      (d) =>
        ANSWER_RE.test(decodeEntities(d.title)) &&
        baseNorm.some((b) => normalize(decodeEntities(d.title)).includes(b)) &&
        !longerTitles.some((t) =>
          normalize(decodeEntities(d.title)).includes(t)
        )
    ),
  ]
    .filter((d) => !seen.has(d.contentId) && seen.add(d.contentId))
    .sort((a, b) => b.viewCounter - a.viewCounter)
  categories.answer = {
    count: answers.length,
    firstAt: answers.map((d) => d.startTime?.slice(0, 10)).sort()[0],
    top: answers.slice(0, 3).map(toItem),
  }
  return {
    songId: song.id,
    tag: picked.tag,
    tagTotal: picked.total,
    ...(picked.ambiguous ? { ambiguous: true } : {}),
    originalVideoId: original.videoId,
    treeChildren: children,
    ...categories,
  }
}

const main = async () => {
  const args = process.argv.slice(2)
  const resume = args.includes("--resume")
  const only = new Set(args.filter((a) => !a.startsWith("--")))
  const existing = fs.existsSync(outFile)
    ? JSON.parse(fs.readFileSync(outFile, "utf8"))
    : { items: [] }
  const byId = new Map(existing.items.map((d) => [d.songId, d]))
  const targets = songs.filter(
    (s) => (only.size === 0 || only.has(s.id)) && !(resume && byId.has(s.id))
  )
  let done = 0
  const save = () => {
    const items = songs.map((s) => byId.get(s.id)).filter(Boolean)
    fs.writeFileSync(
      outFile,
      JSON.stringify(
        {
          fetchedAt: new Date().toISOString().slice(0, 10),
          source: "niconico",
          items,
        },
        null,
        2
      ) + "\n"
    )
  }
  const queue = [...targets]
  const worker = async () => {
    for (let song = queue.shift(); song; song = queue.shift()) {
      try {
        const d = await collect(song)
        if (d) byId.set(song.id, d)
      } catch (e) {
        console.error(`! ${song.id}: ${e.message}`)
      }
      done++
      if (done % 20 === 0) {
        save()
        console.log(`${done}/${targets.length}`)
      }
    }
  }
  await Promise.all([worker(), worker(), worker()])
  save()
  console.log(`done ${done}/${targets.length}`)
}

main()
