import { FC } from "react"
import { serializeJsonLd } from "@/lib/seo"

type Data = Record<string, unknown>

export const JsonLd: FC<{ data: Data | Data[] }> = ({ data }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
  />
)
