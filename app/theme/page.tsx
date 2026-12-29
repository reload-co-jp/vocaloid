import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs, themePath } from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { repo } from "@/lib/data"
import { itemListJsonLd, pageMetadata } from "@/lib/seo"
import { themes } from "@/lib/themes"

export const metadata: Metadata = pageMetadata({
  title: "目的・気分別 おすすめのボカロ曲",
  description:
    "カラオケの定番、泣ける曲、かっこいい曲、盛り上がる曲、初心者向けの入門編など、目的や気分に合わせて選んだおすすめのボカロ曲を紹介。1曲ごとに選んだ理由を添えています。",
  path: "/theme/",
})

const Page = () => (
  <>
    <JsonLd
      data={itemListJsonLd(
        themes.map((t) => ({ name: t.title, path: themePath(t.id) }))
      )}
    />
    <Breadcrumbs items={[{ label: "THEME" }]} />
    <h1 className="page-title">目的・気分別 おすすめのボカロ曲</h1>
    <p className="lead">
      聴きたい場面や気分から、ボカロ曲を探せます。1曲ごとに選んだ理由を添えています。
    </p>
    <ul className="grid grid--cards">
      {themes.map((t) => (
        <li key={t.id}>
          <article className="card">
            <Link href={themePath(t.id)} className="card__link">
              <span className="card__meta">
                <span className="release__label">THEME</span>
                <span className="card__count">{t.songs.length}曲</span>
              </span>
              <span className="card__title">{t.title}</span>
              <span className="card__sub">
                {repo
                  .getSongsByIds(t.songs.slice(0, 4).map((s) => s.songId))
                  .map((s) => `「${s.title}」`)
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

export default Page
