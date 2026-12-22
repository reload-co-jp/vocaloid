import { describe, expect, it } from "vitest"
import { repo } from "./data"
import { pickRandom, playlistEmbedUrl } from "./playlist"

describe("pickRandom", () => {
  it("picks distinct items up to count", () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8]
    const picked = pickRandom(items, 5)
    expect(picked).toHaveLength(5)
    expect(new Set(picked).size).toBe(5)
    picked.forEach((x) => expect(items).toContain(x))
  })

  it("returns all items when count exceeds the length", () => {
    expect(pickRandom([1, 2, 3], 10).sort()).toEqual([1, 2, 3])
  })

  it("uses the given random source", () => {
    expect(pickRandom([1, 2, 3, 4], 2, () => 0)).toEqual([1, 2])
    expect(pickRandom([1, 2, 3, 4], 2, () => 0.999)).toEqual([4, 1])
  })

  it("does not mutate the input", () => {
    const items = [1, 2, 3]
    pickRandom(items, 3, () => 0.999)
    expect(items).toEqual([1, 2, 3])
  })
})

describe("playlistEmbedUrl", () => {
  it("plays the first video and queues the rest", () => {
    expect(playlistEmbedUrl(["aaa", "bbb", "ccc"])).toBe(
      "https://www.youtube-nocookie.com/embed/aaa?autoplay=1&playlist=bbb,ccc"
    )
  })

  it("omits playlist for a single video", () => {
    expect(playlistEmbedUrl(["aaa"])).toBe(
      "https://www.youtube-nocookie.com/embed/aaa?autoplay=1"
    )
  })
})

describe("getPlaylistTracks", () => {
  it("returns non-explicit songs of the year that have a YouTube video", () => {
    for (const era of repo.getEras()) {
      const tracks = repo.getPlaylistTracks(repo.getSongsByYear(era.year))
      expect(tracks.length).toBeGreaterThan(0)
      for (const t of tracks) {
        const song = repo.getSong(t.songId)
        expect(song?.explicit).toBeFalsy()
        expect(song?.date.startsWith(String(era.year))).toBe(true)
        expect(
          repo
            .getVideosBySong(t.songId)
            .some((v) => v.platform === "youtube" && v.videoId === t.videoId)
        ).toBe(true)
      }
    }
  })
})
