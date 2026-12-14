import { staticDoc } from "@/lib/agents/meta";
import { authMd } from "@/lib/agents/discovery";

export const dynamic = "force-static";
export const GET = () => staticDoc(authMd(), "text/markdown; charset=utf-8");
