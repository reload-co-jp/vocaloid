import Link from "next/link"
import { ComponentProps, FC, ReactNode } from "react"

export const Title: FC<ComponentProps<"p">> = ({ children, ...props }) => (
  <p className="site-title" {...props}>
    <Link href="/">{children}</Link>
  </p>
)

const navItems = [
  { href: "/history/", label: "HISTORY" },
  { href: "/era/2007/", label: "ERA" },
  { href: "/song/", label: "SONG" },
  { href: "/producer/", label: "PRODUCER" },
  { href: "/special/", label: "SPECIAL" },
]

export const Nav: FC = () => (
  <nav aria-label="メインナビゲーション" className="site-nav">
    <ul>
      {navItems.map((item) => (
        <li key={item.href}>
          <Link href={item.href}>{item.label}</Link>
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
  </footer>
)
