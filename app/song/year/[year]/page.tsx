import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import Link from "next/link"
import { eraPath } from "@/components/archive"
import { repo } from "@/lib/data"

type Props = { params: Promise<{ year: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getSongYears().map((year) => ({ year: String(year) }))

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const year = Number((await params).year)
  return pageMetadata({
    title: `${year}年のボカロ曲一覧`,
    description: `${year}年のボカロ曲一覧は年代別ページに移動しました。`,
    path: eraPath(year),
  })
}

/**
 * 年代別ページに統合した旧 URL の転送ページ。
 * 静的書き出しでは permanentRedirect が JavaScript 頼みになるため、meta refresh で転送する
 */
const Page = async ({ params }: Props) => {
  const year = Number((await params).year)
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${eraPath(year)}`} />
      <p className="lead">
        このページは
        <Link href={eraPath(year)}>{year}年の年代別ページ</Link>
        に移動しました。
      </p>
    </>
  )
}

export default Page
