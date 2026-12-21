import { describe, expect, it } from "vitest"
import { repo } from "./data"
import {
  daysUntilFirst,
  derivativeKinds,
  derivativeRank,
  derivativeRanking,
  derivatives,
  derivativeSearchUrl,
  getSharedTagSongIds,
  isReferenceOnly,
  summarizeDerivatives,
} from "./derivatives"

describe("derivatives dataset", () => {
  it("references existing songs only once", () => {
    const ids = derivatives.items.map((d) => d.songId)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(repo.getSong(id)).toBeDefined()
  })

  it("has stats for every category with at most 3 top videos", () => {
    for (const d of derivatives.items) {
      for (const { key } of derivativeKinds) {
        expect(d[key].count).toBeGreaterThanOrEqual(0)
        expect(d[key].top.length).toBeLessThanOrEqual(3)
        if (d[key].count === 0) expect(d[key].top).toEqual([])
      }
    }
  })
})

describe("derivative helpers", () => {
  it("detects songs aggregated under the same tag", () => {
    expect(getSharedTagSongIds("hug-kanzaki")).toEqual(["hug-mimi"])
    expect(getSharedTagSongIds("hug-mimi")).toEqual(["hug-kanzaki"])
    expect(getSharedTagSongIds("melt")).toEqual([])
    expect(
      derivativeRanking("utattemita", 1000).map((d) => d.songId)
    ).not.toContain("hug-kanzaki")
    expect(derivativeRank("hug-mimi", "utattemita")).toBeUndefined()
  })

  it("ranks songs by count", () => {
    const ranking = derivativeRanking("utattemita", 5)
    for (let i = 1; i < ranking.length; i++) {
      expect(ranking[i - 1].utattemita.count).toBeGreaterThanOrEqual(
        ranking[i].utattemita.count
      )
    }
    if (ranking[0])
      expect(derivativeRank(ranking[0].songId, "utattemita")).toBe(1)
  })

  it("computes days until the first derivative", () => {
    expect(daysUntilFirst("2007-12-07", "2007-12-12")).toBe(5)
    expect(daysUntilFirst("2007-12", "2007-12-12")).toBeUndefined()
    expect(daysUntilFirst("2007-12-07", "2007-12-01")).toBeUndefined()
  })

  it("builds niconico search URLs", () => {
    expect(derivativeSearchUrl({ tag: "メルト" }, "utattemita")).toBe(
      "https://www.nicovideo.jp/tag/%E3%83%A1%E3%83%AB%E3%83%88%20%E6%AD%8C%E3%81%A3%E3%81%A6%E3%81%BF%E3%81%9F?sort=v&order=d"
    )
    expect(derivativeSearchUrl({ tag: "メルト" }, "answer")).toContain(
      "https://www.nicovideo.jp/search/"
    )
  })
})

describe("summarizeDerivatives", () => {
  it("sums counts and skips reference-only songs", () => {
    const ids = derivatives.items.map((d) => d.songId)
    const summary = summarizeDerivatives(ids)
    const counted = derivatives.items.filter((d) => !isReferenceOnly(d))
    expect(summary.songCount).toBe(counted.length)
    const utatte = summary.kinds.find((k) => k.key === "utattemita")!
    expect(utatte.total).toBe(
      counted.reduce((sum, d) => sum + d.utattemita.count, 0)
    )
    expect(utatte.top?.songId).toBe(
      derivativeRanking("utattemita", 1)[0].songId
    )
  })

  it("returns zero songs for unknown ids", () => {
    expect(summarizeDerivatives(["nope"]).songCount).toBe(0)
  })
})
