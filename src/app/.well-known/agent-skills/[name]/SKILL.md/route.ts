import { staticDoc } from "@/lib/agents/meta";
import { SKILLS, skillMarkdown } from "@/lib/agents/skills";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => SKILLS.map((s) => ({ name: s.name }));

export async function GET(_req: Request, ctx: RouteContext<"/.well-known/agent-skills/[name]/SKILL.md">) {
  const { name } = await ctx.params;
  const skill = SKILLS.find((s) => s.name === name)!;
  return staticDoc(skillMarkdown(skill), "text/markdown; charset=utf-8");
}
