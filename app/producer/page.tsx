import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs, ProducerGrid, Section } from "@/components/archive"
import { repo } from "@/lib/data"

export const metadata: Metadata = pageMetadata({
  title: "ボカロP図鑑",
  description:
    "ryo（supercell）、ハチ、wowaka、DECO*27、じん など、2007〜2026年に活躍したボカロPのプロフィールと代表曲を紹介するボカロP図鑑。",
  path: "/producer/",
})

const Page = () => {
  const producers = repo.getProducers()
  const years = [...new Set(producers.map((p) => p.activeFrom))].sort(
    (a, b) => a - b
  )
  return (
    <>
      <Breadcrumbs items={[{ label: "PRODUCER" }]} />
      <h1 className="page-title">ボカロP図鑑</h1>
      <p className="lead">
        掲載ボカロP {producers.length} 名を活動開始時期順に紹介しています。
      </p>
      <nav aria-label="活動開始年" className="era-nav">
        <ul>
          {years.map((y) => (
            <li key={y}>
              <Link href={`#y${y}`}>{y}</Link>
            </li>
          ))}
        </ul>
      </nav>
      {years.map((y) => {
        const list = producers.filter((p) => p.activeFrom === y)
        return (
          <Section
            key={y}
            en={String(y)}
            title={`${y}年に活動開始（${list.length}名）`}
            id={`y${y}`}
          >
            <ProducerGrid producers={list} />
          </Section>
        )
      })}
    </>
  )
}

export default Page
