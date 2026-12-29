import { songCount } from "@/components/concerts"
import { concertLabel, concertYear, repo } from "@/lib/data"
import { renderOg } from "@/lib/og"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ id: string }> }

export const generateStaticParams = () =>
  repo.getConcerts().map(({ id }) => ({ id }))

export const GET = async (_req: Request, { params }: Ctx) => {
  const concert = repo.getConcert((await params).id)!
  return renderOg({
    label: "SETLIST",
    title: `マジカルミライ ${concertLabel(concert)} セットリスト`,
    sub: `${concert.venues.map((v) => v.name).join("・")} ・ 全${songCount(concert)}曲`,
    big: String(concertYear(concert)),
    background: "linear-gradient(135deg, #39c5bb, #1d4f56 60%, #e86b9a)",
  })
}
