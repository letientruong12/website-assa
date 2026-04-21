import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, Heart, Info, Lightbulb, Sparkles } from "lucide-react";

const variants = {
  /** Gợi ý chung — vàng nhạt / đen */
  info: "border-amber-300/60 bg-amber-50/90 text-amber-950 dark:border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-50",
  /** Mẹo — nhấn vàng */
  tip: "border-primary/35 bg-primary/8 text-foreground dark:border-primary/40 dark:bg-primary/15 dark:text-foreground",
  /** Tin tốt / khẳng định */
  success: "border-amber-400/50 bg-amber-50/95 text-amber-950 dark:border-amber-400/35 dark:bg-amber-500/14 dark:text-amber-50",
  /** Ấm, thân thiện */
  warm: "border-amber-300/60 bg-amber-50/90 text-amber-950 dark:border-amber-500/35 dark:bg-amber-500/12 dark:text-amber-50",
  /** Cảnh báo / cần xem lại — cam đậm hơn (admin, lỗi nhẹ) */
  warning:
    "border-amber-400/70 bg-amber-50/95 text-amber-950 dark:border-amber-400/40 dark:bg-amber-500/18 dark:text-amber-50",
} as const;

const icons = {
  info: Info,
  tip: Lightbulb,
  success: Sparkles,
  warm: Heart,
  warning: AlertTriangle,
} as const;

export type HintVariant = keyof typeof variants;

export function Hint({
  variant = "tip",
  icon = true,
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: HintVariant;
  /** Hiển thị icon nhỏ bên trái */
  icon?: boolean;
}) {
  const Icon = icons[variant];
  return (
    <div
      role="note"
      className={cn(
        "flex rounded-xl border px-3.5 py-3 text-[15px] leading-relaxed shadow-sm",
        icon ? "gap-3" : "gap-0",
        variants[variant],
        className,
      )}
      {...props}
    >
      {icon ? (
        <Icon className="mt-0.5 size-[1.1rem] shrink-0 opacity-90" aria-hidden />
      ) : null}
      <div className="min-w-0 flex-1 [&_strong]:font-semibold [&_code]:rounded [&_code]:bg-black/5 [&_code]:px-1 [&_code]:py-0.5 dark:[&_code]:bg-white/10">
        {children}
      </div>
    </div>
  );
}
