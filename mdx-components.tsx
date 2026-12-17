import type { MDXComponents } from "mdx/types"
import { SongCards, SongLink, SongVideo } from "@/components/archive"
import { DerivativeRanking } from "@/components/derivatives"

const components: MDXComponents = {
  SongLink,
  SongCards,
  SongVideo,
  DerivativeRanking,
}

export function useMDXComponents(): MDXComponents {
  return components
}
