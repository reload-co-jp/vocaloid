import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { PlaylistTrack } from "@/lib/playlist"
import { RandomPlaylist } from "./random-playlist"

const makeTracks = (n: number): PlaylistTrack[] =>
  Array.from({ length: n }, (_, i) => ({
    songId: `song-${i}`,
    title: `曲${i}`,
    producers: "P",
    videoId: `video-${i}`,
  }))

const optionLabels = () =>
  screen.getAllByRole("option").map((o) => o.textContent)

describe("RandomPlaylist", () => {
  it("plays the selected number of songs only after a click", () => {
    render(<RandomPlaylist label="ロック" tracks={makeTracks(12)} />)
    expect(optionLabels()).toEqual(["5曲", "10曲"])
    expect(screen.queryByTitle("ロックのランダムプレイリスト")).toBeNull()

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "10" } })
    fireEvent.click(screen.getByRole("button"))
    expect(
      screen.getByTitle("ロックのランダムプレイリスト")
    ).toBeInTheDocument()
    expect(within(screen.getByRole("list")).getAllByRole("link")).toHaveLength(
      10
    )
  })

  it("offers all songs when there are fewer than the smallest count", () => {
    render(<RandomPlaylist label="民族調" tracks={makeTracks(2)} />)
    expect(optionLabels()).toEqual(["2曲"])
  })
})
