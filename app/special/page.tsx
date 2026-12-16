import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs, specialPath } from "@/components/archive"
import { formatDate } from "@/lib/format"
import { getSpecials } from "@/lib/specials"

export const metadata: Metadata = pageMetadata({
  title: "特集",
  description: "テーマ別にボカロ文化の歴史を解説する特集記事。",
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
