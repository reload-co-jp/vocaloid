import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  GenreNav,
  genrePath,
  genreProducerPath,
  Pager,
  Section,
  SongGrid,
  songPath,
} from "@/components/archive"
import { JsonLd } from "@/components/json-ld"
import { PopularSongs } from "@/components/popular-songs"
import { RandomPlaylist } from "@/components/random-playlist"
import { SONGS_PAGE_SIZE, pageCount, repo } from "@/lib/data"
import { popularSongs } from "@/lib/derivatives"
import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"

const titleOf = (name: string, page: number): string =>
  page > 1
    ? `${name}のボカロ曲一覧（${page}ページ目）`
    : `${name}のボカロ曲一覧・人気曲`

const load = (id: string, page: number) => {
  const genre = repo.getGenre(id)
  if (!genre) notFound()
  const all = repo.getSongsByGenre(genre.name)
  const songs = all.slice((page - 1) * SONGS_PAGE_SIZE, page * SONGS_PAGE_SIZE)
  const popular = page === 1 ? popularSongs(all, "utattemita") : []
  const examples = (
    popular.length > 0
      ? popular.map((x) => x.song)
      : songs.filter((s) => !s.explicit)
  )
    .slice(0, 4)
    .map((s) => `「${s.title}」`)
    .join("")
  return {
    genre,
    songs,
    popular,
    // 候補の曲のデータを HTML に含めるため、表示する1ページ目だけに渡す
    tracks: page === 1 ? repo.getPlaylistTracks(all) : [],
    total: all.length,
    pages: pageCount(all.length, SONGS_PAGE_SIZE),
    title: titleOf(genre.name, page),
    description: `${examples ? `${examples}など、` : ""}ジャンルが「${genre.name}」のボーカロイド楽曲${all.length}曲の一覧。動画・ボカロP・関連楽曲へ移動できます。`,
  }
}

export const genreSongsMetadata = (id: string, page: number): Metadata => {
  const { title, description } = load(id, page)
  return pageMetadata({ title, description, path: genrePath(id, page) })
}

/** ジャンルごとの楽曲一覧（1ページ目と page/[n] で共用） */
export const GenreSongs = ({ id, page }: { id: string; page: number }) => {
  const { genre, songs, popular, tracks, total, pages, title, description } =
    load(id, page)
  const first = (page - 1) * SONGS_PAGE_SIZE + 1
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: absoluteUrl(genrePath(id, page)),
          inLanguage: "ja",
          mainEntity: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[{ label: "GENRE", href: "/genre/" }, { label: genre.name }]}
      />
      <GenreNav path={genrePath} current={id} />
      <header className="page-header">
        <p className="page-header__eyebrow">GENRE</p>
        <h1 className="page-title">{genre.name}のボカロ曲</h1>
        <p className="lead">
          {genre.name}の楽曲 {total} 曲を投稿日順に掲載しています
          {pages > 1 && `（${first}〜${first + songs.length - 1}曲目）`}。
        </p>
        <Link className="section__more" href={genreProducerPath(id)}>
          {genre.name}のボカロPを見る
        </Link>
      </header>
      {page === 1 && (
        <Section en="ABOUT" title={`${genre.name}とは`} id="about">
          <p className="genre-about__text">{genre.description}</p>
          {genre.descriptionSource && (
            <a
              className="producer-source"
              href={genre.descriptionSource}
              target="_blank"
              rel="noopener noreferrer"
            >
              出典
            </a>
          )}
          {genre.vocaloid && (
            <>
              <h3 className="genre-about__heading">ボカロとの関係</h3>
              <p className="genre-about__text">{genre.vocaloid}</p>
            </>
          )}
        </Section>
      )}
      <PopularSongs label={genre.name} items={popular} />
      {tracks.length > 0 && (
        <Section en="PLAYLIST" title="ランダムプレイリスト" id="playlist">
          <RandomPlaylist label={genre.name} tracks={tracks} />
        </Section>
      )}
      <Section en="SONGS" title="楽曲一覧" id="songs">
        <SongGrid songs={songs} />
      </Section>
      <Pager page={page} pages={pages} path={(n) => genrePath(id, n)} />
    </>
  )
}
