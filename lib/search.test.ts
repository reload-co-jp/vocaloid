import { describe, expect, it } from "vitest"
import { repo } from "./data"
import { buildSearchIndex, createSearcher, normalize } from "./search"

const search = createSearcher(
  buildSearchIndex(repo.getSongs(), repo.getProducers())
)
const songIds = (q: string) => search(q).songs.map((s) => s.id)
const producerIds = (q: string) => search(q).producers.map((p) => p.id)

describe("normalize", () => {
  it("ignores width, case, kana type, symbols and spaces", () => {
    expect(normalize("ＤＥＣＯ*27")).toBe("deco27")
    expect(normalize("ﾒﾙﾄ")).toBe(normalize("めると"))
    expect(normalize("ブラック★ロック シューター")).toBe(
      normalize("ブラックロックシューター")
    )
  })

  it("keeps symbols when there is nothing else", () => {
    expect(normalize("★")).toBe("★")
  })
})

describe("createSearcher", () => {
  it("finds songs by title, romaji id and producer name", () => {
    expect(songIds("メルト")[0]).toBe("melt")
    expect(songIds("めると")[0]).toBe("melt")
    expect(songIds("senbonzakura")).toContain("senbonzakura")
    expect(songIds("ryo")).toContain("melt")
  })

  it("finds producers despite symbols and case", () => {
    expect(producerIds("deco27")).toContain("deco27")
    expect(producerIds("WOWAKA")).toContain("wowaka")
  })

  it("requires every term to match", () => {
    expect(songIds("ryo　メルト")).toContain("melt")
    expect(songIds("wowaka メルト")).not.toContain("melt")
  })

  it("returns nothing for blank or unknown queries", () => {
    for (const q of ["", " 　", "存在しない曲名xyz"])
      expect(search(q)).toEqual({ songs: [], producers: [] })
  })

  it("finds every song and producer by its own name", () => {
    for (const s of repo.getSongs()) expect(songIds(s.title)).toContain(s.id)
    for (const p of repo.getProducers())
      expect(producerIds(p.name)).toContain(p.id)
  })
})
