import { absoluteUrl, itemListJsonLd, pageMetadata } from "@/lib/seo"
import { InArticleAd } from "@/components/in-article-ad"
import { JsonLd } from "@/components/json-ld"
import { ProducerDerivativesPanel } from "@/components/derivatives"
import { RandomPlaylist } from "@/components/random-playlist"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Breadcrumbs,
  eraPath,
  GenreName,
  ProducerGrid,
  producerPath,
  producerYearPath,
  Section,
  SongGrid,
  songPath,
  specialPath,
  Timeline,
  VoicebankName,
  VideoEmbed,
} from "@/components/archive"
import { repo, yearOf } from "@/lib/data"
import { popularSongs } from "@/lib/derivatives"
import { formatDate } from "@/lib/format"
import { getSpecialsByProducer } from "@/lib/specials"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getProducers().map((p) => ({ id: p.id }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const p = repo.getProducer((await params).id)
  if (!p) return {}
  const songs = repo.getSongsByProducer(p.id).filter((s) => !s.explicit)
  const popular = popularSongs(songs, "utattemita", 4).map((x) => x.song)
  const examples = [...new Set([...popular, ...songs])]
    .slice(0, 4)
    .map((s) => `「${s.title}」`)
    .join("")
  return pageMetadata({
    title: `${p.name}（ボカロP）の代表曲一覧とプロフィール`,
    description: `${p.profile}${
      examples
        ? `${examples}${songs.length > 4 ? "など" : "の"}掲載曲と動画を紹介。`
        : ""
    }`,
    path: producerPath(p.id),
    image: `${producerPath(p.id)}og.png`,
    type: "profile",
  })
}

/** 楽曲数がこれを超え、複数年にわたる場合は投稿年ごとに分けて表示する */
const GROUP_BY_YEAR_THRESHOLD = 6
/** 同期のボカロPの表示数 */
const CONTEMPORARIES_LIMIT = 8

const Page = async ({ params }: Props) => {
  const producer = repo.getProducer((await params).id)
  if (!producer) notFound()
  const events = repo.getEventsByProducer(producer.id)
  const songs = repo.getSongsByProducer(producer.id)
  const tracks = repo.getPlaylistTracks(songs)
  const stats = repo.getProducerStats(producer.id)
  const specials = await getSpecialsByProducer(
    producer.id,
    songs.map((s) => s.id)
  )

  const collaborators = repo.getCollaborators(producer.id)
  const collaboratorIds = new Set(collaborators.map((c) => c.producer.id))
  const related = repo
    .getRelatedProducers(producer.id)
    .filter((p) => !collaboratorIds.has(p.id))
  const shownIds = new Set([...collaboratorIds, ...related.map((p) => p.id)])
  const contemporaries = repo
    .getContemporaries(producer.id)
    .filter((p) => !shownIds.has(p.id))

  // 代表曲の動画: featured の曲を優先し、なければ最初の曲
  const pickupSong =
    songs.find((s) => s.featured && repo.getVideosBySong(s.id).length > 0) ??
    songs.find((s) => !s.explicit && repo.getVideosBySong(s.id).length > 0)
  const pickupVideo = pickupSong && repo.getVideosBySong(pickupSong.id)[0]

  const groupByYear =
    songs.length > GROUP_BY_YEAR_THRESHOLD && stats.years.length > 1

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: absoluteUrl(producerPath(producer.id)),
          inLanguage: "ja",
          mainEntity: {
            "@type": "Person",
            name: producer.name,
            description: producer.profile,
            url: absoluteUrl(producerPath(producer.id)),
            jobTitle: "ボカロP",
            ...(producer.genres ? { knowsAbout: producer.genres } : {}),
          },
          hasPart: itemListJsonLd(
            songs.map((s) => ({ name: s.title, path: songPath(s.id) }))
          ),
        }}
      />
      <Breadcrumbs
        items={[
          { label: "PRODUCER", href: "/producer/" },
          { label: producer.name },
        ]}
      />
      <header className="page-header">
        <p className="page-header__eyebrow">PRODUCER</p>
        <h1 className="page-title">{producer.name}</h1>
        <p className="lead">{producer.profile}</p>
      </header>

      <div className="producer-layout">
        <dl className="info producer-layout__info">
          <dt>活動開始</dt>
          <dd>
            <Link href={producerYearPath(producer.activeFrom)}>
              {producer.activeFrom}年ごろ
            </Link>
          </dd>
          <dt>掲載楽曲</dt>
          <dd>
            <a href="#songs">{stats.songCount}曲</a>
          </dd>
          {stats.years.length > 0 && (
            <>
              <dt>投稿年</dt>
              <dd>
                <ul className="producer-years">
                  {stats.years.map((y) => (
                    <li key={y}>
                      <Link href={eraPath(y)}>{y}</Link>
                    </li>
                  ))}
                </ul>
              </dd>
            </>
          )}
          {stats.firstSong && (
            <>
              <dt>{stats.songCount > 1 ? "最初の掲載曲" : "掲載曲"}</dt>
              <dd>
                <Link href={songPath(stats.firstSong.id)}>
                  「{stats.firstSong.title}」
                </Link>
                （
                <time dateTime={stats.firstSong.date}>
                  {formatDate(stats.firstSong.date)}
                </time>
                ）
              </dd>
            </>
          )}
          {stats.latestSong && stats.songCount > 1 && (
            <>
              <dt>最新の掲載曲</dt>
              <dd>
                <Link href={songPath(stats.latestSong.id)}>
                  「{stats.latestSong.title}」
                </Link>
                （
                <time dateTime={stats.latestSong.date}>
                  {formatDate(stats.latestSong.date)}
                </time>
                ）
              </dd>
            </>
          )}
          {stats.voicebanks.length > 0 && (
            <>
              <dt>音声ライブラリ</dt>
              <dd>
                <ul className="producer-counts">
                  {stats.voicebanks.map((v) => (
                    <li key={v.name}>
                      <VoicebankName name={v.name} />
                      {stats.songCount > 1 && <small>{v.count}曲</small>}
                    </li>
                  ))}
                </ul>
              </dd>
            </>
          )}
          {producer.genres && (
            <>
              <dt>作風・ジャンル</dt>
              <dd>
                <ul className="producer-counts">
                  {producer.genres.map((g) => (
                    <li key={g}>
                      <GenreName name={g} />
                    </li>
                  ))}
                </ul>
                {producer.genresSource && (
                  <a
                    className="producer-source"
                    href={producer.genresSource}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    出典
                  </a>
                )}
              </dd>
            </>
          )}
          {stats.genres.length > 0 && (
            <>
              <dt>{producer.genres ? "掲載曲のジャンル" : "ジャンル"}</dt>
              <dd>
                <ul className="producer-counts">
                  {stats.genres.slice(0, 8).map((g) => (
                    <li key={g.name}>
                      <GenreName name={g.name} />
                      {stats.songCount > 1 && <small>{g.count}曲</small>}
                    </li>
                  ))}
                </ul>
              </dd>
            </>
          )}
          {collaborators.length > 0 && (
            <>
              <dt>共作</dt>
              <dd>
                {collaborators.map(({ producer: p }, i) => (
                  <span key={p.id}>
                    {i > 0 && "・"}
                    <Link href={producerPath(p.id)}>{p.name}</Link>
                  </span>
                ))}
              </dd>
            </>
          )}
        </dl>
        {pickupSong && pickupVideo && (
          <div className="producer-layout__video">
            <VideoEmbed video={pickupVideo} title={pickupSong.title} />
            <p className="muted">
              代表曲{" "}
              <Link href={songPath(pickupSong.id)}>
                「{pickupSong.title}」の楽曲ページへ →
              </Link>
            </p>
          </div>
        )}
      </div>

      {producer.style && (
        <Section en="STYLE" title="作風・楽曲の傾向" id="style">
          <p className="producer-style">{producer.style}</p>
          {producer.styleSource && (
            <a
              className="producer-source"
              href={producer.styleSource}
              target="_blank"
              rel="noopener noreferrer"
            >
              出典
            </a>
          )}
        </Section>
      )}

      <InArticleAd />

      {tracks.length > 1 && (
        <Section en="PLAYLIST" title="全曲を続けて再生" id="playlist">
          <RandomPlaylist label={producer.name} tracks={tracks} playAll />
        </Section>
      )}

      <Section en="SONGS" title="代表楽曲" id="songs">
        {groupByYear ? (
          stats.years.map((y) => (
            <div key={y} className="producer-songs-year">
              <h3 className="producer-songs-year__title">
                <Link href={eraPath(y)}>{y}年</Link>
                <small>
                  {songs.filter((s) => yearOf(s.date) === y).length}曲
                </small>
              </h3>
              <SongGrid songs={songs.filter((s) => yearOf(s.date) === y)} />
            </div>
          ))
        ) : (
          <SongGrid songs={songs} />
        )}
      </Section>

      {songs.length > 1 && (
        <Section
          en="DERIVATIVES"
          title="歌ってみた・演奏してみた・踊ってみた"
          id="derivatives"
        >
          <ProducerDerivativesPanel songIds={songs.map((s) => s.id)} />
        </Section>
      )}

      {events.length > 0 && (
        <Section en="EVENTS" title="関連する出来事" id="events">
          <Timeline events={events} />
        </Section>
      )}

      {specials.length > 0 && (
        <Section en="SPECIAL" title="このボカロPを取り上げた特集" id="specials">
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

      {collaborators.length > 0 && (
        <Section en="COLLABORATION" title="共作したボカロP" id="collaborators">
          <ProducerGrid producers={collaborators.map((c) => c.producer)} />
        </Section>
      )}

      {related.length > 0 && (
        <Section en="RELATED" title="関連クリエイター" id="related">
          <ProducerGrid producers={related} />
        </Section>
      )}

      {contemporaries.length > 0 && (
        <Section
          en="SAME YEAR"
          title={`${producer.activeFrom}年に活動を始めたボカロP`}
          id="contemporaries"
          more={
            contemporaries.length > CONTEMPORARIES_LIMIT
              ? {
                  href: producerYearPath(producer.activeFrom),
                  label: `すべて見る（${contemporaries.length}名）`,
                }
              : undefined
          }
        >
          <ProducerGrid
            producers={contemporaries.slice(0, CONTEMPORARIES_LIMIT)}
          />
        </Section>
      )}
    </>
  )
}

export default Page
