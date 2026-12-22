import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"
import { JsonLd } from "@/components/json-ld"
import type { Metadata } from "next"
import {
  Breadcrumbs,
  ProducerGrid,
  producerPath,
  producerYearPath,
  Section,
  YearNav,
  YearPager,
  YearTrend,
} from "@/components/archive"
import { repo } from "@/lib/data"

type Props = { params: Promise<{ year: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getProducerYears().map((year) => ({ year: String(year) }))

const describe = (year: number): string => {
  const producers = repo.getProducersByActiveFrom(year)
  const examples = producers
    .slice(0, 4)
    .map((p) => p.name)
    .join("、")
  return `${examples}など、${year}年に活動を始めたボカロP${producers.length}名の一覧。プロフィールと代表曲を紹介します。`
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const year = Number((await params).year)
  return pageMetadata({
    title: `${year}年に活動を始めたボカロP一覧`,
    description: describe(year),
    path: producerYearPath(year),
  })
}

const Page = async ({ params }: Props) => {
  const year = Number((await params).year)
  const years = repo.getProducerYears()
  const producers = repo.getProducersByActiveFrom(year)
  const ids = new Set(producers.map((p) => p.id))
  const songs = repo
    .getSongs()
    .filter((s) => s.producerIds.some((id) => ids.has(id)))
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${year}年に活動を始めたボカロP一覧`,
          description: describe(year),
          url: absoluteUrl(producerYearPath(year)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            producers.map((p) => ({ name: p.name, path: producerPath(p.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "PRODUCER", href: "/producer/" },
          { label: `${year}年` },
        ]}
      />
      <YearNav
        label="活動開始年"
        years={years}
        path={producerYearPath}
        current={year}
      />
      <header className="page-header">
        <p className="page-header__eyebrow">PRODUCER {year}</p>
        <h1 className="page-title">{year}年に活動を始めたボカロP</h1>
        <p className="lead">
          {year}年に活動を始めた {producers.length} 名を紹介しています。
        </p>
      </header>
      <YearTrend
        text={repo.getEra(year)?.producerTrend}
        songs={songs}
        note={`この${producers.length}名の掲載楽曲${songs.length}曲（${year}年以降の全期間）の集計（多い順）。`}
      />
      <Section en="PRODUCERS" title="ボカロP一覧" id="producers">
        <ProducerGrid producers={producers} />
      </Section>
      <YearPager years={years} path={producerYearPath} current={year} />
    </>
  )
}

export default Page
