import type { Metadata } from "next"
import Link from "next/link"
import {
  Breadcrumbs,
  concertPath,
  Section,
  specialPath,
} from "@/components/archive"
import { ConcertCard, MostPerformedSongs } from "@/components/concerts"
import { JsonLd } from "@/components/json-ld"
import { concertYear, repo } from "@/lib/data"
import { itemListJsonLd, pageMetadata } from "@/lib/seo"

const concerts = [...repo.getConcerts()].reverse()
const years = `${concertYear(concerts[concerts.length - 1])}〜${concertYear(concerts[0])}年`

export const metadata: Metadata = pageMetadata({
  title: "マジカルミライ 歴代セットリスト（セトリ）",
  description: `初音ミク「マジカルミライ」${years}、全${concerts.length}回のセットリストを開催年別に掲載。会場・テーマソング・楽曲コンテストのグランプリ曲や、披露回数の多い定番曲もわかります。`,
  path: "/concert/",
})

const Page = () => (
  <>
    <JsonLd
      data={itemListJsonLd(
        concerts.map((c) => ({
          name: `${c.name} セットリスト`,
          path: concertPath(c.id),
        }))
      )}
    />
    <Breadcrumbs items={[{ label: "CONCERT" }]} />
    <h1 className="page-title">マジカルミライ 歴代セットリスト</h1>
    <p className="lead">
      初音ミクたちのライブ「マジカルミライ」で歌われた曲を、開催年ごとに掲載しています。ライブの歩みは特集
      <Link href={specialPath("magical-mirai-songs")}>
        「マジカルミライ」で歌われた曲
      </Link>
      で紹介しています。
    </p>
    <ul className="grid grid--cards">
      {concerts.map((c) => (
        <li key={c.id}>
          <ConcertCard concert={c} />
        </li>
      ))}
    </ul>
    <Section en="POPULAR" title="5回以上歌われた定番曲" id="popular">
      <MostPerformedSongs minCount={5} />
    </Section>
  </>
)

export default Page
