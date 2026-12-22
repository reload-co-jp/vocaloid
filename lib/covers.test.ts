import { describe, expect, it } from "vitest"
import { covers, getCovers } from "./covers"
import { repo } from "./data"

describe("covers dataset", () => {
  it("references existing songs", () => {
    const unknown = covers.items.filter((c) => !repo.getSong(c.songId))
    expect(unknown).toEqual([])
  })

  it("has a valid video ID, title and author", () => {
    const invalid = covers.items.filter(
      (c) =>
        !(c.platform === "youtube" ? /^[\w-]{11}$/ : /^(sm|nm|so)\d+$/).test(
          c.videoId
        ) ||
        !c.title ||
        (c.platform === "youtube" && !c.author)
    )
    expect(invalid).toEqual([])
  })

  it("does not repeat a video or list the song's own videos", () => {
    const keys = covers.items.map((c) => c.videoId)
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([])
    const own = covers.items.filter((c) =>
      repo.getVideosBySong(c.songId).some((v) => v.videoId === c.videoId)
    )
    expect(own).toEqual([])
  })

  it("returns the covers of a song", () => {
    expect(getCovers("melt").length).toBeGreaterThan(0)
    expect(getCovers("melt").every((c) => c.songId === "melt")).toBe(true)
    expect(getCovers("nope")).toEqual([])
  })
})
