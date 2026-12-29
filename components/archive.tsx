import Link from "next/link"
import { Children, FC, Fragment, ReactNode } from "react"
import { AddToPlaylistButton } from "@/components/add-to-playlist-button"
import { JsonLd } from "@/components/json-ld"
import { PipVideoFrame } from "@/components/pip-video-frame"
import { ThumbnailImage } from "@/components/thumbnail-image"
import { repo, songStats } from "@/lib/data"
import { breadcrumbJsonLd } from "@/lib/seo"
import { jacketBackground } from "@/lib/colors"
import {
  embedUrl,
  formatDate,
  formatDot,
  platformLabel,
  videoThumbnail,
  videoThumbnailSize,
  watchUrl,
  youtubeThumbnail,
} from "@/lib/format"
import type {
  DerivativeKind,
  Duet,
  HistoryEvent,
  Producer,
  Song,
  Video,
} from "@/lib/types"

export const songPath = (id: string) => `/song/${id}/`
export const producerPath = (id: string) => `/producer/${id}/`
export const producerYearPath = (year: number) => `/producer/year/${year}/`
export const genrePath = (id: string, page = 1) =>
  page > 1 ? `/genre/${id}/page/${page}/` : `/genre/${id}/`
export const genreProducerPath = (id: string) => `/genre/${id}/producer/`
export const voicebankPath = (id: string, page = 1) =>
  page > 1 ? `/voicebank/${id}/page/${page}/` : `/voicebank/${id}/`
export const duetPath = (id: string) => `/duet/${id}/`
export const rankingPath = (kind: DerivativeKind) => `/ranking/${kind}/`
export const themePath = (id: string) => `/theme/${id}/`
export const concertPath = (id: string) => `/concert/${id}/`
export const gamePath = (id: string, unitId?: string) =>
  unitId ? `/game/${id}/${unitId}/` : `/game/${id}/`
export const eraPath = (year: number) => `/era/${year}/`
export const specialPath = (slug: string) => `/special/${slug}/`

export const Section: FC<{
  title: string
  /** 英字見出し（指定時は大きく表示し、title はサブ見出しになる） */
  en?: string
  id?: string
  more?: { href: string; label: string }
  children: ReactNode
}> = ({ title, en, id, more, children }) => (
  <section
    className="section"
    id={id}
    aria-labelledby={id ? `${id}-title` : undefined}
  >
    <div className="section__head">
      <h2 id={id ? `${id}-title` : undefined}>
        {en ? (
          <>
            <span className="section__en">{en}</span>
            <span className="section__ja">{title}</span>
          </>
        ) : (
          <span className="section__plain">{title}</span>
        )}
      </h2>
      {more && (
        <Link className="section__more" href={more.href}>
          {more.label}
        </Link>
      )}
    </div>
    {children}
  </section>
)

export const Breadcrumbs: FC<{
  items: { href?: string; label: string }[]
}> = ({ items }) => (
  <nav aria-label="パンくずリスト" className="breadcrumbs">
    <JsonLd data={breadcrumbJsonLd(items)} />
    <ol>
      <li>
        <Link href="/">TOP</Link>
      </li>
      {items.map((item) => (
        <li key={item.label}>
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </li>
      ))}
    </ol>
  </nav>
)

export const Tags: FC<{ items: string[]; label: string }> = ({
  items,
  label,
}) => (
  <ul className="tags" aria-label={label}>
    {items.map((t) => (
      <li key={t} className="tag">
        {t}
      </li>
    ))}
  </ul>
)

/** ジャンル名。ジャンル別ページがあればリンクにする */
export const GenreName: FC<{ name: string; className?: string }> = ({
  name,
  className,
}) => {
  const genre = repo.getGenreByName(name)
  return genre ? (
    <Link className={className} href={genrePath(genre.id)}>
      {name}
    </Link>
  ) : (
    <>{name}</>
  )
}

/** ジャンル別ページへ移動するナビゲーション */
export const GenreNav: FC<{
  path: (id: string) => string
  current?: string
}> = ({ path, current }) => (
  <nav aria-label="ジャンル" className="genre-nav">
    <ul>
      {repo.getGenres().map((g) => (
        <li key={g.id}>
          <Link
            className="chip"
            href={path(g.id)}
            aria-current={g.id === current ? "page" : undefined}
          >
            {g.name}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

/** 歌声ライブラリの名前。歌声別ページがあればリンクにする */
export const VoicebankName: FC<{ name: string; className?: string }> = ({
  name,
  className,
}) => {
  const voicebank = repo.getVoicebankByName(name)
  return voicebank ? (
    <Link className={className} href={voicebankPath(voicebank.id)}>
      {name}
    </Link>
  ) : (
    <>{name}</>
  )
}

/** 歌声別ページへ移動するナビゲーション */
export const VoicebankNav: FC<{ current?: string }> = ({ current }) => (
  <nav aria-label="歌声" className="genre-nav">
    <ul>
      {repo.getVoicebanks().map((v) => (
        <li key={v.id}>
          <Link
            className="chip"
            href={voicebankPath(v.id)}
            aria-current={v.id === current ? "page" : undefined}
          >
            {v.name}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

/** デュエット曲ページへ移動するナビゲーション */
export const DuetNav: FC<{ duets: Duet[]; current?: string }> = ({
  duets,
  current,
}) => (
  <nav aria-label="デュエット曲" className="genre-nav">
    <ul>
      {duets.map((d) => (
        <li key={d.id}>
          <Link
            className="chip"
            href={duetPath(d.id)}
            aria-current={d.id === current ? "page" : undefined}
          >
            {repo
              .getDuetVoicebanks(d)
              .map((v) => v.name)
              .join("×")}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

/** 番号付きのページ送り（1ページだけのときは表示しない） */
export const Pager: FC<{
  page: number
  pages: number
  path: (page: number) => string
}> = ({ page, pages, path }) =>
  pages > 1 ? (
    <nav aria-label="ページ" className="pager">
      {page > 1 ? (
        <Link href={path(page - 1)} aria-label="前のページ">
          ←
        </Link>
      ) : (
        <span />
      )}
      <span className="pager__pages">
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
          n === page ? (
            <span key={n} aria-current="page">
              {n}
            </span>
          ) : (
            <Link key={n} href={path(n)}>
              {n}
            </Link>
          )
        )}
      </span>
      {page < pages ? (
        <Link href={path(page + 1)} aria-label="次のページ">
          →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  ) : null

/** 下ネタ・性的な表現を含む楽曲の注意表示 */
export const ExplicitBadge: FC = () => (
  <span className="explicit-badge" title="下ネタ・性的な表現を含む楽曲です">
    下ネタ注意
  </span>
)

export const ProducerNames: FC<{ ids: string[] }> = ({ ids }) => (
  <>
    {repo.getProducersByIds(ids).map((p, i) => (
      <span key={p.id}>
        {i > 0 && "・"}
        <Link href={producerPath(p.id)}>{p.name}</Link>
      </span>
    ))}
  </>
)

export const Jacket: FC<{ song: Song; size?: "md" | "lg" }> = ({
  song,
  size = "md",
}) => (
  <span
    className={`jacket jacket--${size}`}
    style={{ background: jacketBackground(song.voicebanks) }}
    aria-hidden="true"
  >
    <span className="jacket__year">{song.date.slice(0, 4)}</span>
    <span className="jacket__title">{song.title}</span>
    <span className="jacket__producer">
      {repo
        .getProducersByIds(song.producerIds)
        .map((p) => p.name)
        .join("・")}
    </span>
  </span>
)

/** 動画サムネイル。読み込めない場合は下に敷いたジャケットが見える。explicit の楽曲はぼかす */
export const SongThumbnail: FC<{ song: Song }> = ({ song }) => {
  const video = repo.getThumbnailVideo(song.id)
  return (
    <span
      className={`release__thumb${song.explicit ? " thumb--explicit" : ""}`}
    >
      <Jacket song={song} />
      {video && (
        <ThumbnailImage
          src={videoThumbnail(video)}
          {...videoThumbnailSize(video)}
        />
      )}
    </span>
  )
}

export const SongCard: FC<{ song: Song }> = ({ song }) => {
  const producers = repo.getProducersByIds(song.producerIds)
  const track = repo.getPlaylistTrack(song)
  return (
    <article className="release">
      <Link href={songPath(song.id)} className="release__link">
        <SongThumbnail song={song} />
        <span className="release__meta">
          <span className="release__label">{song.voicebanks.join("・")}</span>
          <time dateTime={song.date}>{formatDot(song.date)}</time>
          {song.explicit && <ExplicitBadge />}
        </span>
        <span className="release__title">{song.title}</span>
        <span className="release__sub">
          {producers.map((p) => p.name).join("・")}
        </span>
      </Link>
      {track && <AddToPlaylistButton track={track} />}
    </article>
  )
}

export const SongGrid: FC<{ songs: Song[] }> = ({ songs }) =>
  songs.length === 0 ? (
    <p className="muted">該当する楽曲はまだありません。</p>
  ) : (
    <ul className="grid grid--release">
      {songs.map((s) => (
        <li key={s.id}>
          <SongCard song={s} />
        </li>
      ))}
    </ul>
  )

/** MDX から id 指定で使う版 */
export const SongLink: FC<{ id: string }> = ({ id }) => {
  const song = repo.getSong(id)
  return song ? <SongCard song={song} /> : null
}

/** MDX で複数の SongLink をカードのグリッドに並べる */
export const SongCards: FC<{ children: ReactNode }> = ({ children }) => (
  <ul className="grid grid--release mdx-grid">
    {Children.toArray(children).map((child, i) => (
      <li key={i}>{child}</li>
    ))}
  </ul>
)

export const ProducerCard: FC<{ producer: Producer }> = ({ producer }) => {
  const songs = repo.getSongsByProducer(producer.id)
  return (
    <article className="card card--producer">
      <Link href={producerPath(producer.id)} className="card__link">
        <span className="card__meta">
          <span className="release__label">PRODUCER</span>
          {producer.activeFrom}〜
          <span className="card__count">{songs.length}曲</span>
        </span>
        <span className="card__title">{producer.name}</span>
        <span className="card__sub">
          {songs.map((s) => `「${s.title}」`).join("")}
        </span>
      </Link>
    </article>
  )
}

export const ProducerGrid: FC<{ producers: Producer[] }> = ({ producers }) =>
  producers.length === 0 ? (
    <p className="muted">該当するボカロPはまだいません。</p>
  ) : (
    <ul className="grid grid--cards">
      {producers.map((p) => (
        <li key={p.id}>
          <ProducerCard producer={p} />
        </li>
      ))}
    </ul>
  )

const categoryLabel: Record<HistoryEvent["category"], string> = {
  release: "発売",
  song: "楽曲",
  culture: "文化",
  media: "メディア",
  live: "ライブ",
}

export const Timeline: FC<{ events: HistoryEvent[]; showLinks?: boolean }> = ({
  events,
  showLinks = true,
}) => (
  <ol className="timeline">
    {events.map((e) => {
      const songs = repo.getSongsByIds(e.songIds)
      const producers = repo.getProducersByIds(e.producerIds)
      return (
        <li key={e.id} id={`event-${e.id}`} className="timeline__item">
          <p className="timeline__date">
            <time dateTime={e.date}>{formatDate(e.date)}</time>
            <span className={`badge badge--${e.category}`}>
              {categoryLabel[e.category]}
            </span>
          </p>
          <h3 className="timeline__title">{e.title}</h3>
          <p>{e.description}</p>
          {showLinks && (songs.length > 0 || producers.length > 0) && (
            <p className="timeline__links">
              {songs.map((s) => (
                <Link key={s.id} className="chip" href={songPath(s.id)}>
                  ♪ {s.title}
                </Link>
              ))}
              {producers.map((p) => (
                <Link key={p.id} className="chip" href={producerPath(p.id)}>
                  👤 {p.name}
                </Link>
              ))}
            </p>
          )}
        </li>
      )
    })}
  </ol>
)

export const VideoEmbed: FC<{ video: Video; title: string }> = ({
  video,
  title,
}) => (
  <figure className="video">
    <PipVideoFrame
      src={embedUrl(video.platform, video.videoId)}
      title={`${title}（${platformLabel[video.platform]}・${video.label}）`}
    />
    <figcaption className="video__caption">
      <span className={`platform platform--${video.platform}`}>
        {platformLabel[video.platform]}
      </span>
      {video.label}
      {video.publishedAt && (
        <>
          {" ・ "}
          <time dateTime={video.publishedAt}>
            {formatDate(video.publishedAt)}
          </time>
        </>
      )}
      {" ・ "}
      <a
        href={watchUrl(video.platform, video.videoId)}
        target="_blank"
        rel="noopener noreferrer"
      >
        {platformLabel[video.platform]}で見る
      </a>
    </figcaption>
  </figure>
)

/** MDX から楽曲の代表動画を埋め込む */
export const SongVideo: FC<{ id: string }> = ({ id }) => {
  const song = repo.getSong(id)
  const video = repo.getVideosBySong(id)[0]
  if (!song || !video) return null
  return (
    <div className="mdx-video">
      <VideoEmbed video={video} title={song.title} />
      <p className="muted">
        <Link href={songPath(id)}>「{song.title}」の楽曲ページへ →</Link>
      </p>
    </div>
  )
}

/** 年ごとのページへ移動するナビゲーション */
export const YearNav: FC<{
  label: string
  years: number[]
  path: (year: number) => string
  current?: number
}> = ({ label, years, path, current }) => (
  <nav aria-label={label} className="era-nav">
    <ul>
      {years.map((year) => (
        <li key={year}>
          <Link
            href={path(year)}
            aria-current={year === current ? "page" : undefined}
          >
            {year}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

const TREND_ITEMS_LIMIT = 6

/** 年ごとのページに載せる傾向・特徴の解説と、掲載曲の集計 */
export const YearTrend: FC<{
  text?: string
  /** 集計の対象になる楽曲 */
  songs: Song[]
  /** 集計の対象の説明 */
  note: string
}> = ({ text, songs, note }) => {
  const stats = songStats(songs)
  return (
    <Section en="TREND" title="傾向と特徴" id="trend">
      {text && <p className="year-trend__text">{text}</p>}
      <dl className="info year-trend__info">
        {[
          { label: "ジャンル", items: stats.genres, Name: GenreName },
          {
            label: "音声ライブラリ",
            items: stats.voicebanks,
            Name: VoicebankName,
          },
        ].map(({ label, items, Name }) => (
          <Fragment key={label}>
            <dt>{label}</dt>
            <dd>
              <ul className="producer-counts">
                {items.slice(0, TREND_ITEMS_LIMIT).map((item) => (
                  <li key={item.name}>
                    <Name name={item.name} />
                    <small>{item.count}曲</small>
                  </li>
                ))}
              </ul>
            </dd>
          </Fragment>
        ))}
      </dl>
      <p className="muted year-trend__note">{note}</p>
    </Section>
  )
}

/** 前後の年のページへのリンク */
export const YearPager: FC<{
  years: number[]
  path: (year: number) => string
  current: number
}> = ({ years, path, current }) => {
  const index = years.indexOf(current)
  const prev = years[index - 1]
  const next = years[index + 1]
  return (
    <nav aria-label="前後の年代" className="pager">
      {prev ? <Link href={path(prev)}>← {prev}年</Link> : <span />}
      {next ? <Link href={path(next)}>{next}年 →</Link> : <span />}
    </nav>
  )
}

/** 一覧のトップに並べる、年ごとのページへの入口カード */
export const YearCards: FC<{
  items: {
    year: number
    href: string
    title: string
    count: string
    /** 掲載内容の例（曲名・ボカロP名など） */
    summary: string
  }[]
}> = ({ items }) => (
  <ul className="grid grid--cards">
    {items.map((item) => (
      <li key={item.year} id={`y${item.year}`}>
        <article className="card">
          <Link href={item.href} className="card__link">
            <span className="card__meta">
              <span className="release__label">{item.year}</span>
              <span className="card__count">{item.count}</span>
            </span>
            <span className="card__title">{item.title}</span>
            <span className="card__sub">{item.summary}</span>
          </Link>
        </article>
      </li>
    ))}
  </ul>
)

/** サムネイル付きの動画カード（YouTube 公式動画のみ） */
export const PickupVideo: FC<{ video: Video }> = ({ video }) => {
  const song = repo.getSong(video.songId)
  if (!song || video.platform !== "youtube") return null
  const producers = repo
    .getProducersByIds(song.producerIds)
    .map((p) => p.name)
    .join("・")
  return (
    <article className="pickup">
      <Link href={songPath(song.id)} className="pickup__link">
        <span
          className={`pickup__thumb${song.explicit ? " thumb--explicit" : ""}`}
        >
          <img
            src={youtubeThumbnail(video.videoId)}
            alt=""
            loading="lazy"
            width={480}
            height={360}
          />
          <span className="pickup__play" aria-hidden="true" />
        </span>
        <span className="pickup__artist">{producers}</span>
        <span className="pickup__title">
          <span className="platform platform--youtube">YouTube</span>「
          {song.title}」{video.label}
        </span>
      </Link>
    </article>
  )
}

/** サイドバーの「NEWS」風ボックス */
export const SideBox: FC<{
  title: string
  children: ReactNode
  more?: { href: string; label: string }
}> = ({ title, children, more }) => (
  <section className="sidebox">
    <h2 className="sidebox__title">{title}</h2>
    {children}
    {more && (
      <Link className="sidebox__more" href={more.href}>
        {more.label}
      </Link>
    )}
  </section>
)

export const SideEvents: FC<{ events: HistoryEvent[] }> = ({ events }) => (
  <ul className="sidebox__list">
    {events.map((e) => (
      <li key={e.id}>
        <Link href={`${eraPath(Number(e.date.slice(0, 4)))}#event-${e.id}`}>
          <span className="sidebox__head">{categoryLabel[e.category]}</span>
          <span className="sidebox__text">{e.title}</span>
          <time className="sidebox__date" dateTime={e.date}>
            {formatDot(e.date)}
          </time>
        </Link>
      </li>
    ))}
  </ul>
)
