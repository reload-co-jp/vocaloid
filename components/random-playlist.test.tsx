import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { PlaylistTrack } from "@/lib/playlist"
import { PipProvider } from "./pip-video-frame"
import { RandomPlaylist } from "./random-playlist"

vi.mock("next/navigation", () => ({
  usePathname: () => "/genre/rock/",
  useRouter: () => ({ push: vi.fn() }),
}))

let notifyInView: (inView: boolean) => void

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    }
  )
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        notifyInView = (isIntersecting) => callback([{ isIntersecting }])
      }
      observe() {}
      disconnect() {}
    }
  )
})

const makeTracks = (n: number): PlaylistTrack[] =>
  Array.from({ length: n }, (_, i) => ({
    songId: `song-${i}`,
    title: `曲${i}`,
    producers: "P",
    videoId: `video-${i}`,
  }))

const optionLabels = () =>
  screen.getAllByRole("option").map((o) => o.textContent)

const page = (
  <PipProvider>
    <RandomPlaylist label="ロック" tracks={makeTracks(12)} />
  </PipProvider>
)
const otherPage = <PipProvider>別のページ</PipProvider>

const player = () => screen.queryByTitle("ロックのランダムプレイリスト")
const closeButton = () =>
  screen.queryByRole("button", { name: "小窓表示を閉じる" })
const play = () =>
  fireEvent.click(screen.getByRole("button", { name: /再生$/ }))

describe("RandomPlaylist", () => {
  it("plays the selected number of songs only after a click", () => {
    render(page)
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

  it("floats without touching the player when scrolled out of view", () => {
    render(page)
    play()
    expect(closeButton()).toBeNull()
    act(() => notifyInView(false))
    expect(closeButton()).toBeInTheDocument()
    act(() => notifyInView(true))
    expect(closeButton()).toBeNull()
  })

  it("keeps the same iframe across pages and restores the track list", () => {
    const { rerender } = render(page)
    play()
    const iframe = player()
    const songs = screen.getByRole("list").textContent

    rerender(otherPage)
    expect(player()).toBe(iframe)
    expect(closeButton()).toBeInTheDocument()

    rerender(page)
    expect(player()).toBe(iframe)
    expect(screen.getByRole("list").textContent).toBe(songs)
  })

  it("does not restore the playlist after the floating player is closed", () => {
    const { rerender } = render(page)
    play()
    rerender(otherPage)
    fireEvent.click(closeButton()!)
    expect(player()).toBeNull()

    rerender(page)
    expect(player()).toBeNull()
    expect(screen.queryByRole("list")).toBeNull()
  })

  it("stops playing on navigation if the floating player was dismissed", () => {
    const { rerender } = render(page)
    play()
    act(() => notifyInView(false))
    fireEvent.click(closeButton()!)
    expect(player()).toBeInTheDocument()

    rerender(otherPage)
    expect(player()).toBeNull()
  })

  it("replaces the player when songs are picked again", () => {
    render(page)
    play()
    const iframe = player()
    play()
    expect(screen.getAllByTitle("ロックのランダムプレイリスト")).toHaveLength(1)
    expect(player()).not.toBe(iframe)
  })
})
