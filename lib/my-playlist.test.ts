import { describe, expect, it } from "vitest"
import { MY_PLAYLIST_LIMIT, moveTrack, parseTracks } from "./my-playlist"

const track = (id: string) => ({
  songId: id,
  title: id,
  producers: "P",
  videoId: `v-${id}`,
})

describe("parseTracks", () => {
  it("reads saved tracks", () => {
    const tracks = [track("a"), track("b")]
    expect(parseTracks(JSON.stringify(tracks))).toEqual(tracks)
  })

  it.each([null, "", "{", "{}", "null"])("returns [] for %j", (json) => {
    expect(parseTracks(json)).toEqual([])
  })

  it("drops broken, unsafe and duplicate entries", () => {
    const data = [
      track("a"),
      null,
      { songId: "b" },
      { ...track("c"), videoId: "x?list=y" },
      track("a"),
    ]
    expect(parseTracks(JSON.stringify(data))).toEqual([track("a")])
  })

  it("limits the number of tracks", () => {
    const data = Array.from({ length: MY_PLAYLIST_LIMIT + 5 }, (_, i) =>
      track(`s${i}`)
    )
    expect(parseTracks(JSON.stringify(data))).toHaveLength(MY_PLAYLIST_LIMIT)
  })
})

describe("moveTrack", () => {
  const tracks = [track("a"), track("b"), track("c")]
  const ids = (index: number, offset: number) =>
    moveTrack(tracks, index, offset).map((t) => t.songId)

  it("moves a track up and down", () => {
    expect(ids(2, -1)).toEqual(["a", "c", "b"])
    expect(ids(0, 1)).toEqual(["b", "a", "c"])
  })

  it("ignores moves out of range", () => {
    expect(ids(0, -1)).toEqual(["a", "b", "c"])
    expect(ids(2, 1)).toEqual(["a", "b", "c"])
  })
})
