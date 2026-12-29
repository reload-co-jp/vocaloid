import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs, specialPath } from "@/components/archive"
import { formatDate } from "@/lib/format"
import { getSpecials } from "@/lib/specials"

export const metadata: Metadata = pageMetadata({
  title: "ボカロの特集記事一覧",
  description:
    "初音ミクの登場とボカロの歴史、プロセカの収録曲、マジカルミライのセットリスト、アニメやCMのタイアップ曲など、ボカロ文化をテーマ別に解説する特集記事の一覧。",
  path: "/special/",
})

const Page = async () => {
  const specials = await getSpecials()
  return (
    <>
      <Breadcrumbs items={[{ label: "SPECIAL" }]} />
      <h1 className="page-title">特集</h1>
      <ul className="grid grid--cards">
        {specials.map((s) => (
          <li key={s.slug}>
            <Link className="card special-card" href={specialPath(s.slug)}>
              <span className="card__meta">{formatDate(s.date)}</span>
              <span className="card__title">{s.title}</span>
              <span className="card__sub">{s.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Page
