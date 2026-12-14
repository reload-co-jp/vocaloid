import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  ProducerGrid,
  producerPath,
  Section,
  SongGrid,
  Timeline,
} from "@/components/archive"
import { repo } from "@/lib/data"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getProducers().map((p) => ({ id: p.id }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const p = repo.getProducer((await params).id)
  if (!p) return {}
  return {
    title: `${p.name}（ボカロP）`,
    description: p.profile,
    alternates: { canonical: producerPath(p.id) },
  }
}

const Page = async ({ params }: Props) => {
  const producer = repo.getProducer((await params).id)
  if (!producer) notFound()
  const events = repo.getEventsByProducer(producer.id)

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "PRODUCER", href: "/producer/" },
          { label: producer.name },
        ]}
      />
      <header className="page-header">
        <p className="page-header__eyebrow">PRODUCER</p>
        <h1 className="page-title">{producer.name}</h1>
        <p className="muted">活動開始：{producer.activeFrom}年ごろ</p>
        <p className="lead">{producer.profile}</p>
      </header>

      <Section en="SONGS" title="代表楽曲" id="songs">
        <SongGrid songs={repo.getSongsByProducer(producer.id)} />
      </Section>

      {events.length > 0 && (
        <Section en="EVENTS" title="関連する出来事" id="events">
          <Timeline events={events} />
        </Section>
      )}

      <Section en="RELATED" title="関連クリエイター" id="related">
        <ProducerGrid producers={repo.getRelatedProducers(producer.id)} />
      </Section>
    </>
  )
}

export default Page
