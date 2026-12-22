import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import { Breadcrumbs, producerYearPath, YearCards } from "@/components/archive"
import { repo } from "@/lib/data"

export const metadata: Metadata = pageMetadata({
  title: "ボカロP図鑑",
  description:
    "ryo（supercell）、ハチ、wowaka、DECO*27、じん など、2007〜2026年に活躍したボカロPのプロフィールと代表曲を紹介するボカロP図鑑。",
  path: "/producer/",
})

/** 掲載曲数の多い順に選んだ、その年に活動を始めたボカロPの例 */
const exampleNames = (year: number): string =>
  repo
    .getProducersByActiveFrom(year)
    .map((p) => ({ p, count: repo.getSongsByProducer(p.id).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map(({ p }) => p.name)
    .join("、")

const Page = () => (
  <>
    <Breadcrumbs items={[{ label: "PRODUCER" }]} />
    <h1 className="page-title">ボカロP図鑑</h1>
    <p className="lead">
      掲載ボカロP {repo.getProducers().length}{" "}
      名を活動開始年ごとに紹介しています。年を選んでください。
    </p>
    <YearCards
      items={repo.getProducerYears().map((year) => ({
        year,
        href: producerYearPath(year),
        title: `${year}年に活動開始`,
        count: `${repo.getProducersByActiveFrom(year).length}名`,
        summary: exampleNames(year),
      }))}
    />
  </>
)

export default Page
