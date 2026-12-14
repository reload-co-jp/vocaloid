import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import { Breadcrumbs, ProducerGrid } from "@/components/archive"
import { repo } from "@/lib/data"

export const metadata: Metadata = pageMetadata({
  title: "ボカロP図鑑",
  description:
    "ryo（supercell）、ハチ、wowaka、DECO*27、じん など、2007〜2012年に活躍したボカロPのプロフィールと代表曲を紹介するボカロP図鑑。",
  path: "/producer/",
})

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
