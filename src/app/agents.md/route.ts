import { staticDoc } from "@/lib/agents/meta";
import { agentsDoc } from "@/lib/agents/discovery";

export const dynamic = "force-static";
export const GET = () => staticDoc(agentsDoc(), "text/markdown; charset=utf-8");
