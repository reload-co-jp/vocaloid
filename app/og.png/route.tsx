import { renderOg } from "@/lib/og"
import { site } from "@/lib/site"

export const dynamic = "force-static"

export const GET = () => image()

const image = () =>
  renderOg({
    label: "VOCALOID ARCHIVE 2007–2017",
    title: site.tagline,
    sub: site.name,
    background: "linear-gradient(135deg, #39c5bb, #1d4f56 60%, #e86b9a)",
  })
