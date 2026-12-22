import { repo } from "@/lib/data"
import { buildSearchIndex } from "@/lib/search"

export const dynamic = "force-static"

export const GET = () =>
  Response.json(buildSearchIndex(repo.getSongs(), repo.getProducers()))
