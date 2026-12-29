import Link from "next/link"
import { FC } from "react"
import { themePath } from "@/components/archive"
import { themes } from "@/lib/themes"

/** 目的・気分別の選曲ページへ移動するナビゲーション */
export const ThemeNav: FC<{ current?: string }> = ({ current }) => (
  <nav aria-label="目的・気分" className="genre-nav">
    <ul>
      {themes.map((t) => (
        <li key={t.id}>
          <Link
            className="chip"
            href={themePath(t.id)}
            aria-current={t.id === current ? "page" : undefined}
          >
            {t.name}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)
