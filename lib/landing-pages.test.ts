import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import sitemap from "@/app/sitemap"
import { concertLabel, dataset, repo } from "./data"
import { gameUnits } from "./games"
import { reportCharts } from "./report"
import { getSongNote, getVideoStats } from "./song-facts"
import { themes } from "./themes"
import notes from "@/data/song-notes.json"
import stats from "@/data/video-stats.json"

const urls = sitemap().map((x) => new URL(x.url).pathname)

describe("themes", () => {
  it("lists existing, non-explicit songs with a reason", () => {
    themes.forEach((t) => {
      const ids = t.songs.map((s) => s.songId)
      expect(new Set(ids).size).toBe(ids.length)
      expect(t.title).toContain(`${ids.length}選`)
      t.songs.forEach(({ songId, reason }) => {
        expect(repo.getSong(songId), songId).toBeDefined()
        expect(repo.getSong(songId)?.explicit, songId).toBeFalsy()
        expect(reason.trim()).not.toBe("")
      })
      expect(urls).toContain(`/theme/${t.id}/`)
    })
  })

  it("keeps the beginner list in order of release", () => {
    const dates = themes
      .find((t) => t.id === "beginner")!
      .songs.map((s) => repo.getSong(s.songId)!.date)
    expect(dates).toEqual([...dates].sort())
  })
})

describe("song notes and video stats", () => {
  it("refers to the original video of each song", () => {
    ;[
      ...notes.map((n) => [n.songId, n.sourceVideoId]),
      ...stats.items.map((s) => [s.songId, s.videoId]),
    ].forEach(([songId, videoId]) => {
      expect(
        dataset.videos.find((v) => v.id === videoId)?.songId,
        `${songId} ${videoId}`
      ).toBe(songId)
    })
    expect(new Set(notes.map((n) => n.songId)).size).toBe(notes.length)
    expect(getSongNote("melt")?.text).toBeTruthy()
    expect(getVideoStats("senbonzakura")?.rank).toBe(1)
  })
})

describe("concert and game pages", () => {
  it("shows the year of concerts whose name has no year", () => {
    const labels = repo.getConcerts().map(concertLabel)
    expect(labels).toContain("2022（10th Anniversary）")
    expect(labels).toContain("2025")
  })

  it("has a page for every concert, game and unit", () => {
    repo
      .getConcerts()
      .forEach((c) => expect(urls).toContain(`/concert/${c.id}/`))
    repo.getGames().forEach((g) => expect(urls).toContain(`/game/${g.id}/`))
    const units = gameUnits(repo.getGame("project-sekai")!)
    expect(units).toHaveLength(5)
    units.forEach((u) => expect(urls).toContain(`/game/project-sekai/${u.id}/`))
    expect(gameUnits(repo.getGame("project-diva-mega39s")!)).toHaveLength(0)
  })
})

describe("report", () => {
  it("keeps every value inside the axis", () => {
    reportCharts.forEach((c) =>
      c.rows.forEach((r) => {
        expect(r.value).toBeGreaterThanOrEqual(0)
        expect(r.value, `${c.id} ${r.label}`).toBeLessThanOrEqual(
          c.ticks[c.ticks.length - 1]
        )
      })
    )
  })

  it("shows every chart in the article it links to", () => {
    reportCharts.forEach((c) => {
      const mdx = readFileSync(`content/specials/${c.slug}.mdx`, "utf8")
      expect(mdx, c.id).toContain(`<ReportFigure id="${c.id}" />`)
    })
  })
})
