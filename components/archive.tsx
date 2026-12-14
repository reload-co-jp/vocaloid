import Link from "next/link"
import { FC, ReactNode } from "react"
import { repo } from "@/lib/data"
import { embedUrl, formatDate, platformLabel, watchUrl } from "@/lib/format"
import type { HistoryEvent, Producer, Song, Video } from "@/lib/types"

export const songPath = (id: string) => `/song/${id}/`
export const producerPath = (id: string) => `/producer/${id}/`
export const eraPath = (year: number) => `/era/${year}/`
export const specialPath = (slug: string) => `/special/${slug}/`

export const Section: FC<{
  title: string
  id?: string
  more?: { href: string; label: string }
  children: ReactNode
}> = ({ title, id, more, children }) => (
  <section className="section" aria-labelledby={id}>
    <div className="section__head">
      <h2 id={id}>{title}</h2>
      {more && (
        <Link className="section__more" href={more.href}>
          {more.label} →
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

export const SongCard: FC<{ song: Song }> = ({ song }) => {
  const producers = repo.getProducersByIds(song.producerIds)
  return (
    <article className="card song-card">
      <p className="card__meta">
        <time dateTime={song.date}>{formatDate(song.date)}</time>
      </p>
      <h3 className="card__title">
        <Link href={songPath(song.id)}>{song.title}</Link>
      </h3>
      <p className="card__sub">
        {producers.map((p) => p.name).join("・")} feat.{" "}
        {song.voicebanks.join("・")}
      </p>
    </article>
  )
}

export const SongGrid: FC<{ songs: Song[] }> = ({ songs }) =>
  songs.length === 0 ? (
    <p className="muted">該当する楽曲はまだありません。</p>
  ) : (
    <ul className="grid">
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

export const ProducerCard: FC<{ producer: Producer }> = ({ producer }) => {
  const songs = repo.getSongsByProducer(producer.id)
  return (
    <article className="card">
      <p className="card__meta">{producer.activeFrom}年〜</p>
      <h3 className="card__title">
        <Link href={producerPath(producer.id)}>{producer.name}</Link>
      </h3>
      <p className="card__sub">{songs.map((s) => s.title).join(" / ")}</p>
    </article>
  )
}

export const ProducerGrid: FC<{ producers: Producer[] }> = ({ producers }) =>
  producers.length === 0 ? (
    <p className="muted">該当するボカロPはまだいません。</p>
  ) : (
    <ul className="grid">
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
    <div className="video__frame">
      <iframe
        src={embedUrl(video.platform, video.videoId)}
        title={`${title}（${platformLabel[video.platform]}・${video.label}）`}
        loading="lazy"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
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

export const EraNav: FC<{ current?: number }> = ({ current }) => (
  <nav aria-label="年代" className="era-nav">
    <ul>
      {repo.getEras().map((era) => (
        <li key={era.year}>
          <Link
            href={eraPath(era.year)}
            aria-current={era.year === current ? "page" : undefined}
          >
            {era.year}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)
