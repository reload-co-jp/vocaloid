import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  GenreNav,
  genrePath,
  genreProducerPath,
  ProducerGrid,
  producerPath,
  Section,
} from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { repo } from "@/lib/data"
import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getGenres().map(({ id }) => ({ id }))

const load = (id: string) => {
  const genre = repo.getGenre(id)
  if (!genre) notFound()
  const producers = repo.getProducersByGenre(genre.name)
  const examples = producers
    .slice(0, 4)
    .map((p) => p.name)
    .join("、")
  return {
    genre,
    producers,
    title: `${genre.name}のボカロP一覧`,
    description: `${examples}など、「${genre.name}」の楽曲を手がけるボカロP${producers.length}名の一覧。プロフィールと代表曲へ移動できます。`,
  }
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { id } = await params
  const { title, description } = load(id)
  return pageMetadata({ title, description, path: genreProducerPath(id) })
}

const Page = async ({ params }: Props) => {
  const { id } = await params
  const { genre, producers, title, description } = load(id)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: absoluteUrl(genreProducerPath(id)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            producers.map((p) => ({ name: p.name, path: producerPath(p.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "GENRE", href: "/genre/" },
          { label: genre.name, href: genrePath(id) },
          { label: "ボカロP" },
        ]}
      />
      <GenreNav path={genreProducerPath} current={id} />
      <header className="page-header">
        <p className="page-header__eyebrow">GENRE</p>
        <h1 className="page-title">{genre.name}のボカロP</h1>
        <p className="lead">
          {genre.name}の楽曲を手がけるボカロP {producers.length}{" "}
          名を、該当する掲載曲の多い順に紹介しています。
        </p>
        <Link className="section__more" href={genrePath(id)}>
          {genre.name}のボカロ曲を見る
        </Link>
      </header>
      <Section en="PRODUCERS" title="ボカロP一覧" id="producers">
        <ProducerGrid producers={producers} />
      </Section>
    </>
  )
}

export default Page
