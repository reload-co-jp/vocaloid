import type { Metadata } from "next"
import { Breadcrumbs, ProducerGrid } from "@/components/archive"
import { repo } from "@/lib/data"

export const metadata: Metadata = {
  title: "ボカロP図鑑",
  description: "2007〜2012年に活躍したボカロPのプロフィールと代表曲。",
  alternates: { canonical: "/producer/" },
}

const Page = () => (
  <>
    <Breadcrumbs items={[{ label: "PRODUCER" }]} />
    <h1 className="page-title">ボカロP図鑑</h1>
    <p className="lead">
      掲載ボカロP {repo.getProducers().length}{" "}
      名を活動開始時期順に紹介しています。
    </p>
    <ProducerGrid producers={repo.getProducers()} />
  </>
)

export default Page
