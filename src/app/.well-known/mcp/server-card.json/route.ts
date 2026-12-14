import { staticJson } from "@/lib/agents/meta";
import { mcpServerCard } from "@/lib/agents/discovery";

export const dynamic = "force-static";
export const GET = () => staticJson(mcpServerCard());
