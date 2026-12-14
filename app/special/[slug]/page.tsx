import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  ProducerGrid,
  Section,
  SongGrid,
  specialPath,
} from "@/components/archive"
import { repo } from "@/lib/data"
import { formatDate } from "@/lib/format"
import { getSpecialSlugs, loadSpecial } from "@/lib/specials"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  getSpecialSlugs().map((slug) => ({ slug }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { slug } = await params
  if (!getSpecialSlugs().includes(slug)) return {}
  const { meta } = await loadSpecial(slug)
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: specialPath(slug) },
    openGraph: { type: "article" },
  }
}

const Page = async ({ params }: Props) => {
  const { slug } = await params
  if (!getSpecialSlugs().includes(slug)) notFound()
  const { Content, meta } = await loadSpecial(slug)
  const songs = repo.getSongsByIds(meta.relatedSongIds ?? [])
  const producers = repo.getProducersByIds(meta.relatedProducerIds ?? [])

  return (
    <>
      <Breadcrumbs
        items={[{ label: "SPECIAL", href: "/special/" }, { label: meta.title }]}
      />
      <article className="article">
        <header className="page-header">
          <p className="page-header__eyebrow">
            SPECIAL ・ <time dateTime={meta.date}>{formatDate(meta.date)}</time>
          </p>
          <h1 className="page-title">{meta.title}</h1>
          <p className="lead">{meta.description}</p>
        </header>
        <div className="prose">
          <Content />
        </div>
      </article>
      {songs.length > 0 && (
        <Section en="SONGS" title="この特集で紹介した楽曲" id="songs">
          <SongGrid songs={songs} />
        </Section>
      )}
      {producers.length > 0 && (
        <Section
          en="PRODUCERS"
          title="この特集に登場したボカロP"
          id="producers"
        >
          <ProducerGrid producers={producers} />
        </Section>
      )}
    </>
  )
}

export default Page
