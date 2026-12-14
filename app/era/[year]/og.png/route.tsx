import { repo } from "@/lib/data"
import { renderOg } from "@/lib/og"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ year: string }> }

export const generateStaticParams = () =>
  repo.getEras().map((e) => ({ year: String(e.year) }))

export const GET = (_req: Request, ctx: Ctx) => image(ctx)

const image = async ({ params }: { params: Promise<{ year: string }> }) => {
  const era = repo.getEra(Number((await params).year))!
  return renderOg({
    label: "ERA",
    title: `${era.year}年 ${era.title}`,
    sub: era.summary,
    big: String(era.year),
    background: "linear-gradient(135deg, #2b3a42, #4a6470)",
  })
}
