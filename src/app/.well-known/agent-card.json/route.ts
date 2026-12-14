import { staticJson } from "@/lib/agents/meta";
import { agentCard } from "@/lib/agents/discovery";

export const dynamic = "force-static";
export const GET = () => staticJson(agentCard());
