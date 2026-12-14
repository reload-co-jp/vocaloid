import Link from "next/link"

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
