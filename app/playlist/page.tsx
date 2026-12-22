import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/archive"
import { MyPlaylist } from "@/components/my-playlist"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = {
  ...pageMetadata({
    title: "マイ再生リスト",
    description:
      "好きなボーカロイド楽曲を集めて、自分だけの再生リストを続けて再生できます。",
    path: "/playlist/",
  }),
  // 内容は利用者ごとに異なり、検索結果に出す意味がない
  robots: { index: false },
}

const Page = () => (
  <>
    <Breadcrumbs items={[{ label: "PLAYLIST" }]} />
    <header className="page-header">
      <p className="page-header__eyebrow">PLAYLIST</p>
      <h1 className="page-title">マイ再生リスト</h1>
      <p className="lead">
        追加した曲を順番に再生します。追加できるのは YouTube
        の公式動画がある曲です。リストはお使いのブラウザに保存されます。
      </p>
    </header>
    <MyPlaylist />
  </>
)

export default Page
