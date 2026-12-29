import type { MDXComponents } from "mdx/types"
import { AlbumTracks, MostReleasedSongs } from "@/components/albums"
import { SongCards, SongLink, SongVideo } from "@/components/archive"
import { ConcertSetlists, MostPerformedSongs } from "@/components/concerts"
import { DerivativeRanking } from "@/components/derivatives"
import { GameSongs } from "@/components/games"
import { InArticleAd } from "@/components/in-article-ad"
import {
  MostCoveredPerView,
  MostViewedSongs,
  ReportFigure,
} from "@/components/report"
import { TieupSongs } from "@/components/tieups"

const components: MDXComponents = {
  SongLink,
  SongCards,
  SongVideo,
  DerivativeRanking,
  GameSongs,
  ConcertSetlists,
  MostPerformedSongs,
  AlbumTracks,
  MostReleasedSongs,
  TieupSongs,
  ReportFigure,
  MostViewedSongs,
  MostCoveredPerView,
  InArticleAd,
}

export function useMDXComponents(): MDXComponents {
  return components
}
