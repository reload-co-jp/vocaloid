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
  it("plays 10 random songs only after a click", () => {
    render(page)
    expect(screen.queryByRole("combobox")).toBeNull()
    expect(screen.queryByTitle("ロックのランダムプレイリスト")).toBeNull()

    fireEvent.click(screen.getByRole("button"))
    expect(
      screen.getByTitle("ロックのランダムプレイリスト")
    ).toBeInTheDocument()
    expect(within(screen.getByRole("list")).getAllByRole("link")).toHaveLength(
      10
    )
  })

  it.each([1, 2, 9])("plays all songs when there are only %i", (n) => {
    render(<RandomPlaylist label="民族調" tracks={makeTracks(n)} />)
    play()
    expect(screen.getAllByRole("link")).toHaveLength(n)
  })

  it("plays every song in the given order with playAll", () => {
    render(<RandomPlaylist label="P" tracks={makeTracks(51)} playAll />)
    fireEvent.click(screen.getByRole("button", { name: "投稿順に再生" }))
    expect(screen.getAllByRole("link").map((a) => a.textContent)).toEqual(
      makeTracks(51).map((t) => t.title)
    )
  })

  it("shuffles every song with playAll", () => {
    render(<RandomPlaylist label="P" tracks={makeTracks(51)} playAll />)
    fireEvent.click(screen.getByRole("button", { name: "シャッフルして再生" }))
    const titles = screen.getAllByRole("link").map((a) => a.textContent)
    expect(new Set(titles).size).toBe(51)
  })

  it("always changes the order when reshuffled", () => {
    render(<RandomPlaylist label="民族調" tracks={makeTracks(2)} />)
    play()
    for (let i = 0; i < 10; i++) {
      const before = screen.getByRole("list").textContent
      play()
      expect(screen.getByRole("list").textContent).not.toBe(before)
    }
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
