import type { Metadata } from "next"
import { pageCount, repo, SONGS_PAGE_SIZE } from "@/lib/data"
import { VoicebankSongs, voicebankSongsMetadata } from "../../view"

type Props = { params: Promise<{ id: string; n: string }> }

export const dynamicParams = false

/** 1ページ目は /voicebank/[id]/ なので、2ページ目以降だけを生成する */
export const generateStaticParams = () =>
  repo.getVoicebanks().flatMap(({ id, name }) =>
    Array.from(
      {
        length:
          pageCount(repo.getSongsByVoicebank(name).length, SONGS_PAGE_SIZE) - 1,
      },
      (_, i) => ({ id, n: String(i + 2) })
    )
  )

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { id, n } = await params
  return voicebankSongsMetadata(id, Number(n))
}

const Page = async ({ params }: Props) => {
  const { id, n } = await params
  return <VoicebankSongs id={id} page={Number(n)} />
}

export default Page
