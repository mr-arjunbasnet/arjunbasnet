import { staticJson } from "@/lib/agents/meta";
import { openApi } from "@/lib/agents/discovery";

export const dynamic = "force-static";
export const GET = () => staticJson(openApi());
