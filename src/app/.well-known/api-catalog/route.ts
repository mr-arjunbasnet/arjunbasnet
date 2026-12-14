import { staticJson } from "@/lib/agents/meta";
import { apiCatalog } from "@/lib/agents/discovery";

export const dynamic = "force-static";
export const GET = () => staticJson(apiCatalog(), 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"');
