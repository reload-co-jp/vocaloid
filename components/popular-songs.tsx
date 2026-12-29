import Link from "next/link"
import { FC } from "react"
import { ProducerNames, Section, songPath } from "@/components/archive"
import { derivatives } from "@/lib/derivatives"
import { formatDate } from "@/lib/format"
import type { Song } from "@/lib/types"

/** 「歌ってみた」の件数で選んだ定番曲のランキング（該当曲がなければ表示しない） */
export const PopularSongs: FC<{
  /** 「〜の定番曲」の見出しに使う名前 */
  label: string
  items: { song: Song; count: number }[]
}> = ({ label, items }) =>
  items.length > 0 ? (
    <Section en="POPULAR" title={`${label}の人気曲・定番曲`} id="popular">
      <ol className="popular-songs">
        {items.map(({ song, count }) => (
          <li key={song.id}>
            <p className="popular-songs__title">
              <Link href={songPath(song.id)}>{song.title}</Link>
            </p>
            <p className="popular-songs__meta">
              <ProducerNames ids={song.producerIds} />
              {" ・ "}
              {song.date.slice(0, 4)}年 ・ 歌ってみた{" "}
              {count.toLocaleString("ja-JP")}件
            </p>
            <p>{song.description}</p>
          </li>
        ))}
      </ol>
      <p className="muted">
        ニコニコ動画の「歌ってみた」の件数が多い順（
        {formatDate(derivatives.fetchedAt)}
        時点）。全曲の順位は<Link href="/ranking/">人気曲ランキング</Link>
        に掲載しています。同じ名前の別の曲と区別できないなど、件数が参考値の曲は除いています。
      </p>
    </Section>
  ) : null
