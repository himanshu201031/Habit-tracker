import { useMemo } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { HeatmapCalendar } from "@/components/habits/HeatmapCalendar";
import { CommandPalette } from "@/components/CommandPalette";
import { useHabits } from "@/hooks/useHabits";
import { format, subDays, startOfWeek, addDays } from "date-fns";
import { CheckCircle2, XCircle, TrendingUp, TrendingDown, Minus, Flame, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { HabitBadges } from "@/components/habits/HabitBadges";

const Weekly = () => {
  const { habits, progress, isHabitScheduledForDate } = useHabits();

  const weekDays = useMemo(() => {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(weekStart, i);
      return {
        date,
        dateStr: format(date, "yyyy-MM-dd"),
        dayName: format(date, "EEE"),
        dayNumber: format(date, "d"),
        isToday: format(date, "yyyy-MM-dd") === format(today, "yyyy-MM-dd"),
        isPast: date < today,
      };
    });
  }, []);

  const weeklyStats = useMemo(() => {
    const stats = habits.map((habit) => {
      // Only count days the habit was scheduled
      const scheduledDays = weekDays.filter(day => isHabitScheduledForDate(habit, day.date));
      const completedDays = weekDays.filter((day) =>
        progress.some(
          (p) => p.habitId === habit.id && p.date === day.dateStr && p.completed
        )
      ).length;

      return {
        habit,
        completedDays,
        scheduledDays: scheduledDays.length,
        percentage: scheduledDays.length > 0 ? Math.round((completedDays / scheduledDays.length) * 100) : 0,
        dailyStatus: weekDays.map((day) => ({
          ...day,
          completed: progress.some(
            (p) => p.habitId === habit.id && p.date === day.dateStr && p.completed
          ),
          scheduled: isHabitScheduledForDate(habit, day.date),
        })),
      };
    });

    return stats;
  }, [habits, progress, weekDays, isHabitScheduledForDate]);

  const overallStats = useMemo(() => {
    const totalPossible = weeklyStats.reduce((acc, s) => acc + s.scheduledDays, 0);
    const totalCompleted = weeklyStats.reduce((acc, s) => acc + s.completedDays, 0);
    const percentage = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

    const sortedByCompletion = [...weeklyStats].sort(
      (a, b) => b.percentage - a.percentage
    );

    return {
      totalCompleted,
      totalPossible,
      percentage,
      mostConsistent: sortedByCompletion[0],
      leastConsistent: sortedByCompletion[sortedByCompletion.length - 1],
      perfectDays: weekDays.filter((day) =>
        habits.every((habit) => {
          // A day is perfect if all scheduled habits are completed
          if (!isHabitScheduledForDate(habit, day.date)) return true;
          return progress.some(
            (p) => p.habitId === habit.id && p.date === day.dateStr && p.completed
          );
        })
      ).length,
    };
  }, [weeklyStats, weekDays, habits, progress, isHabitScheduledForDate]);

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <CommandPalette />

      <main className="container mx-auto px-4 py-6 space-y-6">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl md:text-3xl font-bold">Weekly Overview</h1>
          <p className="text-muted-foreground">
            {format(weekDays[0].date, "MMM d")} - {format(weekDays[6].date, "MMM d, yyyy")}
          </p>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Weekly Score</div>
                <div className="text-3xl font-bold text-primary">{overallStats.percentage}%</div>
                <Progress value={overallStats.percentage} className="h-2 mt-2" />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Completions</div>
                <div className="text-3xl font-bold">
                  {overallStats.totalCompleted}
                  <span className="text-lg text-muted-foreground">/{overallStats.totalPossible}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Perfect Days</div>
                <div className="text-3xl font-bold text-primary">{overallStats.perfectDays}</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Habits Tracked</div>
                <div className="text-3xl font-bold">{habits.length}</div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Best & Worst */}
        <div className="grid md:grid-cols-2 gap-4">
          {overallStats.mostConsistent && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
              <Card className="border-border border-l-4 border-l-primary">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    Most Consistent
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold">
                      {overallStats.mostConsistent.habit.title}
                    </span>
                    <HabitBadges 
                      difficulty={overallStats.mostConsistent.habit.difficulty}
                      priority={overallStats.mostConsistent.habit.priority}
                      compact
                    />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {overallStats.mostConsistent.completedDays}/{overallStats.mostConsistent.scheduledDays} scheduled days ({overallStats.mostConsistent.percentage}%)
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {overallStats.leastConsistent && weeklyStats.length > 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}>
              <Card className="border-border border-l-4 border-l-warning">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <TrendingDown className="w-4 h-4 text-warning" />
                    Needs Attention
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold">
                      {overallStats.leastConsistent.habit.title}
                    </span>
                    <HabitBadges 
                      difficulty={overallStats.leastConsistent.habit.difficulty}
                      priority={overallStats.leastConsistent.habit.priority}
                      compact
                    />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {overallStats.leastConsistent.completedDays}/{overallStats.leastConsistent.scheduledDays} scheduled days ({overallStats.leastConsistent.percentage}%)
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Heatmap */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <HeatmapCalendar habits={habits} progress={progress} weeks={8} />
        </motion.div>

        {/* Weekly Grid */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Habit Completion Grid</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left p-2 text-sm font-medium text-muted-foreground min-w-[150px]">
                        Habit
                      </th>
                      {weekDays.map((day) => (
                        <th
                          key={day.dateStr}
                          className={cn(
                            "p-2 text-center text-sm font-medium min-w-[50px]",
                            day.isToday && "bg-primary/10 rounded-lg"
                          )}
                        >
                          <div>{day.dayName}</div>
                          <div className="text-xs text-muted-foreground">{day.dayNumber}</div>
                        </th>
                      ))}
                      <th className="p-2 text-center text-sm font-medium text-muted-foreground">
                        Score
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {weeklyStats.map((stat) => (
                      <tr key={stat.habit.id} className="border-t border-border">
                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium truncate max-w-[100px]">
                              {stat.habit.title}
                            </span>
                            <HabitBadges 
                              difficulty={stat.habit.difficulty}
                              priority={stat.habit.priority}
                              compact
                            />
                          </div>
                        </td>
                        {stat.dailyStatus.map((day) => (
                          <td key={day.dateStr} className="p-2 text-center">
                            {day.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-primary mx-auto" />
                            ) : day.scheduled && (day.isPast || day.isToday) ? (
                              <XCircle className="w-5 h-5 text-destructive/30 mx-auto" />
                            ) : !day.scheduled ? (
                              <Minus className="w-5 h-5 text-muted-foreground/20 mx-auto" />
                            ) : (
                              <div className="w-5 h-5 border-2 border-dashed border-muted-foreground/20 rounded-full mx-auto" />
                            )}
                          </td>
                        ))}
                        <td className="p-2 text-center">
                          <span className={cn(
                            "font-medium",
                            stat.percentage >= 80 && "text-primary",
                            stat.percentage >= 50 && stat.percentage < 80 && "text-warning",
                            stat.percentage < 50 && "text-destructive"
                          )}>
                            {stat.percentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
};

export default Weekly;
