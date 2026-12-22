import { pageMetadata } from "@/lib/seo"
import type { Metadata } from "next"
import { Breadcrumbs } from "@/components/archive"
import { formatDate } from "@/lib/format"
import { site } from "@/lib/site"

const UPDATED_AT = "2026-12-22"

export const metadata: Metadata = pageMetadata({
  title: "プライバシーポリシー",
  description: `${site.name}における、アクセス解析・広告配信・埋め込み動画に伴う利用者情報の取り扱いについて説明します。`,
  path: "/privacy/",
})

const Page = () => (
  <>
    <Breadcrumbs items={[{ label: "PRIVACY POLICY" }]} />
    <article className="article">
      <header className="page-header">
        <p className="page-header__eyebrow">
          最終更新日：
          <time dateTime={UPDATED_AT}>{formatDate(UPDATED_AT)}</time>
        </p>
        <h1 className="page-title">プライバシーポリシー</h1>
        <p className="lead">
          {site.name}
          （以下「当サイト」）は、利用者の情報を以下の方針に基づいて取り扱います。
        </p>
      </header>
      <div className="prose">
        <h2>アクセス解析ツールについて</h2>
        <p>
          当サイトでは、Google LLC が提供するアクセス解析ツール「Google
          アナリティクス」を利用しています。Google
          アナリティクスはトラフィックデータの収集のために Cookie
          を使用します。このデータは匿名で収集されており、個人を特定するものではありません。
        </p>
        <p>
          この機能は Cookie
          を無効にすることで収集を拒否できます。お使いのブラウザの設定をご確認ください。Google
          アナリティクスによるデータの取り扱いについては、
          <a
            href="https://marketingplatform.google.com/about/analytics/terms/jp/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google アナリティクス利用規約
          </a>
          および
          <a
            href="https://policies.google.com/technologies/partner-sites?hl=ja"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google のサービスを使用するサイトやアプリから収集した情報の Google
            による使用
          </a>
          をご覧ください。
        </p>

        <h2>広告の配信について</h2>
        <p>
          当サイトでは、第三者配信の広告サービス「Google
          アドセンス」を利用しています。Google などの第三者配信事業者は、Cookie
          を使用して、利用者が当サイトや他のウェブサイトに過去にアクセスした際の情報に基づいて広告を配信します。
        </p>
        <p>
          Google は広告 Cookie
          を使用することにより、利用者が当サイトや他のサイトにアクセスした際の情報に基づいて、Google
          やそのパートナーが適切な広告を表示できるようにしています。
        </p>
        <p>
          利用者は、
          <a
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google の広告設定
          </a>
          でパーソナライズ広告を無効にできます。また、
          <a
            href="https://optout.aboutads.info/"
            target="_blank"
            rel="noopener noreferrer"
          >
            www.aboutads.info
          </a>
          にアクセスすれば、パーソナライズ広告に使われる第三者配信事業者の
          Cookie を無効にできます。
        </p>
        <p>
          Google による広告での Cookie の取り扱いについては、
          <a
            href="https://policies.google.com/technologies/ads?hl=ja"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google の広告に関するポリシー
          </a>
          をご覧ください。
        </p>

        <h2>埋め込み動画について</h2>
        <p>
          当サイトでは、ニコニコ動画および YouTube
          の公式埋め込み機能を利用して動画を掲載しています。埋め込まれた動画を表示・再生した場合、各サービスの提供事業者が
          Cookie
          等を通じて利用者の情報を収集することがあります。収集された情報の取り扱いについては、各サービスのプライバシーポリシーをご確認ください。
        </p>

        <h2>再生リストの保存について</h2>
        <p>
          「マイ再生リスト」に追加した曲の情報は、お使いのブラウザのローカルストレージに保存され、当サイトのサーバーには送信されません。再生リストのページで曲を削除するか、ブラウザのサイトデータを消去すると削除されます。
        </p>

        <h2>免責事項</h2>
        <p>
          当サイトに掲載する情報はできる限り正確な情報を提供するよう努めていますが、正確性や安全性を保証するものではありません。当サイトに掲載された内容によって生じた損害等について、一切の責任を負いかねます。
        </p>
        <p>
          当サイトからリンクやバナー等によって他のサイトに移動した場合、移動先サイトで提供される情報、サービス等について一切の責任を負いません。
        </p>

        <h2>著作権について</h2>
        <p>
          当サイトで紹介している楽曲・動画の著作権その他の権利は、各権利者に帰属します。掲載内容に問題がある場合は、権利者ご本人からご連絡いただけますと、速やかに対応いたします。
        </p>

        <h2>プライバシーポリシーの変更</h2>
        <p>
          当サイトは、法令の変更や運営上の必要に応じて、本ポリシーの内容を予告なく変更することがあります。変更後のプライバシーポリシーは、当ページに掲載した時点から効力を生じるものとします。
        </p>
      </div>
    </article>
  </>
)

export default Page
