import type { Metadata } from "next"
import Link from "next/link"
import {
  Breadcrumbs,
  eraPath,
  rankingPath,
  Section,
  specialPath,
  YearCards,
} from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { RankingNav, RankingNote, SongRanking } from "@/components/song-ranking"
import { repo } from "@/lib/data"
import { popularSongs, RANKING_SIZE, rankingKinds } from "@/lib/derivatives"
import { itemListJsonLd, pageMetadata } from "@/lib/seo"

const TOP_LIMIT = 10

const examples = popularSongs(repo.getSongs(), "utattemita", 4)
  .map((x) => `「${x.song.title}」`)
  .join("")

export const metadata: Metadata = pageMetadata({
  title: "ボカロ人気曲ランキング",
  description: `${examples}など、歌ってみた・踊ってみた・演奏してみた・MMDの件数で選ぶボカロの人気曲・定番曲ランキング。2007〜2026年の年代別の人気曲も紹介します。`,
  path: "/ranking/",
})

const Page = () => (
  <>
    <JsonLd
      data={itemListJsonLd(
        rankingKinds.map(({ key, label }) => ({
          name: `${label}で人気のボカロ曲ランキング`,
          path: rankingPath(key),
        }))
      )}
    />
    <Breadcrumbs items={[{ label: "RANKING" }]} />
    <h1 className="page-title">ボカロ人気曲ランキング</h1>
    <p className="lead">
      歌ってみた・踊ってみたなどの動画が多く投稿されている、ボカロの定番曲のランキングです。
    </p>
    <RankingNav />
    <RankingNote />
    {rankingKinds.map(({ key, label }) => (
      <Section
        key={key}
        en="RANKING"
        title={`${label}で人気のボカロ曲`}
        id={key}
        more={{ href: rankingPath(key), label: `${RANKING_SIZE}位まで見る` }}
      >
        <SongRanking kind={key} limit={TOP_LIMIT} />
      </Section>
    ))}
    <Section en="ERA" title="年ごとの人気曲" id="year">
      <YearCards
        items={[...repo.getSongYears()].reverse().map((year) => {
          const songs = repo.getSongsByYear(year)
          return {
            year,
            href: eraPath(year),
            title: `${year}年の人気曲`,
            count: `${songs.length}曲`,
            summary: `${popularSongs(songs, "utattemita", 3)
              .map((x) => `「${x.song.title}」`)
              .join("")}など`,
          }
        })}
      />
    </Section>
    <p>
      件数の年代による違いは、特集
      <Link href={specialPath("derivative-videos")}>
        「数字で見る『〜してみた』」
      </Link>
      で解説しています。
    </p>
  </>
)

export default Page
