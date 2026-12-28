import { plainGradient } from "@/lib/colors"
import { repo } from "@/lib/data"
import { renderOg } from "@/lib/og"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ id: string }> }

export const generateStaticParams = () =>
  repo.getDuets().map(({ id }) => ({ id }))

export const GET = async (_req: Request, { params }: Ctx) => {
  const duet = repo.getDuet((await params).id)!
  const names = repo.getDuetVoicebanks(duet).map((v) => v.name)
  return renderOg({
    label: "DUET",
    title: `${names.join("×")}のデュエット曲`,
    sub: `掲載曲 ${repo.getSongsByDuet(duet).length}曲`,
    background: plainGradient(names),
  })
}
