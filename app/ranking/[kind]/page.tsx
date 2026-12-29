import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  rankingPath,
  Section,
  songPath,
} from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { RankingNav, RankingNote, SongRanking } from "@/components/song-ranking"
import { repo } from "@/lib/data"
import {
  derivativeRanking,
  RANKING_SIZE,
  rankingKinds,
} from "@/lib/derivatives"
import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"

type Props = { params: Promise<{ kind: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  rankingKinds.map(({ key }) => ({ kind: key }))

const load = (id: string) => {
  const kind = rankingKinds.find((k) => k.key === id)
  if (!kind) notFound()
  const songs = repo.getSongsByIds(
    derivativeRanking(kind.key, RANKING_SIZE).map((d) => d.songId)
  )
  const examples = songs
    .filter((s) => !s.explicit)
    .slice(0, 4)
    .map((s) => `「${s.title}」`)
    .join("")
  return {
    kind,
    songs,
    title: `${kind.label}で人気のボカロ曲ランキングTOP${RANKING_SIZE}`,
    description: `${examples}など、${kind.label}の動画が多いボカロの人気曲・定番曲${songs.length}曲をランキングで紹介。曲の解説と、再生数の多い${kind.label}動画も掲載しています。`,
  }
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { kind, title, description } = load((await params).kind)
  return pageMetadata({
    title,
    description,
    path: rankingPath(kind.key),
    image: `${rankingPath(kind.key)}og.png`,
  })
}

const Page = async ({ params }: Props) => {
  const { kind, songs, title, description } = load((await params).kind)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: absoluteUrl(rankingPath(kind.key)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[{ label: "RANKING", href: "/ranking/" }, { label: kind.label }]}
      />
      <RankingNav current={kind.key} />
      <header className="page-header">
        <p className="page-header__eyebrow">RANKING</p>
        <h1 className="page-title">{kind.label}で人気のボカロ曲ランキング</h1>
        <p className="lead">
          {kind.label}の動画が多く投稿されているボカロ曲、上位{songs.length}
          曲です。
        </p>
      </header>
      <RankingNote />
      <Section en="SONGS" title={`TOP${RANKING_SIZE}`} id="songs">
        <SongRanking kind={kind.key} limit={RANKING_SIZE} detailed />
      </Section>
    </>
  )
}

export default Page
