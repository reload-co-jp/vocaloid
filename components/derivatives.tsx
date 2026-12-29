import Link from "next/link"
import { FC } from "react"
import { rankingPath, songPath } from "@/components/archive"
import { repo } from "@/lib/data"
import {
  contentTreeUrl,
  daysUntilFirst,
  derivativeKinds,
  derivativeLabel,
  derivativeRank,
  derivativeRanking,
  derivatives,
  derivativeSearchUrl,
  getDerivatives,
  getSharedTagSongIds,
  isReferenceOnly,
  RANKING_SIZE,
  summarizeDerivatives,
  youtubeSearchUrl,
} from "@/lib/derivatives"
import { formatDate, watchUrl } from "@/lib/format"
import type { DerivativeKind, Song } from "@/lib/types"

const num = (n: number) => n.toLocaleString("ja-JP")

const ExternalLink: FC<{ href: string; children: React.ReactNode }> = ({
  href,
  children,
}) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
)

/** 楽曲ページ: 歌ってみた・演奏してみた・踊ってみた・MMD・アンサーソングの件数と代表動画 */
export const SongDerivativesPanel: FC<{ song: Song }> = ({ song }) => {
  const d = getDerivatives(song.id)
  if (!d) return null
  const total = derivatives.items.filter((o) => !isReferenceOnly(o)).length
  const sharedSongs = repo.getSongsByIds(getSharedTagSongIds(song.id))
  return (
    <div className="derivatives">
      <p className="derivatives__lead">
        ニコニコ動画でタグ「<strong>{d.tag}</strong>」が付いた動画は
        <strong>{num(d.tagTotal)}</strong>件
        {d.treeChildren !== null && (
          <>
            、本家動画を親作品に登録した子作品（
            <ExternalLink href={contentTreeUrl(d.originalVideoId)}>
              コンテンツツリー
            </ExternalLink>
            ）は<strong>{num(d.treeChildren)}</strong>件
          </>
        )}
        。カテゴリ別の内訳は次のとおり。
      </p>
      {d.ambiguous && (
        <p className="derivatives__caution">
          曲名が一般的な言葉のため、この曲とは関係のない動画も件数に多く含まれています。件数は参考値としてご覧ください（順位は表示していません）。
        </p>
      )}
      {sharedSongs.length > 0 && (
        <p className="derivatives__caution">
          ニコニコ動画のタグ検索ではひらがなとカタカナなどの表記が区別されないため、
          {sharedSongs.map((s, i) => (
            <span key={s.id}>
              {i > 0 && "・"}「<Link href={songPath(s.id)}>{s.title}</Link>」
            </span>
          ))}
          と同じタグで集計されています。両方の曲の動画が混ざった件数のため、参考値としてご覧ください（順位は表示していません）。
        </p>
      )}
      <ul className="derivatives__list">
        {derivativeKinds.map(({ key, label }) => {
          const stats = d[key]
          const rank = derivativeRank(song.id, key)
          const days = daysUntilFirst(song.date, stats.firstAt)
          return (
            <li key={key} className="derivatives__item">
              <div className="derivatives__head">
                <span className="derivatives__label">{label}</span>
                <span className="derivatives__count">
                  {num(stats.count)}
                  <small>件</small>
                </span>
                {rank && (
                  <span className="derivatives__rank">
                    {rank <= RANKING_SIZE && key !== "answer" ? (
                      <Link href={rankingPath(key)}>
                        全{total}曲中 {rank}位
                      </Link>
                    ) : (
                      `全${total}曲中 ${rank}位`
                    )}
                  </span>
                )}
              </div>
              {stats.firstAt && key !== "answer" && (
                <p className="derivatives__note">
                  最初の投稿: {formatDate(stats.firstAt)}
                  {days !== undefined &&
                    (days === 0 ? "（本家と同日）" : `（本家の${days}日後）`)}
                </p>
              )}
              {stats.top.length > 0 && (
                <ol className="derivatives__top">
                  {stats.top.map((v) => (
                    <li key={v.id}>
                      <ExternalLink href={watchUrl("niconico", v.id)}>
                        {v.title}
                      </ExternalLink>
                      <span className="derivatives__views">
                        {num(v.views)}再生
                        {v.publishedAt && ` ・ ${formatDate(v.publishedAt)}`}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              <p className="derivatives__links">
                <ExternalLink href={derivativeSearchUrl(d, key)}>
                  ニコニコ動画で探す
                </ExternalLink>
                <ExternalLink
                  href={youtubeSearchUrl([
                    song.title,
                    key === "answer" ? "アンサーソング" : label,
                  ])}
                >
                  YouTubeで探す
                </ExternalLink>
              </p>
            </li>
          )
        })}
      </ul>
      <p className="derivatives__source">
        件数はニコニコ動画のスナップショット検索 API
        で、楽曲タグとカテゴリタグ（「歌ってみた」など）の両方が付いた動画を数えたもの（
        {formatDate(derivatives.fetchedAt)}
        時点）。アンサーソングは楽曲タグが付き、タイトルかタグに「アンサー」を含む動画、またはタイトルに曲名と「アンサー」を含む動画。タグの付け方や同名の別曲によって実際の数とずれることがあります。YouTube
        の動画は含みません。
      </p>
    </div>
  )
}

/** 特集記事: カテゴリ別の件数ランキング */
export const DerivativeRanking: FC<{
  kind: DerivativeKind
  limit?: number
}> = ({ kind, limit = 10 }) => {
  const items = derivativeRanking(kind, limit)
  return (
    <ol className="derivative-ranking">
      {items.map((d) => {
        const song = repo.getSong(d.songId)
        if (!song) return null
        const top = d[kind].top[0]
        return (
          <li key={d.songId}>
            <Link href={`${songPath(song.id)}#derivatives`}>{song.title}</Link>
            <span className="derivative-ranking__count">
              {derivativeLabel(kind)} {num(d[kind].count)}件
            </span>
            {top && (
              <span className="derivative-ranking__top">
                再生数1位:{" "}
                <ExternalLink href={watchUrl("niconico", top.id)}>
                  {top.title}
                </ExternalLink>
                （{num(top.views)}再生）
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** ボカロPページ: 楽曲の派生動画をカテゴリ別に合計 */
export const ProducerDerivativesPanel: FC<{ songIds: string[] }> = ({
  songIds,
}) => {
  const summary = summarizeDerivatives(songIds)
  if (summary.songCount === 0) return null
  const excluded = repo.getSongsByIds(summary.excludedSongIds)
  return (
    <div className="derivatives">
      <p className="derivatives__lead">
        掲載楽曲<strong>{summary.songCount}</strong>
        曲について、ニコニコ動画の派生動画をカテゴリ別に合計した件数。
      </p>
      <ul className="derivatives__list">
        {summary.kinds.map(({ key, label, total, top }) => {
          const song = top && repo.getSong(top.songId)
          return (
            <li key={key} className="derivatives__item">
              <div className="derivatives__head">
                <span className="derivatives__label">{label}</span>
                <span className="derivatives__count">
                  {num(total)}
                  <small>件</small>
                </span>
              </div>
              {top && song && (
                <p className="derivatives__note">
                  最多:{" "}
                  <Link href={`${songPath(song.id)}#derivatives`}>
                    「{song.title}」
                  </Link>
                  （{num(top.count)}件）
                </p>
              )}
            </li>
          )
        })}
      </ul>
      <p className="derivatives__source">
        {formatDate(derivatives.fetchedAt)}
        時点のニコニコ動画の集計（YouTube の動画は含みません）。
        {excluded.length > 0 && (
          <>
            {excluded.map((s) => `「${s.title}」`).join("")}
            は曲名が一般的な言葉であるなど件数が参考値のため、合計から除いています。
          </>
        )}
        曲ごとの内訳は各楽曲ページをご覧ください。
      </p>
    </div>
  )
}
