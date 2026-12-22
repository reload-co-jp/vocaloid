import Link from "next/link"
import { ComponentProps, FC, ReactNode } from "react"

export const Title: FC<ComponentProps<"p">> = ({ children, ...props }) => (
  <p className="site-title" {...props}>
    <Link href="/" className="logo">
      <span className="logo__mark" aria-hidden="true">
        V
      </span>
      <span className="logo__text">{children}</span>
    </Link>
  </p>
)

const navItems = [
  { href: "/history/", label: "HISTORY", ja: "年表" },
  { href: "/era/2007/", label: "ERA", ja: "年代" },
  { href: "/song/", label: "SONG", ja: "楽曲" },
  { href: "/producer/", label: "PRODUCER", ja: "ボカロP" },
  { href: "/special/", label: "SPECIAL", ja: "特集" },
  { href: "/playlist/", label: "PLAYLIST", ja: "リスト" },
  { href: "/search/", label: "SEARCH", ja: "検索" },
]

export const Nav: FC = () => (
  <nav aria-label="メインナビゲーション" className="site-nav">
    <ul>
      {navItems.map((item) => (
        <li key={item.href}>
          <Link href={item.href} aria-label={item.label}>
            <span className="site-nav__en">{item.label}</span>
            <span className="site-nav__ja" aria-hidden="true">
              {item.ja}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

export const Header: FC<{ children: ReactNode }> = ({ children }) => (
  <header className="site-header">
    <div className="container site-header__inner">{children}</div>
  </header>
)

export const Main: FC<{ children: ReactNode }> = ({ children }) => (
  <main className="site-main">
    <div className="container">{children}</div>
  </main>
)

export const Footer: FC<{ children: ReactNode }> = ({ children }) => (
  <footer className="site-footer">
    <div className="container">{children}</div>
    <a className="pagetop" href="#top" aria-label="ページの先頭へ" />
  </footer>
)
