import { staticJson } from "@/lib/agents/meta";
import { aiCatalog } from "@/lib/agents/discovery";

export const dynamic = "force-static";
export const GET = () => staticJson(aiCatalog());
