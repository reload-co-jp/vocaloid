import type { MDXComponents } from "mdx/types"
import { SongLink, SongVideo } from "@/components/archive"

const components: MDXComponents = {
  SongLink,
  SongVideo,
}

export function useMDXComponents(): MDXComponents {
  return components
}
