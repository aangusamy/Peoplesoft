import { Activity, Bot, Code2, FileText, GitCompareArrows, LayoutDashboard, PanelRight, type LucideIcon } from "lucide-react";

export const productIcons: Record<string, LucideIcon> = {
  pscode: Code2,
  psiq: PanelRight,
  docgen: FileText,
  upgrade: GitCompareArrows,
  pia: Bot,
  psx: LayoutDashboard,
  pulse: Activity,
};

export default function ProductIcon({ id, size = "md", className = "" }: { id: string; size?: "sm" | "md"; className?: string }) {
  const Icon = productIcons[id] ?? Code2;
  const box = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const icon = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  return (
    <span className={`grid ${box} shrink-0 place-items-center rounded-md border border-cobalt/15 bg-cobalt-soft text-cobalt ${className}`}>
      <Icon className={icon} strokeWidth={1.75} aria-hidden />
    </span>
  );
}
