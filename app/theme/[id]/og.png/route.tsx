import { renderOg } from "@/lib/og"
import { getTheme, themes } from "@/lib/themes"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ id: string }> }

export const generateStaticParams = () => themes.map(({ id }) => ({ id }))

export const GET = async (_req: Request, { params }: Ctx) =>
  renderOg({
    label: "THEME",
    title: getTheme((await params).id)!.title,
    background: "linear-gradient(135deg, #39c5bb, #1d4f56 60%, #e86b9a)",
  })
