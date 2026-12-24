import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { createRepository, dataset, repo, validateDataset } from "./data"
import { formatDate } from "./format"

describe("dataset", () => {
  it("passes referential integrity checks", () => {
    expect(validateDataset(dataset)).toEqual([])
  })

  it("covers every year from 2007 to 2026", () => {
    for (let y = 2007; y <= 2026; y++) {
      expect(repo.getEra(y)).toBeDefined()
      expect(repo.getSongsByYear(y).length).toBeGreaterThan(0)
      expect(repo.getEventsByYear(y).length).toBeGreaterThan(0)
    }
  })
})

describe("validateDataset", () => {
  it("reports broken references", () => {
    const broken = {
      ...dataset,
      songs: [
        ...dataset.songs,
        {
          id: "broken",
          title: "x",
          producerIds: ["nobody"],
          date: "1999-01-01",
          voicebanks: [],
          genres: [],
          description: "",
          relatedSongIds: ["missing"],
        },
      ],
    }
    const errors = validateDataset(broken)
    expect(errors).toContain('song broken: 未知の producer "nobody"')
    expect(errors).toContain('song broken: 未知の関連曲 "missing"')
    expect(errors).toContain("song broken: 1999年の era が未定義")
    expect(errors).toContain("song broken: 動画が1件もありません")
  })

  it("rejects explicit songs marked as featured", () => {
    const song = { ...dataset.songs[0], explicit: true, featured: true }
    const errors = validateDataset({
      ...dataset,
      songs: [song, ...dataset.songs.slice(1)],
    })
    expect(errors).toContain(
      `song ${song.id}: explicit の楽曲は featured にできません`
    )
  })
})

describe("repository", () => {
  it("supports multiple videos per song", () => {
    expect(repo.getVideosBySong("migikata-no-chou").length).toBe(2)
    const platforms = repo
      .getVideosBySong("senbonzakura")
      .map((v) => v.platform)
    expect(platforms).toEqual(["niconico", "youtube"])
  })

  it("picks well-known songs of the era for the hero collage", () => {
    repo.getEras().forEach((era) => {
      const songs = repo.getEraHighlightSongs(era.year)
      expect(songs.length).toBeGreaterThan(0)
      expect(songs.length).toBeLessThanOrEqual(6)
      songs.forEach((s) => {
        expect(s.date.startsWith(String(era.year))).toBe(true)
        expect(s.explicit).toBeFalsy()
      })
    })
    expect(repo.getEraHighlightSongs(2007).map((s) => s.id)).toContain("melt")
  })

  it("returns explicit related songs first, without the song itself", () => {
    const related = repo.getRelatedSongs("melt").map((s) => s.id)
    expect(related.slice(0, 2)).toEqual(["world-is-mine", "koi-wa-sensou"])
    expect(related).not.toContain("melt")
    expect(new Set(related).size).toBe(related.length)
  })

  it("lists other songs by the same producers in date order", () => {
    const songs = repo.getOtherSongsByProducers("melt")
    expect(songs.length).toBeGreaterThan(0)
    expect(songs.map((s) => s.id)).not.toContain("melt")
    songs.forEach((s) => expect(s.producerIds).toContain("ryo"))
    const dates = songs.map((s) => s.date)
    expect(dates).toEqual([...dates].sort())
  })

  it("returns chronologically adjacent songs", () => {
    const all = repo.getSongs()
    const { prev, next } = repo.getAdjacentSongs(all[1].id)
    expect(prev?.id).toBe(all[0].id)
    expect(next?.id).toBe(all[2].id)
    expect(repo.getAdjacentSongs(all[0].id).prev).toBeUndefined()
    expect(repo.getAdjacentSongs(all.at(-1)!.id).next).toBeUndefined()
  })

  it("makes producer relations bidirectional", () => {
    const r = createRepository({
      ...dataset,
      producers: [
        {
          id: "a",
          name: "A",
          profile: "",
          activeFrom: 2007,
          relatedProducerIds: ["b"],
        },
        {
          id: "b",
          name: "B",
          profile: "",
          activeFrom: 2007,
          relatedProducerIds: [],
        },
      ],
    })
    expect(r.getRelatedProducers("b").map((p) => p.id)).toEqual(["a"])
  })

  it("lists producers active in a year from their songs", () => {
    const ids = repo.getProducersByYear(2009).map((p) => p.id)
    expect(ids).toContain("wowaka")
    expect(ids).not.toContain("kemu")
  })
})

describe("year pages", () => {
  it("puts every song and producer on exactly one year page", () => {
    const songs = repo.getSongYears().flatMap((y) => repo.getSongsByYear(y))
    expect(songs).toEqual(repo.getSongs())
    const producers = repo
      .getProducerYears()
      .flatMap((y) => repo.getProducersByActiveFrom(y))
    expect(producers).toEqual(repo.getProducers())
  })

  it("reserves the id used by the year page URLs", () => {
    const errors = validateDataset({
      ...dataset,
      songs: [...dataset.songs, { ...dataset.songs[0], id: "year" }],
    })
    expect(errors).toContain(
      'song: id "year" は年代別ページの URL で使用しています'
    )
  })
})

describe("genre pages", () => {
  it("lists every song on a page of each of its genres", () => {
    for (const s of repo.getSongs())
      for (const name of s.genres)
        expect(repo.getSongsByGenre(name)).toContain(s)
  })

  it("lists producers by songs or researched genres, most songs first", () => {
    const [a, b, c, d] = dataset.producers.map((p) => ({
      ...p,
      genres: undefined as string[] | undefined,
    }))
    const song = (id: string, producerId: string, genre: string) => ({
      ...dataset.songs[0],
      id,
      producerIds: [producerId],
      genres: [genre],
    })
    const r = createRepository({
      ...dataset,
      producers: [{ ...a, genres: ["ジャズ"] }, b, c, d],
      songs: [
        song("s1", b.id, "ジャズ"),
        song("s2", c.id, "ジャズ"),
        song("s3", c.id, "ジャズ"),
        song("s4", d.id, "ロック"),
      ],
    })
    expect(r.getProducersByGenre("ジャズ").map((p) => p.id)).toEqual([
      c.id,
      b.id,
      a.id,
    ])
  })

  it("rejects undefined and unused genres", () => {
    const [s, ...rest] = dataset.songs
    const errors = validateDataset({
      ...dataset,
      songs: [{ ...s, genres: [...s.genres, "未定義"] }, ...rest],
      genres: [
        ...dataset.genres,
        { id: "unused", name: "未使用", description: "説明" },
      ],
    })
    expect(errors).toEqual([
      "genre unused: 該当する楽曲がありません",
      `song ${s.id}: genres.json に未定義のジャンル "未定義"`,
    ])
  })
})

describe("genre descriptions", () => {
  it("requires a description but not a relation to vocaloid", () => {
    const [a, b, ...rest] = dataset.genres
    const errors = validateDataset({
      ...dataset,
      genres: [
        { ...a, description: "", descriptionSource: "http://example.com" },
        { ...b, vocaloid: undefined },
        ...rest,
      ],
    })
    expect(errors).toEqual([
      `genre ${a.id}: description（ジャンルの説明）がありません`,
      `genre ${a.id}: descriptionSource が https:// で始まらない`,
    ])
  })
})

describe("year trends", () => {
  it("requires a trend text for every year page", () => {
    const [era, ...rest] = dataset.eras
    const errors = validateDataset({
      ...dataset,
      eras: [
        { ...era, songTrend: undefined, producerTrend: undefined },
        ...rest,
      ],
    })
    expect(errors).toEqual([
      `era ${era.year}: songTrend（楽曲の傾向）がありません`,
      `era ${era.year}: producerTrend（ボカロPの傾向）がありません`,
    ])
  })
})

describe("formatDate", () => {
  it("formats partial dates", () => {
    expect(formatDate("2007-08-31")).toBe("2007年8月31日")
    expect(formatDate("2012-01")).toBe("2012年1月")
    expect(formatDate("2010")).toBe("2010年")
  })
})

describe("producer helpers", () => {
  it("aggregates producer stats from songs", () => {
    const [producer] = repo
      .getProducers()
      .sort(
        (a, b) =>
          repo.getSongsByProducer(b.id).length -
          repo.getSongsByProducer(a.id).length
      )
    const songs = repo.getSongsByProducer(producer.id)
    const stats = repo.getProducerStats(producer.id)
    expect(stats.songCount).toBe(songs.length)
    expect(stats.firstSong?.id).toBe(songs[0].id)
    expect(stats.latestSong?.id).toBe(songs[songs.length - 1].id)
    expect(stats.years).toEqual([...stats.years].sort((a, b) => a - b))
    const counts = stats.voicebanks.map((v) => v.count)
    expect(counts).toEqual([...counts].sort((a, b) => b - a))
  })

  it("finds co-credited producers in both directions", () => {
    const song = dataset.songs.find((s) => s.producerIds.length > 1)
    expect(song).toBeDefined()
    const [a, b] = song!.producerIds
    expect(repo.getCollaborators(a).map((c) => c.producer.id)).toContain(b)
    expect(repo.getCollaborators(b).map((c) => c.producer.id)).toContain(a)
    expect(repo.getCollaborators(a).map((c) => c.producer.id)).not.toContain(a)
  })

  it("lists producers who started in the same year", () => {
    const p = repo.getProducers()[0]
    const list = repo.getContemporaries(p.id)
    expect(list.every((o) => o.activeFrom === p.activeFrom)).toBe(true)
    expect(list.map((o) => o.id)).not.toContain(p.id)
  })
})

describe("producer genres", () => {
  it("requires a source URL with researched genres", () => {
    const p = {
      ...dataset.producers[0],
      genres: ["ロック"],
      genresSource: undefined,
    }
    const errors = validateDataset({
      ...dataset,
      producers: [p, ...dataset.producers.slice(1)],
    })
    expect(errors).toContain(`producer ${p.id}: genres の出典 URL がありません`)
  })
})

describe("games", () => {
  it("finds the games a song appears in", () => {
    const track = dataset.games[0].groups
      .flatMap((g) => g.songs)
      .find((t) => t.songId)
    expect(repo.getGamesBySong(track!.songId!).map((g) => g.id)).toContain(
      dataset.games[0].id
    )
    expect(repo.getGamesBySong("unknown")).toEqual([])
  })

  it("links to an existing special article that lists the songs", () => {
    dataset.games.forEach((g) => {
      const source = readFileSync(
        `content/specials/${g.specialSlug}.mdx`,
        "utf8"
      )
      expect(source).toContain(`<GameSongs id="${g.id}" />`)
    })
  })

  it("rejects unknown songs and a non-https source", () => {
    const g = {
      ...dataset.games[0],
      source: "http://example.com",
      groups: [{ label: "2020年", songs: [{ title: "a", songId: "unknown" }] }],
    }
    const errors = validateDataset({ ...dataset, games: [g] })
    expect(errors).toContain(`game ${g.id}: source が https:// で始まらない`)
    expect(errors).toContain(`game ${g.id}: 未知の song "unknown"`)
  })
})

describe("concerts", () => {
  it("finds the concerts a song was performed at in date order", () => {
    const ids = repo.getConcertsBySong("hand-in-hand").map((c) => c.id)
    expect(ids[0]).toBe("magical-mirai-2015")
    expect(ids).toEqual([...ids].sort())
    expect(new Set(ids).size).toBe(ids.length)
    expect(repo.getConcertsBySong("unknown")).toEqual([])
  })

  it("counts a song once per concert even if setlists are split", () => {
    const top = repo.getMostPerformedSongs(1)
    top.forEach(({ song, count }) =>
      expect(count).toBe(repo.getConcertsBySong(song.id).length)
    )
    expect(top[0].song.id).toBe("hand-in-hand")
  })

  it("links to an existing special article that lists the setlists", () => {
    dataset.concerts.forEach((c) => {
      const source = readFileSync(
        `content/specials/${c.specialSlug}.mdx`,
        "utf8"
      )
      expect(source).toContain("<ConcertSetlists />")
    })
  })

  it("rejects unknown songs, a non-https source and unlabeled splits", () => {
    const c = {
      ...dataset.concerts[0],
      source: "http://example.com",
      setlists: [
        { songs: [{ title: "a", songId: "unknown" }] },
        { label: "b", songs: [] },
      ],
    }
    const errors = validateDataset({ ...dataset, concerts: [c] })
    expect(errors).toEqual(
      expect.arrayContaining([
        `concert ${c.id}: 出典が https:// で始まらない "http://example.com"`,
        `concert ${c.id}: 未知の song "unknown"`,
        `concert ${c.id}: 分割したセットリストに label がない`,
        `concert ${c.id}: セットリストに曲がありません`,
      ])
    )
  })
})

describe("albums", () => {
  it("finds the CDs a song was released on in date order", () => {
    const ids = repo.getAlbumsBySong("packaged").map((a) => a.id)
    expect(ids[0]).toBe("re-package")
    expect(new Set(ids).size).toBe(ids.length)
    expect(repo.getAlbumsBySong("unknown")).toEqual([])
  })

  it("counts a song once per CD even if it has several versions", () => {
    repo
      .getMostReleasedSongs(1)
      .forEach(({ song, count }) =>
        expect(count).toBe(repo.getAlbumsBySong(song.id).length)
      )
  })

  it("links to an existing special article that lists the tracks", () => {
    dataset.albums.forEach((a) => {
      const source = readFileSync(
        `content/specials/${a.specialSlug}.mdx`,
        "utf8"
      )
      expect(source).toContain(`<AlbumTracks kind="${a.kind}" />`)
    })
  })

  it("rejects unknown songs and a non-https source", () => {
    const a = {
      ...dataset.albums[0],
      source: "http://example.com",
      tracks: [{ title: "a", songId: "unknown" }],
    }
    const errors = validateDataset({ ...dataset, albums: [a] })
    expect(errors).toEqual([
      `album ${a.id}: 出典が https:// で始まらない "http://example.com"`,
      `album ${a.id}: 未知の song "unknown"`,
    ])
  })
})

describe("tieups", () => {
  it("finds the clients a song was tied up with", () => {
    const ids = repo.getTieupsBySong("tell-your-world").map((t) => t.id)
    expect(ids).toEqual(["google-chrome"])
    expect(repo.getTieupsBySong("unknown")).toEqual([])
  })

  it("lists every category in the special article", () => {
    const source = readFileSync("content/specials/tie-up-songs.mdx", "utf8")
    new Set(dataset.tieups.map((t) => t.category)).forEach((category) =>
      expect(source).toContain(`<TieupSongs category="${category}" />`)
    )
  })

  it("rejects unknown or duplicate songs and a non-https source", () => {
    const song = { songId: "unknown", source: "http://example.com" }
    const t = { ...dataset.tieups[0], songs: [song, song] }
    const errors = validateDataset({ ...dataset, tieups: [t] })
    expect(errors).toContain(`tieup ${t.id}: 楽曲が重複しています`)
    expect(errors).toContain(`tieup ${t.id}: 未知の song "unknown"`)
    expect(errors).toContain(
      `tieup ${t.id}: 出典が https:// で始まらない "http://example.com"`
    )
  })
})

describe("song description", () => {
  it("rejects a non-https description source and duplicate genres", () => {
    const s = {
      ...dataset.songs[0],
      genres: ["ポップ", "ポップ"],
      descriptionSource: "http://example.com",
    }
    const errors = validateDataset({
      ...dataset,
      songs: [s, ...dataset.songs.slice(1)],
    })
    expect(errors).toContain(`song ${s.id}: genres が重複`)
    expect(errors).toContain(
      `song ${s.id}: descriptionSource が https:// で始まらない`
    )
  })
})

describe("producer style", () => {
  it("requires a source URL with a style description", () => {
    const p = {
      ...dataset.producers[0],
      style: "ロックが中心。",
      styleSource: undefined,
    }
    const errors = validateDataset({
      ...dataset,
      producers: [p, ...dataset.producers.slice(1)],
    })
    expect(errors).toContain(`producer ${p.id}: style の出典 URL がありません`)
  })
})
