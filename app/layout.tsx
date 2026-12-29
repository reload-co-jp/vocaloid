import type { Metadata } from "next"
import { Oswald } from "next/font/google"
import Link from "next/link"
import Script from "next/script"
import { Footer, Header, Main, Nav, Title } from "@/components/elements/layout"
import { PipProvider } from "@/components/pip-video-frame"
import { site } from "@/lib/site"
import "./reset.css"
import "./globals.css"

const GA_MEASUREMENT_ID = "G-HFT2J26618"
const ADSENSE_CLIENT_ID = "ca-pub-6542845006087970"

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    siteName: site.name,
    locale: "ja_JP",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  applicationName: site.name,
  // 検索結果や Google Discover で大きい画像を使えるようにする
  robots: { "max-image-preview": "large" },
  formatDetection: { telephone: false },
}

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="ja" className={oswald.variable}>
      <head>
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
          crossOrigin="anonymous"
        />
      </head>
      <body id="top">
        <PipProvider>
          <Header>
            <Title>
              VOCALOID
              <br />
              ARCHIVE
            </Title>
            <Nav />
          </Header>
          <Main>{children}</Main>
          <Footer>
            <div className="footer__banners">
              <Link className="banner banner--dark" href="/history/">
                <span className="banner__ja">ボカロ文化の歩みをたどる</span>
                <span className="banner__en">HISTORY</span>
              </Link>
              <Link className="banner banner--light" href="/producer/">
                <span className="banner__ja">2007–2026 のクリエイター</span>
                <span className="banner__en">PRODUCERS</span>
              </Link>
            </div>
            <div className="footer__bottom">
              <ul className="footer__links">
                <li>
                  <Link href="/era/2007/">年代別アーカイブ</Link>
                </li>
                <li>
                  <Link href="/song/">楽曲データベース</Link>
                </li>
                <li>
                  <Link href="/producer/">ボカロP図鑑</Link>
                </li>
                <li>
                  <Link href="/ranking/">人気曲ランキング</Link>
                </li>
                <li>
                  <Link href="/theme/">目的別おすすめ曲</Link>
                </li>
                <li>
                  <Link href="/concert/">マジカルミライ セットリスト</Link>
                </li>
                <li>
                  <Link href="/game/">ゲーム収録曲</Link>
                </li>
                <li>
                  <Link href="/genre/">ジャンル別一覧</Link>
                </li>
                <li>
                  <Link href="/voicebank/">歌声別一覧</Link>
                </li>
                <li>
                  <Link href="/duet/">デュエット曲</Link>
                </li>
                <li>
                  <Link href="/history/">歴史年表</Link>
                </li>
                <li>
                  <Link href="/special/">特集</Link>
                </li>
                <li>
                  <Link href="/privacy/">プライバシーポリシー</Link>
                </li>
              </ul>
              <p className="footer__copy">&copy; {site.name}</p>
            </div>
            <p className="footer__note">
              動画は各プラットフォーム（ニコニコ動画・YouTube）の公式埋め込み機能を利用して掲載しています。楽曲・動画の権利は各権利者に帰属します。
            </p>
          </Footer>
        </PipProvider>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
      </body>
    </html>
  )
}
export default RootLayout
