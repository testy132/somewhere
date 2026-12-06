import {
  AlarmClock, Binary, Braces, Briefcase, Cake, Calculator, CalendarClock, CalendarDays, CalendarRange, CaseSensitive,
  Clock, CodeXml, Globe, Hash, Landmark, Link2, ListX, PiggyBank, Percent, Receipt, Tag, Timer, TrendingUp, Type, Users,
  Wallet, BriefcaseBusiness, CalendarCheck, Sigma, type LucideIcon,
} from "lucide-react";
import type { CategorySlug } from "@/lib/tools/registry";
import { cn } from "@/lib/utils";

export const CATEGORY_STYLE: Record<CategorySlug, { icon: LucideIcon; tile: string }> = {
  "time-and-date": { icon: CalendarClock, tile: "bg-blue-50 text-blue-700 ring-blue-100" },
  "work-and-productivity": { icon: Briefcase, tile: "bg-violet-50 text-violet-700 ring-violet-100" },
  calculators: { icon: Calculator, tile: "bg-emerald-50 text-emerald-700 ring-emerald-100" },
  text: { icon: Type, tile: "bg-amber-50 text-amber-800 ring-amber-100" },
  developer: { icon: CodeXml, tile: "bg-slate-100 text-slate-700 ring-slate-200" },
};

const TOOL_ICON: Record<string, LucideIcon> = {
  "date-difference-calculator": CalendarRange,
  "days-between-dates": CalendarDays,
  "time-duration-calculator": Clock,
  "time-zone-converter": Globe,
  "working-days-calculator": CalendarCheck,
  "countdown-timer": AlarmClock,
  stopwatch: Timer,
  "age-calculator": Cake,
  "hours-worked-calculator": BriefcaseBusiness,
  "overtime-calculator": Clock,
  "hourly-pay-calculator": Wallet,
  "billable-hours-calculator": Receipt,
  "meeting-planner": Users,
  "online-calculator": Sigma,
  "percentage-calculator": Percent,
  "discount-calculator": Tag,
  "profit-margin-calculator": TrendingUp,
  "compound-interest-calculator": PiggyBank,
  "loan-payment-calculator": Landmark,
  "word-counter": Type,
  "character-counter": Hash,
  "case-converter": CaseSensitive,
  "duplicate-line-remover": ListX,
  "json-formatter": Braces,
  "base64-encoder-decoder": Binary,
  "url-encoder-decoder": Link2,
};

/** A rounded, tinted square holding the tool's or category's icon. */
export function IconTile({ category, tool, size = "md" }: { category: CategorySlug; tool?: string; size?: "sm" | "md" | "lg" }) {
  const { icon, tile } = CATEGORY_STYLE[category];
  const Icon = (tool && TOOL_ICON[tool]) || icon;
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center rounded-xl ring-1 ring-inset", tile, { sm: "size-9", md: "size-11", lg: "size-14" }[size])}>
      <Icon className={{ sm: "size-4.5", md: "size-5", lg: "size-7" }[size]} />
    </span>
  );
}
