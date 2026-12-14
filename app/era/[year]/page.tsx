import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  EraNav,
  eraPath,
  ProducerGrid,
  Section,
  SongGrid,
  Tags,
  Timeline,
} from "@/components/archive"
import { repo } from "@/lib/data"

type Props = { params: Promise<{ year: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getEras().map((e) => ({ year: String(e.year) }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const era = repo.getEra(Number((await params).year))
  if (!era) return {}
  return {
    title: `${era.year}年 ${era.title}`,
    description: `${era.summary} ${era.year}年の代表曲・ボカロP・出来事を紹介。`,
    alternates: { canonical: eraPath(era.year) },
  }
}

const Page = async ({ params }: Props) => {
  const year = Number((await params).year)
  const era = repo.getEra(year)
  if (!era) notFound()
  const eras = repo.getEras()
  const index = eras.findIndex((e) => e.year === year)
  const prev = eras[index - 1]
  const next = eras[index + 1]

  return (
    <>
      <Breadcrumbs
        items={[{ label: "ERA", href: "/history/" }, { label: `${year}年` }]}
      />
      <EraNav current={year} />
      <header className="page-header">
        <p className="page-header__eyebrow">ERA {year}</p>
        <h1 className="page-title">
          {year}年 <span>{era.title}</span>
        </h1>
        <p className="lead">{era.description}</p>
        <Tags items={era.trends} label="この年の流行・ジャンル" />
      </header>

      <Section en="SONGS" title="代表楽曲" id="songs">
        <SongGrid songs={repo.getSongsByYear(year)} />
      </Section>

      <Section en="EVENTS" title="主な出来事" id="events">
        <Timeline events={repo.getEventsByYear(year)} />
      </Section>

      <Section en="PRODUCERS" title="活躍したボカロP" id="producers">
        <ProducerGrid producers={repo.getProducersByYear(year)} />
      </Section>

      <nav aria-label="前後の年代" className="pager">
        {prev ? (
          <Link href={eraPath(prev.year)}>← {prev.year}年</Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={eraPath(next.year)}>{next.year}年 →</Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  )
}

export default Page
