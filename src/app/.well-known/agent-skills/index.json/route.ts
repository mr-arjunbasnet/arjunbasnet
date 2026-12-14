import { staticJson } from "@/lib/agents/meta";
import { skillsIndex } from "@/lib/agents/skills";

export const dynamic = "force-static";
export const GET = () => staticJson(skillsIndex());
