import { act, fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { MY_PLAYLIST_KEY, MY_PLAYLIST_LIMIT } from "@/lib/my-playlist"
import type { PlaylistTrack } from "@/lib/playlist"
import { AddToPlaylistButton } from "./add-to-playlist-button"
import { MyPlaylist } from "./my-playlist"
import { PipProvider } from "./pip-video-frame"

vi.mock("next/navigation", () => ({
  usePathname: () => "/playlist/",
  useRouter: () => ({ push: vi.fn() }),
}))

const track = (id: string): PlaylistTrack => ({
  songId: id,
  title: `曲${id}`,
  producers: "P",
  videoId: `v${id}`,
})

const save = (ids: string[]) =>
  localStorage.setItem(MY_PLAYLIST_KEY, JSON.stringify(ids.map(track)))
const saved = () =>
  JSON.parse(localStorage.getItem(MY_PLAYLIST_KEY) ?? "[]").map(
    (t: PlaylistTrack) => t.songId
  )
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }))
const src = () => screen.getByTitle("マイ再生リスト").getAttribute("src")
const renderList = () =>
  render(
    <PipProvider>
      <MyPlaylist />
    </PipProvider>
  )

beforeEach(() => {
  localStorage.clear()
  class Observer {
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", Observer)
  vi.stubGlobal("IntersectionObserver", Observer)
})

describe("AddToPlaylistButton", () => {
  it("adds and removes a song", () => {
    render(<AddToPlaylistButton track={track("1")} />)
    click("「曲1」を再生リストに追加")
    expect(saved()).toEqual(["1"])
    click("「曲1」を再生リストから外す")
    expect(saved()).toEqual([])
  })

  it("is disabled when the playlist is full", () => {
    save(Array.from({ length: MY_PLAYLIST_LIMIT }, (_, i) => `x${i}`))
    render(<AddToPlaylistButton track={track("1")} />)
    expect(screen.getByRole("button")).toBeDisabled()
  })
})

describe("MyPlaylist", () => {
  it("guides how to add songs when empty", () => {
    renderList()
    expect(screen.getByText(/まだ曲がありません/)).toBeInTheDocument()
  })

  it("plays from the top or from the chosen song", () => {
    save(["1", "2", "3"])
    renderList()
    click("上から順に再生")
    expect(src()).toContain("/embed/v1?autoplay=1&playlist=v2,v3")
    click("「曲2」から再生")
    expect(src()).toContain("/embed/v2?autoplay=1&playlist=v3")
  })

  it("restarts when the same order is played again", () => {
    save(["1", "2"])
    renderList()
    click("上から順に再生")
    const before = screen.getByTitle("マイ再生リスト")
    click("上から順に再生")
    expect(screen.getByTitle("マイ再生リスト")).not.toBe(before)
  })

  it("reorders and removes songs without interrupting playback", () => {
    save(["1", "2", "3"])
    renderList()
    click("上から順に再生")
    const iframe = screen.getByTitle("マイ再生リスト")
    const before = src()
    click("「曲3」を上へ移動")
    click("「曲1」を再生リストから外す")
    expect(saved()).toEqual(["3", "2"])
    expect(screen.getByTitle("マイ再生リスト")).toBe(iframe)
    expect(src()).toBe(before)
  })

  it("clears only after confirmation", () => {
    save(["1"])
    renderList()
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false)
    click("すべて削除")
    expect(saved()).toEqual(["1"])
    confirm.mockReturnValue(true)
    click("すべて削除")
    expect(saved()).toEqual([])
  })

  it("follows changes made in another tab", () => {
    renderList()
    save(["9"])
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", { key: MY_PLAYLIST_KEY })
      )
    })
    expect(screen.getByRole("link", { name: "曲9" })).toBeInTheDocument()
  })
})
