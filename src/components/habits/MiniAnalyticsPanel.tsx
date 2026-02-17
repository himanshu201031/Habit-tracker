import { memo, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DailyProgress, Habit } from "@/types/habits";
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from "date-fns";
import { BarChart3, TrendingUp, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MiniAnalyticsPanelProps {
  habits: Habit[];
  progress: DailyProgress[];
}

// Helper to check if habit is scheduled for a given day
function isHabitScheduledForDay(habit: Habit, date: Date): boolean {
  if (habit.schedule.type === "daily") return true;
  if (habit.schedule.type === "alternate") {
    const daysDiff = Math.floor((date.getTime() - new Date(habit.createdAt).getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff % 2 === 0;
  }
  if (habit.schedule.type === "custom" && habit.schedule.customDays) {
    return habit.schedule.customDays.includes(date.getDay());
  }
  return false;
}

export const MiniAnalyticsPanel = memo(function MiniAnalyticsPanel({
  habits,
  progress,
}: MiniAnalyticsPanelProps) {
  const todayStr = format(new Date(), "yyyy-MM-dd");

  // Get last 7 days data for mini heatmap
  const last7Days = useMemo(() => {
    const today = new Date(todayStr);
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(today, i);
      const dateStr = format(date, "yyyy-MM-dd");
      const dayProgress = progress.filter(p => p.date === dateStr);
      const completedCount = dayProgress.filter(p => p.completed).length;
      const totalCount = habits.filter(h => isHabitScheduledForDay(h, date)).length;
      const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

      days.push({
        date,
        dateStr,
        dayName: format(date, "EEE"),
        completedCount,
        totalCount,
        percentage,
      });
    }
    return days;
  }, [progress, habits, todayStr]);

  // Weekly progress
  const weeklyStats = useMemo(() => {
    const today = new Date(todayStr);
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

    let totalCompleted = 0;
    let totalScheduled = 0;

    weekDays.forEach(day => {
      if (day > today) return;
      const dateStr = format(day, "yyyy-MM-dd");
      const dayProgress = progress.filter(p => p.date === dateStr);
      totalCompleted += dayProgress.filter(p => p.completed).length;
      habits.forEach(h => {
        if (isHabitScheduledForDay(h, day)) totalScheduled++;
      });
    });

    return {
      completed: totalCompleted,
      total: totalScheduled,
      percentage: totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0,
    };
  }, [progress, habits, todayStr]);

  // Trend comparison (this week vs last week)
  const trend = useMemo(() => {
    const today = new Date(todayStr);
    const thisWeekStart = startOfWeek(today, { weekStartsOn: 1 });
    const lastWeekStart = subDays(thisWeekStart, 7);
    const lastWeekEnd = subDays(thisWeekStart, 1);
    const lastWeekDays = eachDayOfInterval({ start: lastWeekStart, end: lastWeekEnd });

    let lastWeekCompleted = 0;
    let lastWeekTotal = 0;

    lastWeekDays.forEach(day => {
      const dateStr = format(day, "yyyy-MM-dd");
      const dayProgress = progress.filter(p => p.date === dateStr);
      lastWeekCompleted += dayProgress.filter(p => p.completed).length;
      habits.forEach(h => {
        if (isHabitScheduledForDay(h, day)) lastWeekTotal++;
      });
    });

    const lastWeekRate = lastWeekTotal > 0 ? (lastWeekCompleted / lastWeekTotal) * 100 : 0;
    const thisWeekRate = weeklyStats.percentage;
    const diff = thisWeekRate - lastWeekRate;

    return {
      diff: Math.round(diff),
      isImproving: diff > 0,
      isDecreasing: diff < 0,
    };
  }, [progress, habits, todayStr, weeklyStats]);

  const getHeatmapColor = (percentage: number) => {
    if (percentage === 0) return "bg-muted/50";
    if (percentage < 33) return "bg-destructive/40";
    if (percentage < 66) return "bg-warning/50";
    if (percentage < 100) return "bg-primary/60";
    return "bg-primary";
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" />
          Weekly Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Mini 7-Day Heatmap */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Last 7 Days
            </span>
            {trend.diff !== 0 && (
              <span className={cn(
                "flex items-center gap-1",
                trend.isImproving ? "text-primary" : "text-destructive"
              )}>
                <TrendingUp className={cn("w-3.5 h-3.5", trend.isDecreasing && "rotate-180")} />
                {trend.isImproving ? "+" : ""}{trend.diff}% vs last week
              </span>
            )}
          </div>
          <div className="flex gap-1.5">
            {last7Days.map((day, i) => (
              <motion.div
                key={day.dateStr}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex-1 space-y-1"
              >
                <div
                  className={cn(
                    "h-8 rounded-md flex items-center justify-center text-xs font-medium transition-colors",
                    getHeatmapColor(day.percentage),
                    day.percentage > 0 && "text-foreground"
                  )}
                  title={`${day.completedCount}/${day.totalCount} on ${format(day.date, "MMM d")}`}
                >
                  {day.percentage > 0 && `${day.percentage}%`}
                </div>
                <p className="text-xs text-center text-muted-foreground">{day.dayName}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Weekly Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">This Week</span>
            <span className="font-semibold text-primary">{weeklyStats.percentage}%</span>
          </div>
          <Progress value={weeklyStats.percentage} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {weeklyStats.completed} of {weeklyStats.total} habits completed
          </p>
        </div>
      </CardContent>
    </Card>
  );
});
