import { rankingKinds, RANKING_SIZE } from "@/lib/derivatives"
import { renderOg } from "@/lib/og"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ kind: string }> }

export const generateStaticParams = () =>
  rankingKinds.map(({ key }) => ({ kind: key }))

export const GET = async (_req: Request, { params }: Ctx) => {
  const { kind } = await params
  const { label } = rankingKinds.find((k) => k.key === kind)!
  return renderOg({
    label: "RANKING",
    title: `${label}で人気のボカロ曲ランキング`,
    sub: `TOP${RANKING_SIZE}`,
    background: "linear-gradient(135deg, #39c5bb, #1d4f56 60%, #e86b9a)",
  })
}
