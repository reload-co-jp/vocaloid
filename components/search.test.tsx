import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { SearchIndex } from "@/lib/search"
import { Search } from "./search"

let params = ""
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(params),
}))
vi.mock("next/form", () => ({
  default: (props: React.ComponentProps<"form">) => <form {...props} />,
}))

const index: SearchIndex = {
  songs: Array.from({ length: 40 }, (_, i) => ({
    id: `song-${i}`,
    title: `曲${i}`,
    date: "2010-01-01",
    producerIds: ["p"],
  })),
  producers: [{ id: "p", name: "テストP", activeFrom: 2010, songCount: 40 }],
}

const mockFetch = (res: Partial<Response>) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => res)
  )

beforeEach(() => {
  params = ""
  mockFetch({ ok: true, json: async () => index })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  window.history.replaceState(null, "", "/")
})

const type = (value: string) =>
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } })

describe("Search", () => {
  it("searches for the query in the URL", async () => {
    params = "q=てすと"
    render(<Search />)
    expect(
      await screen.findByRole("link", { name: /2010年〜/ })
    ).toHaveAttribute("href", expect.stringMatching(/^\/producer\/p\/?$/))
    expect(screen.getByRole("searchbox")).toHaveValue("てすと")
  })

  it("limits the results until the rest is requested", async () => {
    params = "q=曲"
    render(<Search />)
    fireEvent.click(
      await screen.findByRole("button", { name: "残り10曲を表示" })
    )
    expect(screen.getAllByRole("link")).toHaveLength(40)
  })

  it("updates results while typing and then writes the URL", async () => {
    vi.useFakeTimers()
    render(<Search />)
    await act(async () => {})
    type("曲39")
    expect(screen.getAllByRole("link")).toHaveLength(1)
    expect(window.location.search).toBe("")
    act(() => vi.advanceTimersByTime(500))
    expect(new URLSearchParams(window.location.search).get("q")).toBe("曲39")
  })

  it("keeps newer input when its own URL update arrives late", async () => {
    vi.useFakeTimers()
    const { rerender } = render(<Search />)
    type("曲")
    act(() => vi.advanceTimersByTime(500))
    type("曲3")
    params = "q=曲"
    rerender(<Search />)
    expect(screen.getByRole("searchbox")).toHaveValue("曲3")
    // 自分が書いていない URL の変更（ヘッダーの SEARCH など）には従う
    params = ""
    rerender(<Search />)
    expect(screen.getByRole("searchbox")).toHaveValue("")
    await act(async () => {})
  })

  it("tells when the index cannot be loaded", async () => {
    mockFetch({ ok: false, status: 500 })
    params = "q=曲"
    render(<Search />)
    expect(
      await screen.findByText(/検索データを読み込めませんでした/)
    ).toBeInTheDocument()
  })
})
