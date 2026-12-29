import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  ProducerNames,
  Section,
  songPath,
  SongThumbnail,
  themePath,
} from "@/components/archive"
import { InArticleAd } from "@/components/in-article-ad"
import { JsonLd } from "@/components/json-ld"
import { RandomPlaylist } from "@/components/random-playlist"
import { ThemeNav } from "@/components/themes"
import { repo } from "@/lib/data"
import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"
import { getTheme, themes } from "@/lib/themes"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () => themes.map(({ id }) => ({ id }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const theme = getTheme((await params).id)
  if (!theme) return {}
  return pageMetadata({
    title: theme.title,
    description: theme.description,
    path: themePath(theme.id),
    image: `${themePath(theme.id)}og.png`,
  })
}

const Page = async ({ params }: Props) => {
  const theme = getTheme((await params).id)
  if (!theme) notFound()
  const items = theme.songs.flatMap(({ songId, reason }) => {
    const song = repo.getSong(songId)
    return song ? [{ song, reason }] : []
  })
  const songs = items.map((x) => x.song)
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: theme.title,
          description: theme.description,
          url: absoluteUrl(themePath(theme.id)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[{ label: "THEME", href: "/theme/" }, { label: theme.name }]}
      />
      <ThemeNav current={theme.id} />
      <header className="page-header">
        <p className="page-header__eyebrow">THEME</p>
        <h1 className="page-title">{theme.title}</h1>
        <p className="lead">{theme.description}</p>
      </header>
      <Section en="PLAYLIST" title="まとめて聴く" id="playlist">
        <RandomPlaylist
          label={theme.name}
          tracks={repo.getPlaylistTracks(songs)}
          playAll
        />
      </Section>
      <Section en="SONGS" title={`選んだ${songs.length}曲`} id="songs">
        <ol className="theme-songs">
          {items.map(({ song, reason }) => (
            <li key={song.id}>
              <Link
                href={songPath(song.id)}
                className="theme-songs__thumb"
                aria-hidden="true"
                tabIndex={-1}
              >
                <SongThumbnail song={song} />
              </Link>
              <div>
                <h3 className="theme-songs__title">
                  <Link href={songPath(song.id)}>{song.title}</Link>
                </h3>
                <p className="popular-songs__meta">
                  <ProducerNames ids={song.producerIds} />
                  {" ・ "}
                  {song.voicebanks.join("・")} ・ {song.date.slice(0, 4)}年
                </p>
                <p className="theme-songs__reason">{reason}</p>
                <p>{song.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <InArticleAd />
      <Section en="ABOUT" title="選曲の基準" id="about">
        <p>{theme.criteria}</p>
        <p>
          件数で並べた順位は<Link href="/ranking/">人気曲ランキング</Link>
          で見られます。
        </p>
      </Section>
    </>
  )
}

export default Page
