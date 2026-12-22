import type { Metadata } from "next"
import { Suspense } from "react"
import { Breadcrumbs } from "@/components/archive"
import { Search } from "@/components/search"
import { SearchForm } from "@/components/search-form"
import { repo } from "@/lib/data"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "曲・ボカロPを検索",
  description:
    "掲載しているボーカロイド楽曲とボカロPを、曲名・ボカロP名から検索できます。",
  path: "/search/",
})

const Page = () => (
  <>
    <Breadcrumbs items={[{ label: "SEARCH" }]} />
    <h1 className="page-title">曲・ボカロPを検索</h1>
    <p className="lead">
      楽曲 {repo.getSongs().length} 曲、ボカロP {repo.getProducers().length}{" "}
      名から探せます。空白で区切ると絞り込めます。
    </p>
    <Suspense fallback={<SearchForm />}>
      <Search />
    </Suspense>
  </>
)

export default Page
