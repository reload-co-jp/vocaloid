import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { Footer, Header, Main, Nav, Title } from "./layout"

describe("Title", () => {
  it("renders a link to the top page", () => {
    render(<Title>ボカロアーカイブ</Title>)
    expect(
      screen.getByRole("link", { name: "ボカロアーカイブ" })
    ).toHaveAttribute("href", "/")
  })
})

describe("Nav", () => {
  it("renders links to each section", () => {
    render(<Nav />)
    for (const label of [
      "HISTORY",
      "ERA",
      "SONG",
      "PRODUCER",
      "SPECIAL",
      "PLAYLIST",
      "SEARCH",
    ]) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument()
    }
  })
})

describe("Header", () => {
  it("renders children inside a header element", () => {
    render(
      <Header>
        <span>content</span>
      </Header>
    )
    expect(screen.getByText("content").closest("header")).not.toBeNull()
  })
})

describe("Main", () => {
  it("renders children inside a main element", () => {
    render(
      <Main>
        <span>body</span>
      </Main>
    )
    expect(screen.getByRole("main")).toHaveTextContent("body")
  })
})

describe("Footer", () => {
  it("renders children inside a footer element", () => {
    render(
      <Footer>
        <p>&copy; RELOAD</p>
      </Footer>
    )
    expect(screen.getByText("© RELOAD")).toBeInTheDocument()
  })
})
