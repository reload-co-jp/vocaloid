import type { MDXComponents } from "mdx/types"
import { SongLink, SongVideo } from "@/components/archive"
import { DerivativeRanking } from "@/components/derivatives"

const components: MDXComponents = {
  SongLink,
  SongVideo,
  DerivativeRanking,
}

export function useMDXComponents(): MDXComponents {
  return components
}
