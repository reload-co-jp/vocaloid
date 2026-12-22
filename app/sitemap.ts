import type { MetadataRoute } from "next"
import { genrePath, genreProducerPath } from "@/components/archive"
import { GENRE_PAGE_SIZE, pageCount, repo } from "@/lib/data"
import { site } from "@/lib/site"
import { getSpecialSlugs } from "@/lib/specials"

export const dynamic = "force-static"

const sitemap = (): MetadataRoute.Sitemap => {
  const paths = [
    "/",
    "/history/",
    "/song/",
    "/producer/",
    "/genre/",
    "/special/",
    "/privacy/",
    ...repo.getEras().map((e) => `/era/${e.year}/`),
    ...repo.getSongYears().map((y) => `/song/year/${y}/`),
    ...repo.getProducerYears().map((y) => `/producer/year/${y}/`),
    ...repo.getGenres().flatMap((g) => [
      ...Array.from(
        {
          length: pageCount(
            repo.getSongsByGenre(g.name).length,
            GENRE_PAGE_SIZE
          ),
        },
        (_, i) => genrePath(g.id, i + 1)
      ),
      genreProducerPath(g.id),
    ]),
    ...repo.getSongs().map((s) => `/song/${s.id}/`),
    ...repo.getProducers().map((p) => `/producer/${p.id}/`),
    ...getSpecialSlugs().map((slug) => `/special/${slug}/`),
  ]
  return paths.map((p) => ({ url: `${site.url}${p}` }))
}

export default sitemap
