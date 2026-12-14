import type { Metadata } from "next"
import { Footer, Header, Main, Nav, Title } from "@/components/elements/layout"
import { site } from "@/lib/site"
import "./reset.css"
import "./globals.css"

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
  twitter: { card: "summary" },
}

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="ja">
      <body>
        <Header>
          <Title>{site.name}</Title>
          <Nav />
        </Header>
        <Main>{children}</Main>
        <Footer>
          <p>
            動画は各プラットフォーム（ニコニコ動画・YouTube）の公式埋め込み機能を利用して掲載しています。楽曲・動画の権利は各権利者に帰属します。
          </p>
          <p>&copy; {site.name}</p>
        </Footer>
      </body>
    </html>
  )
}
export default RootLayout
