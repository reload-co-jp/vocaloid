import type { Metadata } from "next"
import { GENRE_PAGE_SIZE, pageCount, repo } from "@/lib/data"
import { GenreSongs, genreSongsMetadata } from "../../view"

type Props = { params: Promise<{ id: string; n: string }> }

export const dynamicParams = false

/** 1ページ目は /genre/[id]/ なので、2ページ目以降だけを生成する */
export const generateStaticParams = () =>
  repo.getGenres().flatMap(({ id, name }) =>
    Array.from(
      {
        length:
          pageCount(repo.getSongsByGenre(name).length, GENRE_PAGE_SIZE) - 1,
      },
      (_, i) => ({ id, n: String(i + 2) })
    )
  )

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { id, n } = await params
  return genreSongsMetadata(id, Number(n))
}

const Page = async ({ params }: Props) => {
  const { id, n } = await params
  return <GenreSongs id={id} page={Number(n)} />
}

export default Page
