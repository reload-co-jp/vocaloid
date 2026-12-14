import type { MetadataRoute } from "next"
import { site } from "@/lib/site"

export const dynamic = "force-static"

const manifest = (): MetadataRoute.Manifest => ({
  name: site.name,
  short_name: site.name,
  description: site.description,
  start_url: "/",
  display: "standalone",
  background_color: "#ffffff",
  theme_color: "#4a6470",
  lang: "ja",
  icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
})

export default manifest
