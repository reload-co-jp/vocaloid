import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs, genrePath, genreProducerPath } from "@/components/archive"
import { repo } from "@/lib/data"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "ボカロ曲のジャンル別一覧",
  description:
    "ロック、ポップ、エレクトロ、バラード、物語音楽など、ジャンルごとにボカロ曲とボカロPを探せる一覧。",
  path: "/genre/",
})

const Page = () => (
  <>
    <Breadcrumbs items={[{ label: "GENRE" }]} />
    <h1 className="page-title">ボカロ曲のジャンル別一覧</h1>
    <p className="lead">
      ジャンルごとに楽曲とボカロPを掲載しています。ジャンルを選んでください。
    </p>
    <ul className="grid grid--cards">
      {repo.getGenres().map((g) => {
        const songs = repo.getSongsByGenre(g.name)
        const producers = repo.getProducersByGenre(g.name)
        return (
          <li key={g.id}>
            <article className="card genre-card">
              <h2 className="card__title">{g.name}</h2>
              <p className="genre-links">
                <Link className="section__more" href={genrePath(g.id)}>
                  楽曲 {songs.length}曲
                </Link>
                <Link className="section__more" href={genreProducerPath(g.id)}>
                  ボカロP {producers.length}名
                </Link>
              </p>
            </article>
          </li>
        )
      })}
    </ul>
  </>
)

export default Page
