import { staticJson } from "@/lib/agents/meta";
import { poppy } from "@/lib/agents/discovery";

export const dynamic = "force-static";
export const GET = () => staticJson(poppy());
