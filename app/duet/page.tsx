import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs, duetPath } from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { repo } from "@/lib/data"
import { popularSongs } from "@/lib/derivatives"
import { itemListJsonLd, pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "ボカロのデュエット曲一覧",
  description:
    "鏡音リン×鏡音レン、初音ミク×巡音ルカ、初音ミク×重音テトなど、2人の歌声によるボカロのデュエット曲を組み合わせ別に探せる一覧。",
  path: "/duet/",
})

const Page = () => {
  const items = repo.getDuets().map((duet) => ({
    duet,
    songs: repo.getSongsByDuet(duet),
    name: repo
      .getDuetVoicebanks(duet)
      .map((v) => v.name)
      .join("×"),
  }))
  return (
    <>
      <JsonLd
        data={itemListJsonLd(
          items.map((x) => ({
            name: `${x.name}のデュエット曲`,
            path: duetPath(x.duet.id),
          }))
        )}
      />
      <Breadcrumbs items={[{ label: "DUET" }]} />
      <h1 className="page-title">ボカロのデュエット曲一覧</h1>
      <p className="lead">
        2人の歌声が歌うボカロ曲を、組み合わせごとに掲載しています。1人ずつの曲は
        <Link href="/voicebank/">歌声別一覧</Link>
        から探せます。
      </p>
      <ul className="grid grid--cards">
        {items.map(({ duet, songs, name }) => (
          <li key={duet.id}>
            <article className="card">
              <Link href={duetPath(duet.id)} className="card__link">
                <span className="card__meta">
                  <span className="release__label">DUET</span>
                  <span className="card__count">{songs.length}曲</span>
                </span>
                <span className="card__title">{name}</span>
                <span className="card__sub">
                  {popularSongs(songs, "utattemita", 4)
                    .map((x) => `「${x.song.title}」`)
                    .join("")}
                  など
                </span>
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Page
