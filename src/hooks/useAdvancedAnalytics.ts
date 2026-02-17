import { useMemo } from "react";
import { Habit, DailyProgress, DIFFICULTY_WEIGHTS, PRIORITY_WEIGHTS } from "@/types/habits";
import { format, subDays } from "date-fns";

export interface HabitTrend {
  habitId: string;
  trend: "improving" | "declining" | "stable";
  recentRate: number;
  previousRate: number;
  change: number;
}

export interface ConfidenceData {
  overall: number;
  breakdown: {
    consistency: number;
    difficulty: number;
    timeInvestment: number;
    streakBonus: number;
  };
  level: "not_ready" | "getting_there" | "ready" | "very_ready" | "interview_ready";
}

export function useAdvancedAnalytics(
  habits: Habit[],
  progress: DailyProgress[],
  currentStreak: number,
  totalStudyMinutes: number
) {
  // Trend detection for each habit
  const habitTrends = useMemo((): HabitTrend[] => {
    const today = new Date();
    
    // Recent 7 days
    const recentDays = Array.from({ length: 7 }, (_, i) =>
      format(subDays(today, i), "yyyy-MM-dd")
    );
    
    // Previous 7 days
    const previousDays = Array.from({ length: 7 }, (_, i) =>
      format(subDays(today, i + 7), "yyyy-MM-dd")
    );

    return habits.map((habit) => {
      const recentCompletions = recentDays.filter((date) =>
        progress.some((p) => p.habitId === habit.id && p.date === date && p.completed)
      ).length;
      
      const previousCompletions = previousDays.filter((date) =>
        progress.some((p) => p.habitId === habit.id && p.date === date && p.completed)
      ).length;

      const recentRate = recentCompletions / 7;
      const previousRate = previousCompletions / 7;
      const change = recentRate - previousRate;

      let trend: "improving" | "declining" | "stable" = "stable";
      if (change > 0.15) trend = "improving";
      else if (change < -0.15) trend = "declining";

      return {
        habitId: habit.id,
        trend,
        recentRate,
        previousRate,
        change,
      };
    });
  }, [habits, progress]);

  // Confidence score calculation
  const confidenceScore = useMemo((): ConfidenceData => {
    if (habits.length === 0) {
      return {
        overall: 0,
        breakdown: { consistency: 0, difficulty: 0, timeInvestment: 0, streakBonus: 0 },
        level: "not_ready",
      };
    }

    const today = new Date();
    const last30Days = Array.from({ length: 30 }, (_, i) =>
      format(subDays(today, i), "yyyy-MM-dd")
    );

    // 1. Consistency Score (0-25)
    const totalPossible = habits.length * 30;
    const totalCompleted = habits.reduce((sum, habit) => {
      return sum + last30Days.filter((date) =>
        progress.some((p) => p.habitId === habit.id && p.date === date && p.completed)
      ).length;
    }, 0);
    const consistency = Math.round((totalCompleted / totalPossible) * 25);

    // 2. Difficulty Score (0-25) - weighted by habit difficulty
    const totalDifficultyWeight = habits.reduce(
      (sum, h) => sum + DIFFICULTY_WEIGHTS[h.difficulty] * PRIORITY_WEIGHTS[h.priority],
      0
    );
    const completedDifficultyWeight = habits.reduce((sum, habit) => {
      const completedDays = last30Days.filter((date) =>
        progress.some((p) => p.habitId === habit.id && p.date === date && p.completed)
      ).length;
      const rate = completedDays / 30;
      return sum + rate * DIFFICULTY_WEIGHTS[habit.difficulty] * PRIORITY_WEIGHTS[habit.priority];
    }, 0);
    const difficulty = Math.round((completedDifficultyWeight / totalDifficultyWeight) * 25);

    // 3. Time Investment Score (0-25)
    const targetMinutes = 30 * 60 * 2; // 2 hours per day average over 30 days
    const timeInvestment = Math.min(25, Math.round((totalStudyMinutes / targetMinutes) * 25));

    // 4. Streak Bonus (0-25)
    let streakBonus = 0;
    if (currentStreak >= 30) streakBonus = 25;
    else if (currentStreak >= 21) streakBonus = 20;
    else if (currentStreak >= 14) streakBonus = 15;
    else if (currentStreak >= 7) streakBonus = 10;
    else if (currentStreak >= 3) streakBonus = 5;

    const overall = consistency + difficulty + timeInvestment + streakBonus;

    let level: ConfidenceData["level"] = "not_ready";
    if (overall >= 85) level = "interview_ready";
    else if (overall >= 70) level = "very_ready";
    else if (overall >= 50) level = "ready";
    else if (overall >= 25) level = "getting_there";

    return {
      overall,
      breakdown: { consistency, difficulty, timeInvestment, streakBonus },
      level,
    };
  }, [habits, progress, currentStreak, totalStudyMinutes]);

  // Behavioral patterns
  const behavioralPatterns = useMemo(() => {
    const today = new Date();
    const last30Days = Array.from({ length: 30 }, (_, i) => subDays(today, i));

    // Weekday vs Weekend performance
    const weekdayDays = last30Days.filter((d) => d.getDay() !== 0 && d.getDay() !== 6);
    const weekendDays = last30Days.filter((d) => d.getDay() === 0 || d.getDay() === 6);

    const weekdayCompletions = weekdayDays.reduce((sum, day) => {
      const dateStr = format(day, "yyyy-MM-dd");
      return sum + habits.filter((h) =>
        progress.some((p) => p.habitId === h.id && p.date === dateStr && p.completed)
      ).length;
    }, 0);

    const weekendCompletions = weekendDays.reduce((sum, day) => {
      const dateStr = format(day, "yyyy-MM-dd");
      return sum + habits.filter((h) =>
        progress.some((p) => p.habitId === h.id && p.date === dateStr && p.completed)
      ).length;
    }, 0);

    const weekdayRate = habits.length > 0 && weekdayDays.length > 0
      ? weekdayCompletions / (habits.length * weekdayDays.length)
      : 0;
    const weekendRate = habits.length > 0 && weekendDays.length > 0
      ? weekendCompletions / (habits.length * weekendDays.length)
      : 0;

    return {
      weekdayRate: Math.round(weekdayRate * 100),
      weekendRate: Math.round(weekendRate * 100),
      betterOnWeekdays: weekdayRate > weekendRate,
      difference: Math.abs(Math.round((weekdayRate - weekendRate) * 100)),
    };
  }, [habits, progress]);

  // Adaptive difficulty suggestions
  const adaptiveSuggestions = useMemo(() => {
    return habitTrends
      .filter((t) => t.recentRate >= 0.85 && t.trend === "improving")
      .map((t) => {
        const habit = habits.find((h) => h.id === t.habitId);
        if (!habit) return null;
        
        if (habit.difficulty === "easy") {
          return { habitId: habit.id, title: habit.title, suggestUpgrade: "medium" };
        } else if (habit.difficulty === "medium") {
          return { habitId: habit.id, title: habit.title, suggestUpgrade: "hard" };
        }
        return null;
      })
      .filter(Boolean);
  }, [habitTrends, habits]);

  return {
    habitTrends,
    confidenceScore,
    behavioralPatterns,
    adaptiveSuggestions,
  };
}
