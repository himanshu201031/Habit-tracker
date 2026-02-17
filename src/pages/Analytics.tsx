import { useMemo } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HeatmapCalendar } from "@/components/habits/HeatmapCalendar";
import { InsightCards } from "@/components/habits/InsightCards";
import { ConfidenceScoreCard } from "@/components/habits/ConfidenceScoreCard";
import { TrendBadge } from "@/components/habits/TrendBadge";
import { CommandPalette } from "@/components/CommandPalette";
import { useHabits } from "@/hooks/useHabits";
import { useStreaks } from "@/hooks/useStreaks";
import { useGamification } from "@/hooks/useGamification";
import { useTimer } from "@/hooks/useTimer";
import { useInsights } from "@/hooks/useInsights";
import { useAdvancedAnalytics } from "@/hooks/useAdvancedAnalytics";
import {
  format,
  subDays,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  parseISO
} from "date-fns";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { TrendingUp, Clock, Target, Trophy, Sparkles, Calendar, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const COLORS = [
  "hsl(82, 85%, 55%)",
  "hsl(270, 50%, 65%)",
  "hsl(25, 95%, 55%)",
  "hsl(190, 80%, 50%)",
  "hsl(340, 75%, 55%)",
  "hsl(142, 71%, 45%)",
];

const Analytics = () => {
  const { habits, progress } = useHabits();
  const { streak } = useStreaks(habits, progress);
  const { profile } = useGamification();
  const { sessions, getTotalStudyTime } = useTimer();
  const { insights } = useInsights(habits, progress);
  const { habitTrends, confidenceScore, behavioralPatterns, adaptiveSuggestions } = useAdvancedAnalytics(
    habits,
    progress,
    streak.currentStreak,
    getTotalStudyTime()
  );

  // Last 30 days productivity trend
  const productivityTrend = useMemo(() => {
    const days = Array.from({ length: 30 }, (_, i) => {
      const date = subDays(new Date(), 29 - i);
      const dateStr = format(date, "yyyy-MM-dd");
      const dayProgress = progress.filter((p) => p.date === dateStr);
      const completed = dayProgress.filter((p) => p.completed).length;
      const score = habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0;

      return {
        date: format(date, "MMM d"),
        score,
        completed,
      };
    });

    return days;
  }, [habits, progress]);

  // Habit completion rates with trends
  const habitCompletionRates = useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) =>
      format(subDays(new Date(), i), "yyyy-MM-dd")
    );

    return habits.map((habit, index) => {
      const completions = progress.filter(
        (p) =>
          p.habitId === habit.id &&
          p.completed &&
          last30Days.includes(p.date)
      ).length;

      const trend = habitTrends.find(t => t.habitId === habit.id);

      return {
        name: habit.title.length > 15 ? habit.title.substring(0, 15) + "..." : habit.title,
        fullName: habit.title,
        completions,
        rate: Math.round((completions / 30) * 100),
        color: COLORS[index % COLORS.length],
        difficulty: habit.difficulty,
        trend,
      };
    });
  }, [habits, progress, habitTrends]);

  // Study time by habit
  const studyTimeByHabit = useMemo(() => {
    return habits.map((habit, index) => {
      const time = sessions
        .filter((s) => s.habitId === habit.id)
        .reduce((acc, s) => acc + s.duration, 0);

      return {
        name: habit.title.length > 12 ? habit.title.substring(0, 12) + "..." : habit.title,
        fullName: habit.title,
        minutes: time,
        hours: Math.round(time / 60 * 10) / 10,
        color: COLORS[index % COLORS.length],
      };
    }).filter((h) => h.minutes > 0);
  }, [habits, sessions]);

  // Monthly summary
  const monthlySummary = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: now });

    const totalPossible = habits.length * daysInMonth.length;
    const totalCompleted = progress.filter((p) => {
      const pDate = parseISO(p.date);
      return p.completed && pDate >= monthStart && pDate <= now;
    }).length;

    const perfectDays = daysInMonth.filter((day) => {
      const dateStr = format(day, "yyyy-MM-dd");
      return habits.every((habit) =>
        progress.some(
          (p) => p.habitId === habit.id && p.date === dateStr && p.completed
        )
      );
    }).length;

    return {
      percentage: totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0,
      totalCompleted,
      perfectDays,
      daysTracked: daysInMonth.length,
    };
  }, [habits, progress]);

  const totalStudyTime = getTotalStudyTime();

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <CommandPalette />

      <main className="container mx-auto px-4 py-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl md:text-3xl font-bold">Analytics</h1>
          <p className="text-muted-foreground">
            {format(new Date(), "MMMM yyyy")} Performance
          </p>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <TrendingUp className="w-4 h-4" />
                  Monthly Score
                </div>
                <div className="text-3xl font-bold text-primary">
                  {monthlySummary.percentage}%
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Target className="w-4 h-4" />
                  Perfect Days
                </div>
                <div className="text-3xl font-bold">{monthlySummary.perfectDays}</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Clock className="w-4 h-4" />
                  Study Time
                </div>
                <div className="text-3xl font-bold">
                  {Math.round(totalStudyTime / 60)}
                  <span className="text-lg text-muted-foreground">h</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Trophy className="w-4 h-4" />
                  Level
                </div>
                <div className="text-3xl font-bold text-secondary">
                  {profile.level}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Confidence Score + Behavioral Patterns */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <ConfidenceScoreCard data={confidenceScore} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <Card className="border-border h-full">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="w-5 h-5 text-secondary" />
                  Behavioral Patterns
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <p className="text-sm text-muted-foreground mb-1">Weekdays</p>
                    <p className={cn(
                      "text-2xl font-bold",
                      behavioralPatterns.betterOnWeekdays ? "text-primary" : "text-muted-foreground"
                    )}>
                      {behavioralPatterns.weekdayRate}%
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/30 text-center">
                    <p className="text-sm text-muted-foreground mb-1">Weekends</p>
                    <p className={cn(
                      "text-2xl font-bold",
                      !behavioralPatterns.betterOnWeekdays ? "text-primary" : "text-muted-foreground"
                    )}>
                      {behavioralPatterns.weekendRate}%
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg border border-border">
                  <div className="flex items-center gap-2">
                    {behavioralPatterns.betterOnWeekdays ? (
                      <ArrowUpRight className="w-4 h-4 text-primary" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-warning" />
                    )}
                    <span className="text-sm">
                      You're <strong>{behavioralPatterns.difference}%</strong> more consistent on{" "}
                      <strong>{behavioralPatterns.betterOnWeekdays ? "weekdays" : "weekends"}</strong>
                    </span>
                  </div>
                </div>

                {/* Adaptive Suggestions */}
                {adaptiveSuggestions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">💡 Suggestions</p>
                    {adaptiveSuggestions.map((suggestion: { habitId: string, title: string, suggestUpgrade: string }) => (
                      <div
                        key={suggestion.habitId}
                        className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-sm"
                      >
                        Consider increasing <strong>"{suggestion.title}"</strong> to{" "}
                        <Badge variant="outline" className="ml-1">
                          {suggestion.suggestUpgrade}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Heatmap Calendar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <HeatmapCalendar habits={habits} progress={progress} weeks={16} />
        </motion.div>

        {/* Smart Insights */}
        {insights.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
            <InsightCards insights={insights} maxItems={6} />
          </motion.div>
        )}

        {/* Productivity Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="border-border">
            <CardHeader>
              <CardTitle>30-Day Productivity Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={productivityTrend}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(82, 85%, 55%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(82, 85%, 55%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="date"
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 12 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 12 }}
                      domain={[0, 100]}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="hsl(82, 85%, 55%)"
                      strokeWidth={2}
                      fill="url(#colorScore)"
                      name="Productivity %"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Charts Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Habit Completion Rates with Trends */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Habit Completion Rates (30 days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {habitCompletionRates.map((habit, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{habit.name}</span>
                          <Badge variant="outline" className="text-[10px]">
                            {habit.difficulty}
                          </Badge>
                          {habit.trend && <TrendBadge trend={habit.trend} compact />}
                        </div>
                        <span className="text-sm font-bold">{habit.rate}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: habit.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${habit.rate}%` }}
                          transition={{ duration: 0.8, delay: index * 0.1 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Study Time Distribution */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Study Time Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  {studyTimeByHabit.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={studyTimeByHabit}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="minutes"
                          label={({ name, hours }) => `${name} (${hours}h)`}
                          labelLine={false}
                        >
                          {studyTimeByHabit.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                          formatter={(value) => [`${value} minutes`, "Study Time"]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <Clock className="w-10 h-10 mx-auto mb-2 opacity-50" />
                        <p>No study sessions recorded yet</p>
                        <p className="text-sm">Use the timer to track your study time</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
