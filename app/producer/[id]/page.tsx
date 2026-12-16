import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"
import { InArticleAd } from "@/components/in-article-ad"
import { JsonLd } from "@/components/json-ld"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  ProducerGrid,
  producerPath,
  Section,
  SongGrid,
  songPath,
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
  return pageMetadata({
    title: `${p.name}（ボカロP）のプロフィールと代表曲`,
    description: p.profile,
    path: producerPath(p.id),
    image: `${producerPath(p.id)}og.png`,
    type: "profile",
  })
}

const Page = async ({ params }: Props) => {
  const producer = repo.getProducer((await params).id)
  if (!producer) notFound()
  const events = repo.getEventsByProducer(producer.id)

  const songs = repo.getSongsByProducer(producer.id)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: absoluteUrl(producerPath(producer.id)),
          inLanguage: "ja",
          mainEntity: {
            "@type": "Person",
            name: producer.name,
            description: producer.profile,
            url: absoluteUrl(producerPath(producer.id)),
            jobTitle: "ボカロP",
          },
          hasPart: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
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

      <InArticleAd />

      <Section en="SONGS" title="代表楽曲" id="songs">
        <SongGrid songs={songs} />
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
