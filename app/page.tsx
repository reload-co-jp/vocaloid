import type { Metadata } from "next"
import { JsonLd } from "@/components/json-ld"
import {
  absoluteUrl,
  itemListJsonLd,
  organization,
  pageMetadata,
} from "@/lib/seo"
import { site } from "@/lib/site"
import Link from "next/link"
import {
  eraPath,
  PickupVideo,
  Section,
  SideBox,
  SideEvents,
  SongGrid,
  specialPath,
} from "@/components/archive"
import { HeroCarousel, type HeroSlide } from "@/components/hero-carousel"
import { ThemeNav } from "@/components/themes"
import { jacketBackground } from "@/lib/colors"
import { dataset, repo } from "@/lib/data"
import { popularSongs } from "@/lib/derivatives"
import { formatDot, videoThumbnail, videoThumbnailSize } from "@/lib/format"
import { getSpecials } from "@/lib/specials"

export const metadata: Metadata = pageMetadata({
  description: site.description,
  path: "/",
})

const Page = async () => {
  const eras = repo.getEras()
  const featured = repo.getFeaturedSongs()
  const popular = popularSongs(repo.getSongs(), "utattemita", 12).map(
    (x) => x.song
  )
  const specials = await getSpecials()
  const pickups = dataset.videos
    .filter((v) => v.platform === "youtube")
    .slice(0, 3)
  const events = repo.getEvents()

  const slides: HeroSlide[] = eras.map((era) => ({
    year: era.year,
    href: eraPath(era.year),
    title: era.title,
    summary: era.summary,
    tiles: repo.getEraHighlightSongs(era.year).map((song) => {
      const video = repo.getThumbnailVideo(song.id)
      return {
        id: song.id,
        title: song.title,
        background: jacketBackground(song.voicebanks),
        thumbnail: video && {
          src: videoThumbnail(video),
          ...videoThumbnailSize(video),
        },
      }
    }),
  }))

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: site.name,
            alternateName: "VOCALOID ARCHIVE",
            url: absoluteUrl("/"),
            description: site.description,
            inLanguage: "ja",
            publisher: organization,
          },
          {
            ...itemListJsonLd(
              featured.map((s) => ({ name: s.title, path: `/song/${s.id}/` }))
            ),
            name: "おすすめ楽曲",
          },
        ]}
      />
      <h1 className="visually-hidden">
        ボカロアーカイブ — 聴いて、たどる。ボカロ文化の歴史
      </h1>
      <HeroCarousel slides={slides} />

      <Section
        en="PICK UP VIDEO"
        title="ピックアップ動画"
        id="pickup"
        more={{ href: "/song/", label: "楽曲データベースへ" }}
      >
        <ul className="grid grid--pickup">
          {pickups.map((v) => (
            <li key={v.id}>
              <PickupVideo video={v} />
            </li>
          ))}
        </ul>
      </Section>

      <div className="columns">
        <div className="columns__main">
          <Section
            en="ARCHIVE"
            title="おすすめ楽曲"
            id="featured"
            more={{ href: "/song/", label: "楽曲一覧をチェック" }}
          >
            <SongGrid songs={featured} />
          </Section>

          <Section
            en="RANKING"
            title="歌ってみたで人気の曲"
            id="ranking"
            more={{ href: "/ranking/", label: "人気曲ランキング" }}
          >
            <SongGrid songs={popular} />
          </Section>

          <Section
            en="THEME"
            title="目的・気分から探す"
            id="theme"
            more={{ href: "/theme/", label: "目的別おすすめ曲" }}
          >
            <ThemeNav />
          </Section>

          {specials.length > 0 && (
            <Section
              en="SPECIAL"
              title="特集"
              id="specials"
              more={{ href: "/special/", label: "特集一覧" }}
            >
              <ul className="grid grid--cards">
                {specials.map((s) => (
                  <li key={s.slug}>
                    <Link
                      className="card card__link"
                      href={specialPath(s.slug)}
                    >
                      <span className="card__meta">
                        <span className="release__label">SPECIAL</span>
                        {formatDot(s.date)}
                      </span>
                      <span className="card__title">{s.title}</span>
                      <span className="card__sub">{s.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>

        <aside className="columns__side">
          <SideBox title="ERA">
            <ul className="sidebox__eras">
              {eras.map((era) => (
                <li key={era.year}>
                  <Link href={eraPath(era.year)}>
                    <span className="sidebox__year">{era.year}</span>
                    <span className="sidebox__text">{era.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </SideBox>
          <SideBox
            title="HISTORY"
            more={{ href: "/history/", label: "年表をすべて見る" }}
          >
            <SideEvents events={events.slice(0, 8)} />
          </SideBox>
        </aside>
      </div>
    </>
  )
}

export default Page
