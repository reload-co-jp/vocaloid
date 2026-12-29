import Link from "next/link"
import { FC } from "react"
import {
  ExplicitBadge,
  ProducerNames,
  rankingPath,
  songPath,
} from "@/components/archive"
import { repo } from "@/lib/data"
import {
  derivativeLabel,
  derivativeRank,
  derivativeRanking,
  derivatives,
  rankingKinds,
} from "@/lib/derivatives"
import { formatDate, watchUrl } from "@/lib/format"
import type { DerivativeKind } from "@/lib/types"

/** 他のカテゴリのランキングへ移動するナビゲーション */
export const RankingNav: FC<{ current?: DerivativeKind }> = ({ current }) => (
  <nav aria-label="ランキング" className="genre-nav">
    <ul>
      {rankingKinds.map(({ key, label }) => (
        <li key={key}>
          <Link
            className="chip"
            href={rankingPath(key)}
            aria-current={key === current ? "page" : undefined}
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

/** 派生動画の件数による楽曲ランキング（同じ件数の曲は同じ順位） */
export const SongRanking: FC<{
  kind: DerivativeKind
  limit: number
  /** 楽曲の解説と、再生数1位の派生動画を載せる */
  detailed?: boolean
}> = ({ kind, limit, detailed = false }) => (
  <ol className="popular-songs">
    {derivativeRanking(kind, limit).map((d) => {
      const song = repo.getSong(d.songId)
      if (!song) return null
      const top = d[kind].top[0]
      return (
        <li key={song.id} value={derivativeRank(song.id, kind)}>
          <p className="popular-songs__title">
            <Link href={songPath(song.id)}>{song.title}</Link>{" "}
            {song.explicit && <ExplicitBadge />}
          </p>
          <p className="popular-songs__meta">
            <ProducerNames ids={song.producerIds} />
            {" ・ "}
            {song.date.slice(0, 4)}年 ・ {derivativeLabel(kind)}{" "}
            {d[kind].count.toLocaleString("ja-JP")}件
          </p>
          {detailed && <p>{song.description}</p>}
          {detailed && top && (
            <p className="popular-songs__meta">
              再生数1位の動画:{" "}
              <a
                href={watchUrl("niconico", top.id)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {top.title}
              </a>
              （{top.views.toLocaleString("ja-JP")}再生）
            </p>
          )}
        </li>
      )
    })}
  </ol>
)

/** ランキングの数え方の注記 */
export const RankingNote: FC = () => (
  <p className="muted">
    当サイトの掲載曲について、ニコニコ動画で曲名のタグと「歌ってみた」などのタグが両方付いた動画を数え、件数の多い順に並べています（
    {formatDate(derivatives.fetchedAt)}
    時点）。原曲の再生数の順位ではなく、YouTube
    の動画は含みません。集計していない掲載曲と、同じ名前の別の曲と区別できないなど件数が参考値の曲は除いています。
  </p>
)
