import type { Metadata } from "next"
import { repo } from "@/lib/data"
import { VoicebankSongs, voicebankSongsMetadata } from "./view"

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export const generateStaticParams = () =>
  repo.getVoicebanks().map(({ id }) => ({ id }))

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  voicebankSongsMetadata((await params).id, 1)

const Page = async ({ params }: Props) => (
  <VoicebankSongs id={(await params).id} page={1} />
)

export default Page
