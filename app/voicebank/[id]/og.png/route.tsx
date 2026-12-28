import { plainGradient } from "@/lib/colors"
import { repo } from "@/lib/data"
import { renderOg } from "@/lib/og"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ id: string }> }

export const generateStaticParams = () =>
  repo.getVoicebanks().map(({ id }) => ({ id }))

export const GET = async (_req: Request, { params }: Ctx) => {
  const { name, debutAt } = repo.getVoicebank((await params).id)!
  return renderOg({
    label: "VOICEBANK",
    title: `${name}の曲一覧`,
    sub: `掲載曲 ${repo.getSongsByVoicebank(name).length}曲`,
    big: debutAt.slice(0, 4),
    background: plainGradient([name]),
  })
}
