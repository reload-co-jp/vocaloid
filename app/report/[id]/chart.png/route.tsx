import { renderChart } from "@/lib/chart-image"
import { getReportChart, reportCharts } from "@/lib/report"

export const dynamic = "force-static"
type Ctx = { params: Promise<{ id: string }> }

export const generateStaticParams = () => reportCharts.map(({ id }) => ({ id }))

export const GET = async (_req: Request, { params }: Ctx) =>
  renderChart(getReportChart((await params).id)!)
