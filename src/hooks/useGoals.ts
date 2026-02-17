import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { Goal, DailyProgress, Habit } from "@/types/habits";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns";

export function useGoals(habits: Habit[], progress: DailyProgress[]) {
  const [goals, setGoals] = useLocalStorage<Goal[]>("goals", []);

  const addGoal = useCallback((
    habitId: string | null,
    type: "weekly" | "monthly",
    target: number
  ) => {
    const now = new Date();
    const startDate = type === "weekly" 
      ? format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd")
      : format(startOfMonth(now), "yyyy-MM-dd");
    const endDate = type === "weekly"
      ? format(endOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd")
      : format(endOfMonth(now), "yyyy-MM-dd");

    const newGoal: Goal = {
      id: Math.random().toString(36).substring(2, 9),
      habitId,
      type,
      target,
      current: 0,
      startDate,
      endDate,
    };

    setGoals((prev) => [...prev, newGoal]);
    return newGoal;
  }, [setGoals]);

  const updateGoal = useCallback((id: string, updates: Partial<Goal>) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...updates } : g)));
  }, [setGoals]);

  const deleteGoal = useCallback((id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, [setGoals]);

  const calculateGoalProgress = useCallback((goal: Goal): number => {
    const relevantProgress = progress.filter((p) => {
      const progressDate = parseISO(p.date);
      const inRange = isWithinInterval(progressDate, {
        start: parseISO(goal.startDate),
        end: parseISO(goal.endDate),
      });

      if (!inRange) return false;
      if (goal.habitId && p.habitId !== goal.habitId) return false;
      return p.completed;
    });

    return relevantProgress.length;
  }, [progress]);

  const goalsWithProgress = useMemo(() => {
    return goals.map((goal) => ({
      ...goal,
      current: calculateGoalProgress(goal),
      habit: goal.habitId ? habits.find((h) => h.id === goal.habitId) : null,
      percentComplete: Math.min(
        100,
        Math.round((calculateGoalProgress(goal) / goal.target) * 100)
      ),
      isComplete: calculateGoalProgress(goal) >= goal.target,
    }));
  }, [goals, calculateGoalProgress, habits]);

  const activeGoals = useMemo(() => {
    const today = new Date();
    return goalsWithProgress.filter((g) => {
      const endDate = parseISO(g.endDate);
      return endDate >= today;
    });
  }, [goalsWithProgress]);

  return {
    goals: goalsWithProgress,
    activeGoals,
    addGoal,
    updateGoal,
    deleteGoal,
  };
}
