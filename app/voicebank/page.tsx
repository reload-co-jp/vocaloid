import type { Metadata } from "next"
import Link from "next/link"
import { Breadcrumbs, specialPath, voicebankPath } from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { repo } from "@/lib/data"
import { popularSongs } from "@/lib/derivatives"
import { itemListJsonLd, pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "歌声別のボカロ曲一覧",
  description:
    "初音ミク、鏡音リン・レン、GUMI、重音テト、可不など、歌声ライブラリごとにボカロ曲を探せる一覧。それぞれの人気曲・デュエット曲も紹介。",
  path: "/voicebank/",
})

const Page = () => {
  const voicebanks = repo.getVoicebanks()
  return (
    <>
      <JsonLd
        data={itemListJsonLd(
          voicebanks.map((v) => ({ name: v.name, path: voicebankPath(v.id) }))
        )}
      />
      <Breadcrumbs items={[{ label: "VOICEBANK" }]} />
      <h1 className="page-title">歌声別のボカロ曲一覧</h1>
      <p className="lead">
        歌っているボーカロイド・歌声ライブラリごとに楽曲を掲載しています。2人で歌う曲は
        <Link href="/duet/">デュエット曲一覧</Link>
        、発売の流れは特集「
        <Link href={specialPath("voicebank-history")}>歌声ライブラリ年表</Link>
        」をご覧ください。
      </p>
      <ul className="grid grid--cards">
        {voicebanks.map((v) => {
          const songs = repo.getSongsByVoicebank(v.name)
          return (
            <li key={v.id}>
              <article className="card">
                <Link href={voicebankPath(v.id)} className="card__link">
                  <span className="card__meta">
                    <span className="release__label">VOICEBANK</span>
                    {v.debutAt.slice(0, 4)}〜
                    <span className="card__count">{songs.length}曲</span>
                  </span>
                  <span className="card__title">{v.name}</span>
                  <span className="card__sub">
                    {popularSongs(songs, "utattemita", 4)
                      .map((x) => `「${x.song.title}」`)
                      .join("")}
                    など
                  </span>
                </Link>
              </article>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default Page
