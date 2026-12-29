import type { MetadataRoute } from "next"
import {
  duetPath,
  genrePath,
  genreProducerPath,
  rankingPath,
  voicebankPath,
} from "@/components/archive"
import { SONGS_PAGE_SIZE, pageCount, repo } from "@/lib/data"
import { rankingKinds } from "@/lib/derivatives"
import { site } from "@/lib/site"
import { getSpecialSlugs } from "@/lib/specials"

export const dynamic = "force-static"

const sitemap = (): MetadataRoute.Sitemap => {
  const paths = [
    "/",
    "/history/",
    "/song/",
    "/producer/",
    "/ranking/",
    "/genre/",
    "/voicebank/",
    "/duet/",
    "/special/",
    "/search/",
    "/privacy/",
    ...rankingKinds.map((k) => rankingPath(k.key)),
    ...repo.getEras().map((e) => `/era/${e.year}/`),
    ...repo.getProducerYears().map((y) => `/producer/year/${y}/`),
    ...repo.getGenres().flatMap((g) => [
      ...Array.from(
        {
          length: pageCount(
            repo.getSongsByGenre(g.name).length,
            SONGS_PAGE_SIZE
          ),
        },
        (_, i) => genrePath(g.id, i + 1)
      ),
      genreProducerPath(g.id),
    ]),
    ...repo.getVoicebanks().flatMap((v) =>
      Array.from(
        {
          length: pageCount(
            repo.getSongsByVoicebank(v.name).length,
            SONGS_PAGE_SIZE
          ),
        },
        (_, i) => voicebankPath(v.id, i + 1)
      )
    ),
    ...repo.getDuets().map((d) => duetPath(d.id)),
    ...repo.getSongs().map((s) => `/song/${s.id}/`),
    ...repo.getProducers().map((p) => `/producer/${p.id}/`),
    ...getSpecialSlugs().map((slug) => `/special/${slug}/`),
  ]
  return paths.map((p) => ({ url: `${site.url}${p}` }))
}

export default sitemap
