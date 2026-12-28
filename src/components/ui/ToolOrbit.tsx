import { Sparkles } from "lucide-react";

/**
 * Logos are committed in public/media/tool-logos/ rather than hot-linked from
 * api.iconify.design: that API stopped answering the `set:name` URL form and
 * all 14 logos 404ed. Motion is CSS (globals.css), so this is a server
 * component and /about no longer downloads framer-motion.
 */
type Tool = { name: string; icon: string };

// Inner ring — AI & automation core
const innerTools: Tool[] = [
  { name: "Claude", icon: "claude" },
  { name: "n8n", icon: "n8n" },
  { name: "OpenAI", icon: "openai-icon" },
  { name: "Python", icon: "python" },
  { name: "TensorFlow", icon: "tensorflow" },
  { name: "PyTorch", icon: "pytorch-icon" },
];

// Outer ring — delivery, PM & product
const outerTools: Tool[] = [
  { name: "Next.js", icon: "nextjs-icon" },
  { name: "React", icon: "react" },
  { name: "Figma", icon: "figma" },
  { name: "Notion", icon: "notion-icon" },
  { name: "Jira", icon: "jira" },
  { name: "Confluence", icon: "confluence" },
  { name: "Slack", icon: "slack-icon" },
  { name: "GitHub", icon: "github-icon" },
];

function ToolBadge({ tool }: { tool: Tool }) {
  return (
    <div className="relative bg-white rounded-2xl shadow-md border border-border flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 hover:scale-110 hover:shadow-xl hover:border-primary transition-all duration-300 cursor-pointer group">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/media/tool-logos/${tool.icon}.svg`}
        width={24}
        height={24}
        alt={tool.name}
        loading="lazy"
        className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
      />
      <span className="absolute top-full mt-2 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-fg bg-bg border border-border px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30 pointer-events-none shadow-sm">
        {tool.name}
      </span>
    </div>
  );
}

export default function ToolOrbit() {
  // overflow-hidden: the rotating icon layer's bounding box otherwise widens the page.
  return (
    <div className="relative w-full aspect-square max-w-[420px] mx-auto select-none overflow-hidden">
      {/* Soft radial glow background */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at center, rgba(91,75,219,0.10) 0%, rgba(217,70,239,0.05) 40%, transparent 70%)",
        }}
      />

      {/* Outer dashed ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[88%] h-[88%] rounded-full border border-dashed border-border/70" />

      {/* Inner dashed ring */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[55%] h-[55%] rounded-full border border-dashed border-border" />

      {/* Pulse rings around center */}
      <div className="orbit-pulse absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-primary/10 z-0" />
      <div
        className="orbit-pulse absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-primary/10 z-0"
        style={{ animationDelay: "1.7s" }}
      />

      {/* Center: AI orb */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-gradient-to-br from-primary via-primary-light to-primary flex items-center justify-center z-20 hover:scale-[1.08] transition-transform duration-300"
        style={{ boxShadow: "0 12px 44px rgba(91,75,219,0.5), inset 0 -2px 6px rgba(0,0,0,0.2)" }}
      >
        <div className="orbit-wobble">
          <Sparkles size={32} className="text-white" strokeWidth={1.8} />
        </div>
      </div>

      {/* Inner ring — clockwise */}
      <div
        className="hero-spin absolute inset-0 z-10"
        style={{ animationDuration: "45s" }}
      >
        {innerTools.map((tool, i) => {
          const angle = (i / innerTools.length) * Math.PI * 2 - Math.PI / 2;
          const radius = 27.5;
          const x = 50 + Math.cos(angle) * radius;
          const y = 50 + Math.sin(angle) * radius;
          return (
            <div
              key={tool.name}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div
                className="hero-spin"
                style={{ animationDuration: "45s", animationDirection: "reverse" }}
              >
                <ToolBadge tool={tool} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Outer ring — counter-clockwise */}
      <div
        className="hero-spin absolute inset-0 z-10"
        style={{ animationDuration: "65s", animationDirection: "reverse" }}
      >
        {outerTools.map((tool, i) => {
          const angle = (i / outerTools.length) * Math.PI * 2 - Math.PI / 2;
          const radius = 41;
          const x = 50 + Math.cos(angle) * radius;
          const y = 50 + Math.sin(angle) * radius;
          return (
            <div
              key={tool.name}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <div
                className="hero-spin"
                style={{ animationDuration: "65s" }}
              >
                <ToolBadge tool={tool} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
