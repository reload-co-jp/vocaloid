import type { Metadata } from "next"
import { repo } from "@/lib/data"
import { GenreSongs, genreSongsMetadata } from "./view"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getGenres().map(({ id }) => ({ id }))

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  genreSongsMetadata((await params).id, 1)

const Page = async ({ params }: Props) => (
  <GenreSongs id={(await params).id} page={1} />
)

export default Page
