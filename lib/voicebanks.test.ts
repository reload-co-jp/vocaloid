import { describe, expect, it } from "vitest"
import sitemap from "@/app/sitemap"
import { dataset, repo, validateDataset } from "./data"
import { getDerivatives, isReferenceOnly, popularSongs } from "./derivatives"

describe("voicebanks and duets", () => {
  it("lists only songs sung by exactly the two voicebanks", () => {
    repo.getDuets().forEach((duet) => {
      const names = repo.getDuetVoicebanks(duet).map((v) => v.name)
      repo.getSongsByDuet(duet).forEach((s) => {
        expect([...s.voicebanks].sort()).toEqual([...names].sort())
      })
    })
    const ids = repo.getSongsByDuet(repo.getDuet("miku-luka")!).map((s) => s.id)
    expect(ids).toContain("magnet")
  })

  it("ranks popular songs without explicit or reference-only songs", () => {
    const items = popularSongs(repo.getSongsByVoicebank("GUMI"), "utattemita")
    expect(items).toHaveLength(10)
    const counts = items.map((x) => x.count)
    expect(counts).toEqual([...counts].sort((a, b) => b - a))
    items.forEach(({ song }) => {
      expect(song.explicit).toBeFalsy()
      expect(isReferenceOnly(getDerivatives(song.id)!)).toBe(false)
    })
  })

  it("rejects thin pages and unknown voicebanks", () => {
    const errors = validateDataset({
      ...dataset,
      voicebanks: [
        ...dataset.voicebanks,
        { ...dataset.voicebanks[0], id: "thin", name: "存在しない歌声" },
      ],
      duets: [
        {
          id: "broken",
          voicebankIds: ["hatsune-miku", "missing"],
          description: "x",
        },
      ],
    })
    expect(errors).toContain("voicebank thin: 掲載曲が5曲未満（0曲）")
    expect(errors).toContain("duet broken: voicebankIds が不正")
  })

  it("includes every landing page in the sitemap", () => {
    const urls = sitemap().map((x) => new URL(x.url).pathname)
    expect(new Set(urls).size).toBe(urls.length)
    expect(urls).toContain("/voicebank/")
    expect(urls).toContain("/ranking/")
    expect(urls).toContain("/ranking/utattemita/")
    expect(urls).not.toContain("/ranking/answer/")
    expect(urls).toContain("/voicebank/hatsune-miku/page/2/")
    repo
      .getVoicebanks()
      .forEach((v) => expect(urls).toContain(`/voicebank/${v.id}/`))
    repo.getDuets().forEach((d) => expect(urls).toContain(`/duet/${d.id}/`))
  })
})
