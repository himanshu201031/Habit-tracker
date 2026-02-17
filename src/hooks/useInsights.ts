import { useMemo } from "react";
import { Habit, DailyProgress, Insight } from "@/types/habits";
import { format, subDays, getDay, getHours, parseISO } from "date-fns";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function useInsights(habits: Habit[], progress: DailyProgress[]) {
  const insights = useMemo(() => {
    const generatedInsights: Insight[] = [];
    const today = new Date();
    
    // Analyze last 30 days
    const last30Days = Array.from({ length: 30 }, (_, i) => 
      format(subDays(today, i), "yyyy-MM-dd")
    );

    // 1. Find most consistent day
    const dayCompletions: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    const dayTotal: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    
    last30Days.forEach(dateStr => {
      const dayOfWeek = getDay(parseISO(dateStr));
      dayTotal[dayOfWeek]++;
      
      const allCompleted = habits.every(habit =>
        progress.some(p => p.habitId === habit.id && p.date === dateStr && p.completed)
      );
      
      if (allCompleted) {
        dayCompletions[dayOfWeek]++;
      }
    });

    let bestDay = 0;
    let bestRate = 0;
    Object.keys(dayCompletions).forEach(day => {
      const dayNum = parseInt(day);
      const rate = dayTotal[dayNum] > 0 ? dayCompletions[dayNum] / dayTotal[dayNum] : 0;
      if (rate > bestRate) {
        bestRate = rate;
        bestDay = dayNum;
      }
    });

    if (bestRate > 0.5) {
      generatedInsights.push({
        id: "consistent-day",
        type: "consistency",
        title: `Most Consistent on ${DAY_NAMES[bestDay]}s`,
        description: `You complete ${Math.round(bestRate * 100)}% of your habits on ${DAY_NAMES[bestDay]}s. Keep leveraging this momentum!`,
        icon: "TrendingUp",
        priority: 1,
      });
    }

    // 2. Find worst day for improvement suggestion
    let worstDay = 0;
    let worstRate = 1;
    Object.keys(dayCompletions).forEach(day => {
      const dayNum = parseInt(day);
      const rate = dayTotal[dayNum] > 0 ? dayCompletions[dayNum] / dayTotal[dayNum] : 1;
      if (rate < worstRate && dayTotal[dayNum] >= 2) {
        worstRate = rate;
        worstDay = dayNum;
      }
    });

    if (worstRate < 0.3 && bestRate - worstRate > 0.3) {
      generatedInsights.push({
        id: "weak-day",
        type: "tip",
        title: `${DAY_NAMES[worstDay]}s Need Attention`,
        description: `Your completion rate drops to ${Math.round(worstRate * 100)}% on ${DAY_NAMES[worstDay]}s. Try scheduling easier habits or setting reminders.`,
        icon: "AlertTriangle",
        priority: 2,
      });
    }

    // 3. Detect habit drops (habits not completed for 5+ days)
    habits.forEach(habit => {
      const recentCompletions = last30Days.slice(0, 7).filter(date =>
        progress.some(p => p.habitId === habit.id && p.date === date && p.completed)
      ).length;
      
      const olderCompletions = last30Days.slice(7, 14).filter(date =>
        progress.some(p => p.habitId === habit.id && p.date === date && p.completed)
      ).length;

      if (recentCompletions <= 1 && olderCompletions >= 4) {
        generatedInsights.push({
          id: `habit-drop-${habit.id}`,
          type: "habit_drop",
          title: `"${habit.title}" is Dropping`,
          description: `This habit went from ${olderCompletions}/7 to ${recentCompletions}/7 completions. Consider making it easier or re-evaluating its priority.`,
          icon: "TrendingDown",
          priority: 1,
        });
      }
    });

    // 4. Perfect week achievement
    const lastWeek = last30Days.slice(0, 7);
    const perfectDaysLastWeek = lastWeek.filter(date =>
      habits.every(habit =>
        progress.some(p => p.habitId === habit.id && p.date === date && p.completed)
      )
    ).length;

    if (perfectDaysLastWeek >= 5) {
      generatedInsights.push({
        id: "great-week",
        type: "achievement",
        title: "Amazing Week! 🎉",
        description: `You had ${perfectDaysLastWeek} perfect days in the last week. You're building strong momentum!`,
        icon: "Trophy",
        priority: 1,
      });
    }

    // 5. Study time pattern (if enough data)
    const totalStudyMinutes = progress.reduce((sum, p) => sum + (p.studyTimeMinutes || 0), 0);
    if (totalStudyMinutes > 60) {
      generatedInsights.push({
        id: "study-time",
        type: "time_pattern",
        title: `${Math.round(totalStudyMinutes / 60)} Hours Studied`,
        description: `You've logged ${Math.round(totalStudyMinutes / 60)} hours of focused study time. Great dedication!`,
        icon: "Clock",
        priority: 3,
      });
    }

    // 6. New user tip
    if (progress.length < 7) {
      generatedInsights.push({
        id: "getting-started",
        type: "tip",
        title: "Building Your Data",
        description: "Keep tracking for a week to unlock personalized insights about your patterns!",
        icon: "Lightbulb",
        priority: 4,
      });
    }

    // 7. Hard habit hero
    const hardHabits = habits.filter(h => h.difficulty === "hard");
    if (hardHabits.length > 0) {
      const hardCompletions = hardHabits.reduce((sum, habit) => {
        return sum + last30Days.filter(date =>
          progress.some(p => p.habitId === habit.id && p.date === date && p.completed)
        ).length;
      }, 0);
      
      const hardRate = hardCompletions / (hardHabits.length * 30);
      if (hardRate > 0.6) {
        generatedInsights.push({
          id: "hard-habit-hero",
          type: "achievement",
          title: "Hard Habit Hero 💪",
          description: `You complete your hard habits ${Math.round(hardRate * 100)}% of the time. That's exceptional discipline!`,
          icon: "Zap",
          priority: 2,
        });
      }
    }

    // Sort by priority
    return generatedInsights.sort((a, b) => a.priority - b.priority);
  }, [habits, progress]);

  return { insights };
}
