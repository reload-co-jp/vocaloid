import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "ページが見つかりません" }

const NotFound = () => (
  <>
    <h1 className="page-title">ページが見つかりません</h1>
    <p className="lead">
      お探しのページは存在しないか、移動した可能性があります。
    </p>
    <p>
      <Link href="/">トップへ戻る</Link>
    </p>
  </>
)

export default NotFound
