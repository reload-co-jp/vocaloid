import { AddToPlaylistButton } from "@/components/add-to-playlist-button"
import { JsonLd } from "@/components/json-ld"
import { InArticleAd } from "@/components/in-article-ad"
import { SongFacts } from "@/components/song-facts"
import { SongCovers } from "@/components/covers"
import { SongDerivativesPanel } from "@/components/derivatives"
import {
  absoluteUrl,
  pageMetadata,
  videoJsonLd,
  voicebankLabel,
} from "@/lib/seo"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Fragment } from "react"
import {
  Breadcrumbs,
  concertPath,
  eraPath,
  ExplicitBadge,
  gamePath,
  GenreName,
  Jacket,
  ProducerNames,
  producerPath,
  Section,
  SongGrid,
  songPath,
  specialPath,
  Timeline,
  VideoEmbed,
  VoicebankName,
} from "@/components/archive"
import { getCovers } from "@/lib/covers"
import { repo, yearOf } from "@/lib/data"
import { formatDate, platformLabel, watchUrl } from "@/lib/format"
import { getSongNote } from "@/lib/song-facts"
import { getSpecialsBySong } from "@/lib/specials"
import { getDerivatives } from "@/lib/derivatives"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getSongs().map((s) => ({ id: s.id }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const song = repo.getSong((await params).id)
  if (!song) return {}
  const producers = repo
    .getProducersByIds(song.producerIds)
    .map((p) => p.name)
    .join("・")
  return pageMetadata({
    title: `${song.title} / ${producers} feat. ${voicebankLabel(song.voicebanks)}`,
    description: `${producers}「${song.title}」（${formatDate(song.date)}投稿）の動画と楽曲情報。${song.description}`,
    path: songPath(song.id),
    image: `${songPath(song.id)}og.png`,
    type: "music.song",
  })
}

const Page = async ({ params }: Props) => {
  const song = repo.getSong((await params).id)
  if (!song) notFound()
  const year = yearOf(song.date)
  const videos = repo.getVideosBySong(song.id)
  const quoteSource = song.quote
    ? videos.find((v) => v.id === song.quote?.videoId)
    : undefined
  const events = repo.getEventsBySong(song.id)
  const games = repo.getGamesBySong(song.id)
  const concerts = repo.getConcertsBySong(song.id)
  const albums = repo.getAlbumsBySong(song.id)
  const tieups = repo.getTieupsBySong(song.id)
  const covers = getCovers(song.id)
  const note = getSongNote(song.id)
  const track = repo.getPlaylistTrack(song)

  const producers = repo.getProducersByIds(song.producerIds)
  const era = repo.getEra(year)
  const specials = await getSpecialsBySong(song.id)
  const producerSongs = repo.getOtherSongsByProducers(song.id)
  const shownIds = new Set(producerSongs.map((s) => s.id))
  const related = repo
    .getRelatedSongs(song.id, 30)
    .filter((s) => !shownIds.has(s.id))
    .slice(0, 6)
  const { prev, next } = repo.getAdjacentSongs(song.id)
  const producerLabel = producers.map((p) => p.name).join("・")
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MusicRecording",
          name: song.title,
          url: absoluteUrl(songPath(song.id)),
          description: song.description,
          datePublished: song.date,
          genre: song.genres,
          inLanguage: "ja",
          byArtist: producers.map((p) => ({
            "@type": "Person",
            name: p.name,
            url: absoluteUrl(producerPath(p.id)),
          })),
          ...(videos.length > 0
            ? { video: videos.map((v) => videoJsonLd(v, song.title)) }
            : {}),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "SONG", href: "/song/" },
          { label: `${year}年`, href: eraPath(year) },
          { label: song.title },
        ]}
      />
      <header className="page-header">
        <p className="page-header__eyebrow">SONG</p>
        <h1 className="page-title">{song.title}</h1>
        <p className="song-playlist">
          {track ? (
            <>
              <AddToPlaylistButton track={track} variant="text" />
              <Link href="/playlist/">再生リストを見る →</Link>
            </>
          ) : (
            <span className="muted">
              原曲の公式動画がYouTubeにないため、再生リストには追加できません
            </span>
          )}
        </p>
      </header>

      <div className="song-layout">
        <div className="song-layout__videos">
          {videos.map((v) => (
            <VideoEmbed key={v.id} video={v} title={song.title} />
          ))}
        </div>
        <aside className="song-layout__info">
          <Jacket song={song} />
          <dl className="info">
            <dt>ボカロP</dt>
            <dd>
              <ProducerNames ids={song.producerIds} />
            </dd>
            <dt>投稿日</dt>
            <dd>
              <Link href={eraPath(year)}>
                <time dateTime={song.date}>{formatDate(song.date)}</time>
              </Link>
            </dd>
            {era && (
              <>
                <dt>年代</dt>
                <dd>
                  <Link href={eraPath(year)}>{era.title}</Link>
                </dd>
              </>
            )}
            <dt>音声ライブラリ</dt>
            <dd>
              {song.voicebanks.map((v, i) => (
                <Fragment key={v}>
                  {i > 0 && "・"}
                  <VoicebankName name={v} />
                </Fragment>
              ))}
            </dd>
            <dt>ジャンル</dt>
            <dd>
              <ul className="tags" aria-label="ジャンル">
                {song.genres.map((g) => (
                  <li key={g}>
                    <GenreName name={g} className="chip" />
                  </li>
                ))}
              </ul>
            </dd>
            {song.explicit && (
              <>
                <dt>注意</dt>
                <dd>
                  <ExplicitBadge /> 下ネタ・性的な表現を含みます
                </dd>
              </>
            )}
            {games.length > 0 && (
              <>
                <dt>収録ゲーム</dt>
                <dd>
                  <ul className="info__games">
                    {games.map((g) => (
                      <li key={g.id}>
                        <Link href={gamePath(g.id)}>{g.shortName}</Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            )}
            {concerts.length > 0 && (
              <>
                <dt>マジカルミライ</dt>
                <dd>
                  <ul className="info__games">
                    {concerts.map((c) => (
                      <li key={c.id}>
                        <Link href={concertPath(c.id)}>{c.shortName}</Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            )}
            {tieups.length > 0 && (
              <>
                <dt>タイアップ</dt>
                <dd>
                  <ul className="info__games">
                    {tieups.map((t) => (
                      <li key={t.id}>
                        <Link href={`${specialPath("tie-up-songs")}#${t.id}`}>
                          {t.client}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            )}
            {albums.length > 0 && (
              <>
                <dt>収録CD</dt>
                <dd>
                  <ul className="info__games">
                    {albums.map((a) => (
                      <li key={a.id}>
                        <Link href={`${specialPath(a.specialSlug)}#${a.id}`}>
                          {a.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            )}
            <dt>動画</dt>
            <dd>
              <ul className="info__videos">
                {videos.map((v) => (
                  <li key={v.id}>
                    <a
                      href={watchUrl(v.platform, v.videoId)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {platformLabel[v.platform]}（{v.label}）
                    </a>
                  </li>
                ))}
              </ul>
            </dd>
          </dl>
          <p>{song.description}</p>
          <p className="song-layout__jump">
            <a href="#about">楽曲解説を読む ↓</a>
          </p>
        </aside>
      </div>

      <Section en="ABOUT" title="楽曲解説" id="about">
        <div className="song-about">
          <div className="song-about__body">
            <h3 className="song-about__title">この曲について</h3>
            <p>
              「{song.title}」は、{producerLabel}が
              <time dateTime={song.date}>{formatDate(song.date)}</time>
              に投稿した{song.voicebanks.join("・")}の楽曲。ジャンルは
              {song.genres.join("・")}。
            </p>
            <p>{song.description}</p>
            {note && (
              <p>
                {note.text}{" "}
                <a
                  className="producer-source"
                  href={watchUrl("niconico", note.sourceVideoId)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  参考: 投稿者による動画説明文
                </a>
              </p>
            )}
            {song.descriptionSource && (
              <p>
                <a
                  className="producer-source"
                  href={song.descriptionSource}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  出典
                </a>
              </p>
            )}
            {song.quote && quoteSource && (
              <figure className="song-quote">
                <blockquote
                  cite={watchUrl(quoteSource.platform, quoteSource.videoId)}
                >
                  <p>{song.quote.text}</p>
                </blockquote>
                <figcaption>
                  ― 投稿者による動画説明文より（
                  <a
                    href={watchUrl(quoteSource.platform, quoteSource.videoId)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {platformLabel[quoteSource.platform]} {quoteSource.videoId}
                  </a>
                  ）
                </figcaption>
              </figure>
            )}
            <SongFacts song={song} />
            {era && (
              <>
                <h3 className="song-about__title">
                  投稿当時のボカロシーン（{year}年）
                </h3>
                <p>
                  <strong>{era.title}</strong>
                  {" ― "}
                  {era.summary}
                </p>
                <p className="song-about__more">
                  <Link href={eraPath(year)}>{year}年のボカロ史を見る →</Link>
                </p>
              </>
            )}
          </div>
          <div className="song-about__side">
            <h3 className="song-about__title">ボカロPについて</h3>
            <ul className="song-about__producers">
              {producers.map((p) => (
                <li key={p.id} className="card">
                  <Link href={producerPath(p.id)} className="card__link">
                    <span className="card__meta">
                      <span className="release__label">PRODUCER</span>
                      {p.activeFrom}年〜
                    </span>
                    <span className="card__title">{p.name}</span>
                    <span className="card__sub">{p.profile}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {covers.length > 0 && (
        <Section en="COVERS" title="有名なカバー（歌ってみた）" id="covers">
          <SongCovers covers={covers} explicit={song.explicit} />
        </Section>
      )}

      <InArticleAd />

      {getDerivatives(song.id) && (
        <Section
          en="DERIVATIVES"
          title="歌ってみた・演奏してみた・踊ってみた・アンサーソング"
          id="derivatives"
        >
          <SongDerivativesPanel song={song} />
        </Section>
      )}

      {events.length > 0 && (
        <Section en="EVENTS" title="関連する出来事" id="events">
          <Timeline events={events} />
        </Section>
      )}

      {specials.length > 0 && (
        <Section en="SPECIAL" title="この曲を取り上げた特集" id="specials">
          <ul className="grid grid--cards">
            {specials.map((sp) => (
              <li key={sp.slug}>
                <Link className="card special-card" href={specialPath(sp.slug)}>
                  <span className="card__meta">{formatDate(sp.date)}</span>
                  <span className="card__title">{sp.title}</span>
                  <span className="card__sub">{sp.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {producerSongs.length > 0 && (
        <Section
          en="MORE SONGS"
          title={`${producerLabel}の他の楽曲`}
          id="producer-songs"
          more={
            producers.length === 1
              ? {
                  href: producerPath(producers[0].id),
                  label: "ボカロPページへ",
                }
              : undefined
          }
        >
          <SongGrid songs={producerSongs} />
        </Section>
      )}

      {related.length > 0 && (
        <Section en="RELATED SONGS" title="関連楽曲" id="related">
          <SongGrid songs={related} />
        </Section>
      )}

      <nav aria-label="前後の楽曲" className="song-pager">
        {prev ? (
          <Link href={songPath(prev.id)} className="song-pager__link">
            <span className="song-pager__dir">← 前の楽曲</span>
            <span className="song-pager__title">{prev.title}</span>
            <time className="song-pager__date" dateTime={prev.date}>
              {formatDate(prev.date)}
            </time>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={songPath(next.id)}
            className="song-pager__link song-pager__link--next"
          >
            <span className="song-pager__dir">次の楽曲 →</span>
            <span className="song-pager__title">{next.title}</span>
            <time className="song-pager__date" dateTime={next.date}>
              {formatDate(next.date)}
            </time>
          </Link>
        )}
      </nav>
    </>
  )
}

export default Page
