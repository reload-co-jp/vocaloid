import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs, gamePath } from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { repo } from "@/lib/data"
import { gameTrackCount } from "@/lib/games"
import { itemListJsonLd, pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "ボカロのゲーム収録曲一覧",
  description:
    "プロジェクトセカイ（プロセカ）、初音ミク Project DIVA MEGA39’s の収録曲を一覧で掲載。追加時期やユニット別の書き下ろし曲から、動画・ボカロPの情報へ移動できます。",
  path: "/game/",
})

const Page = () => (
  <>
    <JsonLd
      data={itemListJsonLd(
        repo.getGames().map((g) => ({
          name: `${g.shortName}の収録曲一覧`,
          path: gamePath(g.id),
        }))
      )}
    />
    <Breadcrumbs items={[{ label: "GAME" }]} />
    <h1 className="page-title">ボカロのゲーム収録曲一覧</h1>
    <ul className="grid grid--cards">
      {repo.getGames().map((g) => (
        <li key={g.id}>
          <article className="card">
            <Link href={gamePath(g.id)} className="card__link">
              <span className="card__meta">
                <span className="release__label">GAME</span>
                {g.releasedAt.slice(0, 4)}年
                <span className="card__count">{gameTrackCount(g)}曲</span>
              </span>
              <span className="card__title">{g.shortName}</span>
              <span className="card__sub">{g.name}</span>
            </Link>
          </article>
        </li>
      ))}
    </ul>
  </>
)

export default Page
