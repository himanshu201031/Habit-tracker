import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { HabitTrend } from "@/hooks/useAdvancedAnalytics";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface TrendBadgeProps {
  trend: HabitTrend;
  compact?: boolean;
}

export const TrendBadge = memo(function TrendBadge({ trend, compact = false }: TrendBadgeProps) {
  if (trend.trend === "stable" && compact) {
    return null;
  }

  const config = {
    improving: {
      icon: TrendingUp,
      label: "Improving",
      className: "bg-green-500/20 text-green-400 border-green-500/30",
    },
    declining: {
      icon: TrendingDown,
      label: "Declining",
      className: "bg-red-500/20 text-red-400 border-red-500/30",
    },
    stable: {
      icon: Minus,
      label: "Stable",
      className: "bg-muted text-muted-foreground",
    },
  };

  const { icon: Icon, label, className } = config[trend.trend];
  const changePercent = Math.round(Math.abs(trend.change) * 100);

  if (compact) {
    return (
      <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 gap-0.5", className)}>
        <Icon className="w-2.5 h-2.5" />
        {changePercent > 0 && `${changePercent}%`}
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className={cn("text-xs gap-1", className)}>
      <Icon className="w-3 h-3" />
      {label}
      {changePercent > 0 && (
        <span className="opacity-75">({changePercent}%)</span>
      )}
    </Badge>
  );
});
