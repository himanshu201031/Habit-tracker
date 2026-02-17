import { useCallback, useMemo, useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { UserStreak, DailyProgress, Habit } from "@/types/habits";
import { format, subDays, differenceInDays, parseISO, startOfWeek } from "date-fns";

export function useStreaks(habits: Habit[], progress: DailyProgress[]) {
  const [streak, setStreak] = useLocalStorage<UserStreak>("userStreak", {
    currentStreak: 0,
    longestStreak: 0,
    lastCompletedDate: null,
    graceDaysUsedThisWeek: 0,
    lastGraceWeekStart: null,
  });

  // Reset grace days at the start of each week
  useEffect(() => {
    const currentWeekStart = format(startOfWeek(new Date()), "yyyy-MM-dd");
    if (streak.lastGraceWeekStart !== currentWeekStart) {
      setStreak(prev => ({
        ...prev,
        graceDaysUsedThisWeek: 0,
        lastGraceWeekStart: currentWeekStart,
      }));
    }
  }, [streak.lastGraceWeekStart, setStreak]);

  const checkAndUpdateStreak = useCallback(() => {
    if (habits.length === 0) return;

    const today = format(new Date(), "yyyy-MM-dd");
    const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");

    // Check if all habits are completed today
    const todayProgress = progress.filter((p) => p.date === today);
    const allCompletedToday = habits.every((habit) =>
      todayProgress.some((p) => p.habitId === habit.id && p.completed)
    );

    if (allCompletedToday) {
      setStreak((prev) => {
        if (prev.lastCompletedDate === today) {
          return prev; // Already updated today
        }

        let newCurrentStreak = 1;

        if (prev.lastCompletedDate === yesterday) {
          newCurrentStreak = prev.currentStreak + 1;
        } else if (prev.lastCompletedDate) {
          const daysDiff = differenceInDays(
            parseISO(today),
            parseISO(prev.lastCompletedDate)
          );
          if (daysDiff === 1) {
            newCurrentStreak = prev.currentStreak + 1;
          } else if (daysDiff === 2 && prev.graceDaysUsedThisWeek < 1) {
            // Grace day - missed one day but can recover
            newCurrentStreak = prev.currentStreak + 1;
            return {
              currentStreak: newCurrentStreak,
              longestStreak: Math.max(prev.longestStreak, newCurrentStreak),
              lastCompletedDate: today,
              graceDaysUsedThisWeek: prev.graceDaysUsedThisWeek + 1,
              lastGraceWeekStart: prev.lastGraceWeekStart,
            };
          }
        }

        return {
          ...prev,
          currentStreak: newCurrentStreak,
          longestStreak: Math.max(prev.longestStreak, newCurrentStreak),
          lastCompletedDate: today,
        };
      });
    }
  }, [habits, progress, setStreak]);

  // Check streak on mount and when progress changes
  useEffect(() => {
    checkAndUpdateStreak();
  }, [checkAndUpdateStreak]);

  // Check if streak should be reset (missed more than 1 day without grace)
  useEffect(() => {
    if (!streak.lastCompletedDate) return;

    const today = format(new Date(), "yyyy-MM-dd");
    const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");
    const twoDaysAgo = format(subDays(new Date(), 2), "yyyy-MM-dd");

    // Only reset if more than 2 days missed, or 2 days missed and grace already used
    if (
      streak.lastCompletedDate !== today &&
      streak.lastCompletedDate !== yesterday &&
      streak.currentStreak > 0
    ) {
      const daysSinceLast = differenceInDays(
        parseISO(today),
        parseISO(streak.lastCompletedDate)
      );
      
      // If more than 2 days, or 2 days and no grace available
      if (daysSinceLast > 2 || (daysSinceLast === 2 && streak.graceDaysUsedThisWeek >= 1)) {
        setStreak((prev) => ({
          ...prev,
          currentStreak: 0,
        }));
      }
    }
  }, [streak.lastCompletedDate, streak.currentStreak, streak.graceDaysUsedThisWeek, setStreak]);

  const getStreakForHabit = useCallback(
    (habitId: string): number => {
      let streakCount = 0;
      let currentDate = new Date();

      while (true) {
        const dateStr = format(currentDate, "yyyy-MM-dd");
        const dayProgress = progress.find(
          (p) => p.habitId === habitId && p.date === dateStr && p.completed
        );

        if (!dayProgress) break;
        streakCount++;
        currentDate = subDays(currentDate, 1);
      }

      return streakCount;
    },
    [progress]
  );

  const canUseGraceDay = useMemo(() => {
    return streak.graceDaysUsedThisWeek < 1;
  }, [streak.graceDaysUsedThisWeek]);

  return {
    streak,
    checkAndUpdateStreak,
    getStreakForHabit,
    canUseGraceDay,
  };
}
