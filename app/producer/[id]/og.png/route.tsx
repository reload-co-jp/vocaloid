import { plainGradient } from "@/lib/colors"
import { repo } from "@/lib/data"
import { renderOg } from "@/lib/og"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ id: string }> }

export const generateStaticParams = () =>
  repo.getProducers().map((p) => ({ id: p.id }))

export const GET = (_req: Request, ctx: Ctx) => image(ctx)

const image = async ({ params }: { params: Promise<{ id: string }> }) => {
  const producer = repo.getProducer((await params).id)!
  const songs = repo.getSongsByProducer(producer.id)
  return renderOg({
    label: "PRODUCER",
    title: producer.name,
    sub: songs
      .map((s) => `「${s.title}」`)
      .join("")
      .slice(0, 40),
    big: String(producer.activeFrom),
    background: plainGradient(songs[0]?.voicebanks ?? ["初音ミク"]),
  })
}
