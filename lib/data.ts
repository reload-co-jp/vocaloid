import albumsJson from "@/data/albums.json"
import tieupsJson from "@/data/tieups.json"
import concertsJson from "@/data/concerts.json"
import erasJson from "@/data/eras.json"
import eventsJson from "@/data/events.json"
import gamesJson from "@/data/games.json"
import genresJson from "@/data/genres.json"
import producersJson from "@/data/producers.json"
import songsJson from "@/data/songs.json"
import duetsJson from "@/data/duets.json"
import voicebanksJson from "@/data/voicebanks.json"
import videosJson from "@/data/videos.json"
import type { PlaylistTrack } from "./playlist"
import type {
  Album,
  AlbumKind,
  Concert,
  Duet,
  Era,
  Game,
  Genre,
  HistoryEvent,
  Producer,
  Song,
  Video,
  Tieup,
  TieupCategory,
  Voicebank,
} from "./types"

export type Dataset = {
  songs: Song[]
  videos: Video[]
  producers: Producer[]
  events: HistoryEvent[]
  eras: Era[]
  genres: Genre[]
  games: Game[]
  concerts: Concert[]
  albums: Album[]
  tieups: Tieup[]
  voicebanks: Voicebank[]
  duets: Duet[]
}

export const dataset: Dataset = {
  songs: songsJson as Song[],
  videos: videosJson as Video[],
  producers: producersJson as Producer[],
  events: eventsJson as HistoryEvent[],
  eras: erasJson as Era[],
  genres: genresJson as Genre[],
  games: gamesJson as Game[],
  concerts: concertsJson as Concert[],
  albums: albumsJson as Album[],
  tieups: tieupsJson as Tieup[],
  voicebanks: voicebanksJson as Voicebank[],
  duets: duetsJson as Duet[],
}

export const yearOf = (date: string): number => Number(date.slice(0, 4))

export const compareDate = (a: string, b: string): number =>
  a < b ? -1 : a > b ? 1 : 0

const byDate = <T extends { date: string }>(items: T[]): T[] =>
  [...items].sort((a, b) => compareDate(a.date, b.date))

const uniqueYears = (years: number[]): number[] =>
  [...new Set(years)].sort((a, b) => a - b)

const tally = (values: string[]): { name: string; count: number }[] => {
  const counts = new Map<string, number>()
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1))
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
}

/** ジャンル別・歌声別ページで1ページに載せる楽曲数 */
export const SONGS_PAGE_SIZE = 60

export const pageCount = (total: number, size: number): number =>
  Math.max(1, Math.ceil(total / size))

/** 歌声別・デュエット曲ページを作るのに必要な掲載曲数（内容の薄いページを増やさないため） */
export const VOICE_PAGE_MIN_SONGS = 5

/** 楽曲で使われた音声ライブラリとジャンルの集計（多い順） */
export const songStats = (songs: Song[]) => ({
  voicebanks: tally(songs.flatMap((s) => s.voicebanks)),
  genres: tally(songs.flatMap((s) => s.genres)),
  /** name はボカロPの ID */
  producers: tally(songs.flatMap((s) => s.producerIds)),
})

/** ライブの開催年（年をまたぐ巡回公演は初日の年） */
export const concertYear = (concert: Concert): number =>
  yearOf(concert.venues[0].startAt)

/** 「2025」「2022（10th Anniversary）」のような、年が必ず分かる表記 */
export const concertLabel = (concert: Concert): string => {
  const year = String(concertYear(concert))
  return concert.shortName === year ? year : `${year}（${concert.shortName}）`
}

/** そのライブで披露された楽曲の ID（日替わり曲を含む・重複なし） */
export const concertSongIds = (concert: Concert): Set<string> =>
  new Set(concert.setlists.flatMap((l) => l.songs.map((t) => t.songId)))

const sortConcerts = (concerts: Concert[]): Concert[] =>
  [...concerts].sort((a, b) =>
    compareDate(a.venues[0].startAt, b.venues[0].startAt)
  )

/** その CD に収録された掲載楽曲の ID（重複なし） */
const albumSongIds = (album: Album): Set<string> =>
  new Set(album.tracks.flatMap((t) => (t.songId ? [t.songId] : [])))

const sortAlbums = (albums: Album[]): Album[] =>
  [...albums].sort((a, b) => compareDate(a.releasedAt, b.releasedAt))

export const createRepository = (data: Dataset) => {
  const songMap = new Map(data.songs.map((s) => [s.id, s]))
  const producerMap = new Map(data.producers.map((p) => [p.id, p]))
  const pick = <T>(map: Map<string, T>, ids: string[]): T[] =>
    ids.map((id) => map.get(id)).filter((x): x is T => x !== undefined)

  const repo = {
    getSongs: () => byDate(data.songs),
    getSong: (id: string) => songMap.get(id),
    getFeaturedSongs: () => byDate(data.songs.filter((s) => s.featured)),
    getSongsByYear: (year: number) =>
      byDate(data.songs.filter((s) => yearOf(s.date) === year)),
    /** 楽曲を掲載している年（昇順） */
    getSongYears: () => uniqueYears(data.songs.map((s) => yearOf(s.date))),
    /**
     * その年の代表曲（トップのヒーロー用）。おすすめ・年表の出来事・他の楽曲からの関連付けの
     * 多さで有名度を見積もり、explicit を除いて大きいサムネイルを持つ曲を優先する
     */
    getEraHighlightSongs: (year: number, limit = 6) => {
      const eventSongIds = new Set(
        data.events
          .filter((e) => yearOf(e.date) === year)
          .flatMap((e) => e.songIds)
      )
      const linked = new Map<string, number>()
      data.songs.forEach((s) =>
        s.relatedSongIds.forEach((id) =>
          linked.set(id, (linked.get(id) ?? 0) + 1)
        )
      )
      const hasLargeThumbnail = (id: string) =>
        data.videos.some(
          (v) =>
            v.songId === id &&
            ((v.platform === "youtube" && v.kind !== "alternate") ||
              v.thumbnailUrl?.endsWith(".M"))
        )
      const score = (s: Song) =>
        (s.featured ? 4 : 0) +
        (eventSongIds.has(s.id) ? 3 : 0) +
        (linked.get(s.id) ?? 0) +
        (hasLargeThumbnail(s.id) ? 10 : 0)
      return byDate(data.songs.filter((s) => yearOf(s.date) === year))
        .filter((s) => !s.explicit)
        .map((s) => ({ song: s, score: score(s) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((x) => x.song)
    },
    getSongsByProducer: (producerId: string) =>
      byDate(data.songs.filter((s) => s.producerIds.includes(producerId))),
    getSongsByIds: (ids: string[]) => pick(songMap, ids),

    getVideosBySong: (songId: string) =>
      data.videos.filter((v) => v.songId === songId),
    /** 一覧のサムネイル用の動画（高解像度の YouTube を優先し、次に本家投稿） */
    getThumbnailVideo: (songId: string) => {
      const videos = data.videos.filter((v) => v.songId === songId)
      return (
        videos.find(
          (v) => v.platform === "youtube" && v.kind !== "alternate"
        ) ??
        videos.find((v) => v.kind === "original") ??
        videos[0]
      )
    },

    /** 再生リストに入れる情報。YouTube の公式動画がない曲は undefined */
    getPlaylistTrack: (song: Song): PlaylistTrack | undefined => {
      const video = data.videos.find(
        (v) =>
          v.songId === song.id &&
          v.platform === "youtube" &&
          v.kind !== "alternate"
      )
      return (
        video && {
          songId: song.id,
          title: song.title,
          producers: pick(producerMap, song.producerIds)
            .map((p) => p.name)
            .join("・"),
          videoId: video.videoId,
        }
      )
    },
    /** songs のうち自動で作るプレイリストの候補になる曲（YouTube の公式動画がある曲。explicit は除く） */
    getPlaylistTracks: (songs: Song[]): PlaylistTrack[] =>
      songs
        .filter((s) => !s.explicit)
        .flatMap((s) => repo.getPlaylistTrack(s) ?? []),

    getProducers: () =>
      [...data.producers].sort(
        (a, b) => a.activeFrom - b.activeFrom || a.name.localeCompare(b.name)
      ),
    getProducer: (id: string) => producerMap.get(id),
    getProducersByIds: (ids: string[]) => pick(producerMap, ids),
    /** ボカロPの活動開始年（昇順） */
    getProducerYears: () =>
      uniqueYears(data.producers.map((p) => p.activeFrom)),
    /** その年に活動を始めたボカロP */
    getProducersByActiveFrom: (year: number) =>
      repo.getProducers().filter((p) => p.activeFrom === year),
    /** その年に楽曲を発表したボカロP */
    getProducersByYear: (year: number) => {
      const ids = new Set(
        repo.getSongsByYear(year).flatMap((s) => s.producerIds)
      )
      return repo.getProducers().filter((p) => ids.has(p.id))
    },
    /** 掲載楽曲から集計したボカロPの活動データ */
    getProducerStats: (id: string) => {
      const songs = repo.getSongsByProducer(id)
      const years = uniqueYears(songs.map((s) => yearOf(s.date)))
      return {
        songCount: songs.length,
        years,
        firstSong: songs[0],
        latestSong: songs[songs.length - 1],
        ...songStats(songs),
      }
    },
    /** 楽曲で共作（連名）したボカロPと共作曲数 */
    getCollaborators: (id: string) => {
      const counts = new Map<string, number>()
      repo
        .getSongsByProducer(id)
        .flatMap((s) => s.producerIds)
        .filter((pid) => pid !== id)
        .forEach((pid) => counts.set(pid, (counts.get(pid) ?? 0) + 1))
      return [...counts]
        .flatMap(([pid, count]) => {
          const producer = producerMap.get(pid)
          return producer ? [{ producer, count }] : []
        })
        .sort((a, b) => b.count - a.count)
    },
    /** 同じ年に活動を始めたボカロP */
    getContemporaries: (id: string) => {
      const p = producerMap.get(id)
      if (!p) return []
      return repo
        .getProducersByActiveFrom(p.activeFrom)
        .filter((o) => o.id !== id)
    },
    /** 明示的な関連 + 相手側から参照されている関連（双方向化） */
    getRelatedProducers: (id: string) => {
      const p = producerMap.get(id)
      if (!p) return []
      const ids = new Set(p.relatedProducerIds)
      data.producers
        .filter((o) => o.relatedProducerIds.includes(id))
        .forEach((o) => ids.add(o.id))
      ids.delete(id)
      return pick(producerMap, [...ids])
    },

    /** 明示的な関連曲 → 同じボカロPの曲 → 同年の曲 の順で補完 */
    getRelatedSongs: (id: string, limit = 6) => {
      const song = songMap.get(id)
      if (!song) return []
      const result: Song[] = []
      const seen = new Set([id])
      const push = (list: Song[]) =>
        list.forEach((s) => {
          if (!seen.has(s.id)) {
            seen.add(s.id)
            result.push(s)
          }
        })
      push(pick(songMap, song.relatedSongIds))
      data.songs
        .filter((s) => s.relatedSongIds.includes(id))
        .forEach((s) => push([s]))
      song.producerIds.forEach((pid) => push(repo.getSongsByProducer(pid)))
      push(repo.getSongsByYear(yearOf(song.date)))
      return result.slice(0, limit)
    },
    /** 同じボカロPによる他の楽曲（共作の場合は全員分、投稿日順） */
    getOtherSongsByProducers: (id: string) => {
      const song = songMap.get(id)
      if (!song) return []
      return byDate(
        data.songs.filter(
          (s) =>
            s.id !== id &&
            s.producerIds.some((p) => song.producerIds.includes(p))
        )
      )
    },
    /** 投稿日順で前後の楽曲 */
    getAdjacentSongs: (id: string) => {
      const songs = byDate(data.songs)
      const i = songs.findIndex((s) => s.id === id)
      if (i < 0) return { prev: undefined, next: undefined }
      return { prev: songs[i - 1], next: songs[i + 1] }
    },

    /** ジャンル（掲載曲数の多い順） */
    getGenres: () =>
      data.genres
        .map((genre) => ({
          genre,
          count: data.songs.filter((s) => s.genres.includes(genre.name)).length,
        }))
        .sort((a, b) => b.count - a.count)
        .map((x) => x.genre),
    getGenre: (id: string) => data.genres.find((g) => g.id === id),
    getGenreByName: (name: string) => data.genres.find((g) => g.name === name),
    /** そのジャンルの楽曲（投稿日順） */
    getSongsByGenre: (name: string) =>
      byDate(data.songs.filter((s) => s.genres.includes(name))),
    /**
     * そのジャンルの楽曲を掲載しているか、作風・ジャンルに挙げられているボカロP
     * （そのジャンルの掲載曲数の多い順）
     */
    getProducersByGenre: (name: string) => {
      const counts = new Map(
        tally(repo.getSongsByGenre(name).flatMap((s) => s.producerIds)).map(
          (x) => [x.name, x.count]
        )
      )
      return repo
        .getProducers()
        .filter((p) => counts.has(p.id) || p.genres?.includes(name))
        .sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0))
    },

    /** 歌声別ページのある歌声ライブラリ（掲載曲数の多い順） */
    getVoicebanks: () =>
      data.voicebanks
        .map((voicebank) => ({
          voicebank,
          count: repo.getSongsByVoicebank(voicebank.name).length,
        }))
        .sort((a, b) => b.count - a.count)
        .map((x) => x.voicebank),
    getVoicebank: (id: string) => data.voicebanks.find((v) => v.id === id),
    getVoicebankByName: (name: string) =>
      data.voicebanks.find((v) => v.name === name),
    /** その歌声が参加している楽曲（投稿日順） */
    getSongsByVoicebank: (name: string) =>
      byDate(data.songs.filter((s) => s.voicebanks.includes(name))),

    /** デュエット曲ページの組み合わせ（掲載曲数の多い順） */
    getDuets: () =>
      data.duets
        .map((duet) => ({ duet, count: repo.getSongsByDuet(duet).length }))
        .sort((a, b) => b.count - a.count)
        .map((x) => x.duet),
    getDuet: (id: string) => data.duets.find((d) => d.id === id),
    getDuetVoicebanks: (duet: Duet) =>
      duet.voicebankIds.flatMap((id) => repo.getVoicebank(id) ?? []),
    /** その2人だけが歌う楽曲（投稿日順。3人以上の曲は含めない） */
    getSongsByDuet: (duet: Duet) => {
      const names = repo.getDuetVoicebanks(duet).map((v) => v.name)
      return byDate(
        data.songs.filter(
          (s) =>
            s.voicebanks.length === names.length &&
            names.every((n) => s.voicebanks.includes(n))
        )
      )
    },

    getEvents: () => byDate(data.events),
    getEventsByYear: (year: number) =>
      byDate(data.events.filter((e) => yearOf(e.date) === year)),
    getEventsBySong: (songId: string) =>
      byDate(data.events.filter((e) => e.songIds.includes(songId))),
    getEventsByProducer: (producerId: string) =>
      byDate(data.events.filter((e) => e.producerIds.includes(producerId))),

    getGames: () => data.games,
    getGame: (id: string) => data.games.find((g) => g.id === id),
    /** その楽曲を収録しているゲーム（発売・配信開始日順） */
    getGamesBySong: (songId: string) =>
      data.games
        .filter((g) =>
          g.groups.some((x) => x.songs.some((t) => t.songId === songId))
        )
        .sort((a, b) => compareDate(a.releasedAt, b.releasedAt)),

    /** ライブの一覧（開催日順） */
    getConcerts: () => sortConcerts(data.concerts),
    getConcert: (id: string) => data.concerts.find((c) => c.id === id),
    /** その楽曲が披露されたライブ（開催日順） */
    getConcertsBySong: (songId: string) =>
      sortConcerts(data.concerts.filter((c) => concertSongIds(c).has(songId))),
    /** 披露された開催回の多い順に、minCount 回以上の楽曲を返す */
    getMostPerformedSongs: (minCount: number) => {
      const counts = new Map<string, number>()
      data.concerts.forEach((c) =>
        concertSongIds(c).forEach((id) =>
          counts.set(id, (counts.get(id) ?? 0) + 1)
        )
      )
      return data.songs
        .map((song) => ({ song, count: counts.get(song.id) ?? 0 }))
        .filter((x) => x.count >= minCount)
        .sort(
          (a, b) => b.count - a.count || compareDate(a.song.date, b.song.date)
        )
    },

    /** CD の一覧（発売日順） */
    getAlbums: (kind?: AlbumKind) =>
      sortAlbums(data.albums.filter((a) => !kind || a.kind === kind)),
    /** その楽曲を収録した CD（発売日順） */
    getAlbumsBySong: (songId: string) =>
      sortAlbums(data.albums.filter((a) => albumSongIds(a).has(songId))),
    /** 収録した CD の多い順に、minCount 枚以上の楽曲を返す */
    getMostReleasedSongs: (minCount: number) => {
      const counts = new Map<string, number>()
      data.albums.forEach((a) =>
        albumSongIds(a).forEach((id) =>
          counts.set(id, (counts.get(id) ?? 0) + 1)
        )
      )
      return data.songs
        .map((song) => ({ song, count: counts.get(song.id) ?? 0 }))
        .filter((x) => x.count >= minCount)
        .sort(
          (a, b) => b.count - a.count || compareDate(a.song.date, b.song.date)
        )
    },

    /** タイアップの一覧（データの並び順） */
    getTieups: (category: TieupCategory) =>
      data.tieups.filter((t) => t.category === category),
    /** その楽曲のタイアップ先 */
    getTieupsBySong: (songId: string) =>
      data.tieups.filter((t) => t.songs.some((s) => s.songId === songId)),

    getEras: () => [...data.eras].sort((a, b) => a.year - b.year),
    getEra: (year: number) => data.eras.find((e) => e.year === year),
  }
  return repo
}

export const repo = createRepository(dataset)

/** 参照整合性チェック。問題があればメッセージの配列を返す */
export const validateDataset = (data: Dataset): string[] => {
  const errors: string[] = []
  const dateRe = /^\d{4}(-\d{2}(-\d{2})?)?$/
  const songIds = new Set<string>()
  const producerIds = new Set(data.producers.map((p) => p.id))
  const eraYears = new Set(data.eras.map((e) => e.year))

  const unique = (kind: string, ids: string[]) => {
    const seen = new Set<string>()
    ids.forEach((id) => {
      if (seen.has(id)) errors.push(`${kind}: id "${id}" が重複しています`)
      seen.add(id)
      if (!/^[a-z0-9-]+$/.test(id))
        errors.push(
          `${kind}: id "${id}" は英小文字・数字・ハイフンのみ使用できます`
        )
      // /song/year/[year]/（/era/[year]/ への転送）・/producer/year/[year]/ と URL が衝突するため
      if ((kind === "song" || kind === "producer") && id === "year")
        errors.push(`${kind}: id "year" は年代別ページの URL で使用しています`)
    })
  }
  unique(
    "song",
    data.songs.map((s) => s.id)
  )
  unique(
    "producer",
    data.producers.map((p) => p.id)
  )
  unique(
    "event",
    data.events.map((e) => e.id)
  )
  unique(
    "genre",
    data.genres.map((g) => g.id)
  )
  unique(
    "game",
    data.games.map((g) => g.id)
  )
  unique(
    "concert",
    data.concerts.map((c) => c.id)
  )
  unique(
    "album",
    data.albums.map((a) => a.id)
  )
  unique(
    "tieup",
    data.tieups.map((t) => t.id)
  )
  unique(
    "voicebank",
    data.voicebanks.map((v) => v.id)
  )
  unique(
    "duet",
    data.duets.map((d) => d.id)
  )
  data.songs.forEach((s) => songIds.add(s.id))

  if (
    new Set(data.voicebanks.map((v) => v.name)).size !== data.voicebanks.length
  )
    errors.push("voicebank: name が重複しています")
  data.voicebanks.forEach((v) => {
    const count = data.songs.filter((s) => s.voicebanks.includes(v.name)).length
    if (count < VOICE_PAGE_MIN_SONGS)
      errors.push(
        `voicebank ${v.id}: 掲載曲が${VOICE_PAGE_MIN_SONGS}曲未満（${count}曲）`
      )
    if (!dateRe.test(v.debutAt))
      errors.push(`voicebank ${v.id}: 日付形式が不正 "${v.debutAt}"`)
    if (!v.description.trim() || !v.songTrend.trim())
      errors.push(`voicebank ${v.id}: description か songTrend が空`)
    if (
      v.descriptionSource !== undefined &&
      !v.descriptionSource.startsWith("https://")
    )
      errors.push(
        `voicebank ${v.id}: descriptionSource が https:// で始まらない`
      )
  })
  data.duets.forEach((d) => {
    const names = d.voicebankIds.flatMap(
      (id) => data.voicebanks.find((v) => v.id === id)?.name ?? []
    )
    if (new Set(names).size !== 2) {
      errors.push(`duet ${d.id}: voicebankIds が不正`)
      return
    }
    const count = data.songs.filter(
      (s) =>
        s.voicebanks.length === 2 &&
        names.every((n) => s.voicebanks.includes(n))
    ).length
    if (count < VOICE_PAGE_MIN_SONGS)
      errors.push(
        `duet ${d.id}: 掲載曲が${VOICE_PAGE_MIN_SONGS}曲未満（${count}曲）`
      )
    if (!d.description.trim()) errors.push(`duet ${d.id}: description が空`)
  })

  const genreNames = new Set(data.genres.map((g) => g.name))
  if (genreNames.size !== data.genres.length)
    errors.push("genre: name が重複しています")
  data.genres.forEach((g) => {
    if (!data.songs.some((s) => s.genres.includes(g.name)))
      errors.push(`genre ${g.id}: 該当する楽曲がありません`)
    if (!g.description?.trim())
      errors.push(`genre ${g.id}: description（ジャンルの説明）がありません`)
    if (g.vocaloid !== undefined && !g.vocaloid.trim())
      errors.push(`genre ${g.id}: vocaloid が空`)
    if (
      g.descriptionSource !== undefined &&
      !g.descriptionSource.startsWith("https://")
    )
      errors.push(`genre ${g.id}: descriptionSource が https:// で始まらない`)
  })

  data.songs.forEach((s) => {
    if (!dateRe.test(s.date))
      errors.push(`song ${s.id}: 日付形式が不正 "${s.date}"`)
    if (!eraYears.has(yearOf(s.date)))
      errors.push(`song ${s.id}: ${yearOf(s.date)}年の era が未定義`)
    if (s.producerIds.length === 0)
      errors.push(`song ${s.id}: producerIds が空`)
    s.producerIds.forEach((p) => {
      if (!producerIds.has(p))
        errors.push(`song ${s.id}: 未知の producer "${p}"`)
    })
    s.relatedSongIds.forEach((r) => {
      if (!songIds.has(r)) errors.push(`song ${s.id}: 未知の関連曲 "${r}"`)
      if (r === s.id) errors.push(`song ${s.id}: 自分自身を関連曲に指定`)
    })
    if (!data.videos.some((v) => v.songId === s.id))
      errors.push(`song ${s.id}: 動画が1件もありません`)
    if (s.genres.length === 0) errors.push(`song ${s.id}: genres が空`)
    if (new Set(s.genres).size !== s.genres.length)
      errors.push(`song ${s.id}: genres が重複`)
    s.genres.forEach((g) => {
      if (!genreNames.has(g))
        errors.push(`song ${s.id}: genres.json に未定義のジャンル "${g}"`)
    })
    if (
      s.descriptionSource !== undefined &&
      !s.descriptionSource.startsWith("https://")
    )
      errors.push(`song ${s.id}: descriptionSource が https:// で始まらない`)
    if (s.explicit && s.featured)
      errors.push(`song ${s.id}: explicit の楽曲は featured にできません`)
    if (s.quote) {
      const src = data.videos.find((v) => v.id === s.quote?.videoId)
      if (!src)
        errors.push(`song ${s.id}: 引用元の動画 "${s.quote.videoId}" が未定義`)
      else if (src.songId !== s.id)
        errors.push(`song ${s.id}: 引用元の動画 "${src.id}" は別の楽曲の動画`)
      if (!s.quote.text.trim()) errors.push(`song ${s.id}: 引用文が空`)
    }
  })

  const eraOf = (year: number) => data.eras.find((e) => e.year === year)
  uniqueYears(data.songs.map((s) => yearOf(s.date))).forEach((year) => {
    if (!eraOf(year)?.songTrend?.trim())
      errors.push(`era ${year}: songTrend（楽曲の傾向）がありません`)
  })
  uniqueYears(data.producers.map((p) => p.activeFrom)).forEach((year) => {
    if (!eraOf(year)?.producerTrend?.trim())
      errors.push(`era ${year}: producerTrend（ボカロPの傾向）がありません`)
  })

  const videoIds = new Set<string>()
  data.videos.forEach((v) => {
    if (videoIds.has(v.id)) errors.push(`video: id "${v.id}" が重複しています`)
    videoIds.add(v.id)
    if (!songIds.has(v.songId))
      errors.push(`video ${v.id}: 未知の song "${v.songId}"`)
    if (v.platform === "niconico" && !/^(sm|nm|so)\d+$/.test(v.videoId))
      errors.push(`video ${v.id}: ニコニコ動画IDの形式が不正 "${v.videoId}"`)
    if (v.platform === "youtube" && !/^[\w-]{11}$/.test(v.videoId))
      errors.push(`video ${v.id}: YouTube動画IDの形式が不正 "${v.videoId}"`)
    if (v.publishedAt && !dateRe.test(v.publishedAt))
      errors.push(`video ${v.id}: 日付形式が不正 "${v.publishedAt}"`)
    if (v.thumbnailUrl !== undefined) {
      const num = v.videoId.replace(/^\D+/, "")
      if (v.platform !== "niconico")
        errors.push(`video ${v.id}: thumbnailUrl はニコニコ動画のみ`)
      else if (
        !v.thumbnailUrl.startsWith(
          `https://nicovideo.cdn.nimg.jp/thumbnails/${num}/${num}`
        )
      )
        errors.push(`video ${v.id}: thumbnailUrl が動画IDと一致しない`)
    }
  })

  data.producers.forEach((p) => {
    p.relatedProducerIds.forEach((r) => {
      if (!producerIds.has(r))
        errors.push(`producer ${p.id}: 未知の関連P "${r}"`)
    })
    if (p.genres !== undefined) {
      if (p.genres.length === 0 || p.genres.some((g) => !g.trim()))
        errors.push(`producer ${p.id}: genres が空`)
      if (new Set(p.genres).size !== p.genres.length)
        errors.push(`producer ${p.id}: genres が重複しています`)
      if (!p.genresSource?.startsWith("https://"))
        errors.push(`producer ${p.id}: genres の出典 URL がありません`)
    } else if (p.genresSource !== undefined)
      errors.push(`producer ${p.id}: genres がないのに genresSource がある`)
    if (p.style !== undefined) {
      if (!p.style.trim()) errors.push(`producer ${p.id}: style が空`)
      if (!p.styleSource?.startsWith("https://"))
        errors.push(`producer ${p.id}: style の出典 URL がありません`)
    } else if (p.styleSource !== undefined)
      errors.push(`producer ${p.id}: style がないのに styleSource がある`)
  })

  data.events.forEach((e) => {
    if (!dateRe.test(e.date))
      errors.push(`event ${e.id}: 日付形式が不正 "${e.date}"`)
    if (!eraYears.has(yearOf(e.date)))
      errors.push(`event ${e.id}: ${yearOf(e.date)}年の era が未定義`)
    e.songIds.forEach((s) => {
      if (!songIds.has(s)) errors.push(`event ${e.id}: 未知の song "${s}"`)
    })
    e.producerIds.forEach((p) => {
      if (!producerIds.has(p))
        errors.push(`event ${e.id}: 未知の producer "${p}"`)
    })
  })

  data.games.forEach((g) => {
    ;[g.releasedAt, g.asOf].forEach((d) => {
      if (!dateRe.test(d)) errors.push(`game ${g.id}: 日付形式が不正 "${d}"`)
    })
    if (!g.source.startsWith("https://"))
      errors.push(`game ${g.id}: source が https:// で始まらない`)
    g.groups.forEach((group) => {
      if (group.songs.length === 0)
        errors.push(`game ${g.id}: 「${group.label}」に収録曲がありません`)
      group.songs.forEach((t) => {
        if (!t.title.trim())
          errors.push(
            `game ${g.id}: 「${group.label}」に曲名が空の曲があります`
          )
        if (t.songId !== undefined && !songIds.has(t.songId))
          errors.push(`game ${g.id}: 未知の song "${t.songId}"`)
      })
    })
  })

  data.concerts.forEach((c) => {
    if (c.venues.length === 0) errors.push(`concert ${c.id}: 会場がありません`)
    c.venues
      .flatMap((v) => [v.startAt, ...(v.endAt ? [v.endAt] : [])])
      .forEach((d) => {
        if (!dateRe.test(d))
          errors.push(`concert ${c.id}: 日付形式が不正 "${d}"`)
      })
    ;[c.source, ...(c.officialUrl ? [c.officialUrl] : [])].forEach((url) => {
      if (!url.startsWith("https://"))
        errors.push(`concert ${c.id}: 出典が https:// で始まらない "${url}"`)
    })
    if (c.setlists.length > 1 && c.setlists.some((l) => !l.label))
      errors.push(`concert ${c.id}: 分割したセットリストに label がない`)
    c.setlists.forEach((l) => {
      if (l.songs.length === 0)
        errors.push(`concert ${c.id}: セットリストに曲がありません`)
    })
    ;[
      ...concertSongIds(c),
      ...(c.themeSongId ? [c.themeSongId] : []),
      ...(c.contestSongId ? [c.contestSongId] : []),
    ].forEach((s) => {
      if (!songIds.has(s)) errors.push(`concert ${c.id}: 未知の song "${s}"`)
    })
  })

  data.albums.forEach((a) => {
    if (!dateRe.test(a.releasedAt))
      errors.push(`album ${a.id}: 日付形式が不正 "${a.releasedAt}"`)
    if (!a.source.startsWith("https://"))
      errors.push(`album ${a.id}: 出典が https:// で始まらない "${a.source}"`)
    if (albumSongIds(a).size === 0)
      errors.push(`album ${a.id}: 掲載している楽曲がありません`)
    a.tracks.forEach((t) => {
      if (!t.title.trim()) errors.push(`album ${a.id}: 曲名が空の曲があります`)
      if (t.songId !== undefined && !songIds.has(t.songId))
        errors.push(`album ${a.id}: 未知の song "${t.songId}"`)
    })
  })

  data.tieups.forEach((t) => {
    if (t.songs.length === 0)
      errors.push(`tieup ${t.id}: 掲載している楽曲がありません`)
    if (new Set(t.songs.map((s) => s.songId)).size !== t.songs.length)
      errors.push(`tieup ${t.id}: 楽曲が重複しています`)
    t.songs.forEach((s) => {
      if (!songIds.has(s.songId))
        errors.push(`tieup ${t.id}: 未知の song "${s.songId}"`)
      if (!s.source.startsWith("https://"))
        errors.push(`tieup ${t.id}: 出典が https:// で始まらない "${s.source}"`)
    })
  })

  return errors
}
