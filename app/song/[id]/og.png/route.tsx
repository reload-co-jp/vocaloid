import { plainGradient } from "@/lib/colors"
import { repo } from "@/lib/data"
import { renderOg } from "@/lib/og"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ id: string }> }

export const generateStaticParams = () =>
  repo.getSongs().map((s) => ({ id: s.id }))

export const GET = (_req: Request, ctx: Ctx) => image(ctx)

const image = async ({ params }: { params: Promise<{ id: string }> }) => {
  const song = repo.getSong((await params).id)!
  const producers = repo
    .getProducersByIds(song.producerIds)
    .map((p) => p.name)
    .join("・")
  return renderOg({
    label: "SONG",
    title: song.title,
    sub: `${producers} feat. ${song.voicebanks.join("・")}`,
    big: song.date.slice(0, 4),
    background: plainGradient(song.voicebanks),
  })
}
