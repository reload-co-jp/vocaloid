import type { MDXComponents } from "mdx/types"
import { SongCards, SongLink, SongVideo } from "@/components/archive"
import { DerivativeRanking } from "@/components/derivatives"
import { GameSongs } from "@/components/games"

const components: MDXComponents = {
  SongLink,
  SongCards,
  SongVideo,
  DerivativeRanking,
  GameSongs,
}

export function useMDXComponents(): MDXComponents {
  return components
}
