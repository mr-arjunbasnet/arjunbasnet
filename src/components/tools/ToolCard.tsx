import type { Route } from "next";
import { ArrowRight, Braces, Calculator, ClipboardCheck, FileCode, FileText, ScanSearch, ShieldCheck, Wrench, type LucideIcon } from "lucide-react";
import Card from "@/components/ui/Card";
import type { FreeTool } from "@/content/tools/index";

/** Explicit map, as in ServiceIcon: no dynamic lookup on the lucide namespace. */
const ICONS: Record<string, LucideIcon> = { Braces, Calculator, ClipboardCheck, FileCode, FileText, ScanSearch, ShieldCheck };

export function ToolIcon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const Icon = ICONS[name] ?? Wrench;
  return <Icon size={size} aria-hidden className={className} />;
}

/** One free tool as a card. Used on /tools and on service pages. */
export default function ToolCard({ tool, headingLevel = 3 }: { tool: FreeTool; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <Card href={tool.route as Route} padding="md" className="flex h-full flex-col" track="cta_click" trackLabel={`tool_card_${tool.slug}`}>
      <div className="mb-2 flex items-center gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <ToolIcon name={tool.icon} />
        </span>
        <H className="font-bold text-fg">{tool.name}</H>
      </div>
      <p className="flex-1 text-sm leading-relaxed text-muted">{tool.summary}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
        Use it free <ArrowRight size={14} aria-hidden />
      </span>
    </Card>
  );
}
