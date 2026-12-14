import Link from "next/link"
import { eraPath, Section, SongGrid, specialPath } from "@/components/archive"
import { repo } from "@/lib/data"
import { site } from "@/lib/site"
import { getSpecials } from "@/lib/specials"

const Page = async () => {
  const eras = repo.getEras()
  const featured = repo.getFeaturedSongs()
  const specials = await getSpecials()
  const first = eras[0]?.year
  const last = eras[eras.length - 1]?.year

  return (
    <>
      <section className="hero">
        <p className="hero__eyebrow">
          VOCALOID ARCHIVE {first}–{last}
        </p>
        <h1 className="hero__title">{site.tagline}</h1>
        <p className="hero__lead">{site.description}</p>
        <p className="hero__actions">
          <Link className="button" href="/history/">
            歴史年表を見る
          </Link>
          <Link className="button button--ghost" href={eraPath(first)}>
            {first}年から聴く
          </Link>
        </p>
      </section>

      <Section title="年代から探す" id="eras">
        <ul className="grid grid--eras">
          {eras.map((era) => (
            <li key={era.year}>
              <Link className="card era-card" href={eraPath(era.year)}>
                <span className="era-card__year">{era.year}</span>
                <span className="era-card__title">{era.title}</span>
                <span className="era-card__summary">{era.summary}</span>
                <span className="era-card__count">
                  {repo.getSongsByYear(era.year).length}曲
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="おすすめ楽曲"
        id="featured"
        more={{ href: "/song/", label: "楽曲一覧" }}
      >
        <SongGrid songs={featured} />
      </Section>

      {specials.length > 0 && (
        <Section
          title="特集"
          id="specials"
          more={{ href: "/special/", label: "特集一覧" }}
        >
          <ul className="grid">
            {specials.map((s) => (
              <li key={s.slug}>
                <Link className="card special-card" href={specialPath(s.slug)}>
                  <span className="card__title">{s.title}</span>
                  <span className="card__sub">{s.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  )
}

export default Page
