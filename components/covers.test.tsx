import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { Cover } from "@/lib/types"
import { SongCovers } from "./covers"
import { PipProvider } from "./pip-video-frame"

vi.mock("next/navigation", () => ({
  usePathname: () => "/song/melt/",
  useRouter: () => ({ push: vi.fn() }),
}))

class ObserverStub {
  observe() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", ObserverStub)
vi.stubGlobal("ResizeObserver", ObserverStub)

const covers: Cover[] = [
  {
    songId: "melt",
    platform: "youtube",
    videoId: "aaaaaaaaaaa",
    title: "カバーA",
    author: "歌い手A",
  },
  {
    songId: "melt",
    platform: "niconico",
    videoId: "sm1",
    title: "カバーB",
    views: 12345,
  },
]

describe("SongCovers", () => {
  it("loads the embedded player only after the thumbnail is clicked", () => {
    const { container } = render(
      <PipProvider>
        <SongCovers covers={covers} />
      </PipProvider>
    )
    expect(container.querySelector("iframe")).toBeNull()
    expect(screen.getByText(/12,345再生/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "カバーAを再生" }))
    expect(screen.getByTitle("カバーA")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/aaaaaaaaaaa?autoplay=1"
    )

    fireEvent.click(screen.getByRole("button", { name: "カバーBを再生" }))
    expect(screen.getByTitle("カバーB")).toHaveAttribute(
      "src",
      "https://embed.nicovideo.jp/watch/sm1"
    )
  })
})
