import { getSpecialSlugs, loadSpecial } from "@/lib/specials"
import { renderOg } from "@/lib/og"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ slug: string }> }

export const generateStaticParams = () =>
  getSpecialSlugs().map((slug) => ({ slug }))

export const GET = (_req: Request, ctx: Ctx) => image(ctx)

const image = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { meta } = await loadSpecial((await params).slug)
  return renderOg({
    label: "SPECIAL",
    title: meta.title,
    background: "linear-gradient(135deg, #222, #4a6470)",
  })
}
