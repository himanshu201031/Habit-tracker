import { memo } from "react";
import { Badge } from "@/components/ui/badge";
import { HabitDifficulty, HabitPriority, HabitSchedule } from "@/types/habits";
import { cn } from "@/lib/utils";
import { Flame, Zap, Clock, Calendar, CalendarDays, CalendarCheck } from "lucide-react";

interface HabitBadgesProps {
  difficulty: HabitDifficulty;
  priority: HabitPriority;
  schedule?: HabitSchedule;
  compact?: boolean;
}

const DIFFICULTY_CONFIG: Record<HabitDifficulty, { label: string; class: string }> = {
  easy: { label: "Easy", class: "bg-green-500/20 text-green-400 border-green-500/30" },
  medium: { label: "Medium", class: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  hard: { label: "Hard", class: "bg-red-500/20 text-red-400 border-red-500/30" },
};

const PRIORITY_CONFIG: Record<HabitPriority, { label: string; class: string; icon: React.ComponentType<{ className?: string }> }> = {
  low: { label: "Low", class: "bg-muted text-muted-foreground", icon: Clock },
  medium: { label: "Med", class: "bg-secondary/20 text-secondary", icon: Zap },
  high: { label: "High", class: "bg-primary/20 text-primary", icon: Flame },
};

const SCHEDULE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  daily: CalendarCheck,
  alternate: CalendarDays,
  custom: Calendar,
};

export const HabitBadges = memo(function HabitBadges({
  difficulty,
  priority,
  schedule,
  compact = false,
}: HabitBadgesProps) {
  const diffConfig = DIFFICULTY_CONFIG[difficulty];
  const priorityConfig = PRIORITY_CONFIG[priority];
  const PriorityIcon = priorityConfig.icon;
  const ScheduleIcon = schedule ? SCHEDULE_ICONS[schedule.type] : null;

  if (compact) {
    return (
      <div className="flex items-center gap-1">
        <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", diffConfig.class)}>
          {diffConfig.label[0]}
        </Badge>
        <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", priorityConfig.class)}>
          <PriorityIcon className="w-2.5 h-2.5" />
        </Badge>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant="outline" className={cn("text-xs", diffConfig.class)}>
        {diffConfig.label}
      </Badge>
      <Badge variant="outline" className={cn("text-xs gap-1", priorityConfig.class)}>
        <PriorityIcon className="w-3 h-3" />
        {priorityConfig.label} Priority
      </Badge>
      {schedule && ScheduleIcon && (
        <Badge variant="outline" className="text-xs gap-1 bg-muted/50">
          <ScheduleIcon className="w-3 h-3" />
          {schedule.type === "daily" ? "Daily" : 
           schedule.type === "alternate" ? "Alternate" : "Custom"}
        </Badge>
      )}
    </div>
  );
});
