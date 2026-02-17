import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import {
  Habit,
  DailyProgress,
  HabitDifficulty,
  HabitPriority,
  HabitCategory,
  HabitSchedule,
  DIFFICULTY_WEIGHTS,
  PRIORITY_WEIGHTS
} from "@/types/habits";
import { format, getDay } from "date-fns";

const DEFAULT_HABITS: Omit<Habit, "id" | "createdAt">[] = [
  {
    title: "DSA Practice",
    icon: "Code2",
    color: "primary",
    isDefault: true,
    sortOrder: 0,
    difficulty: "hard",
    priority: "high",
    category: "coding",
    schedule: { type: "daily" }
  },
  {
    title: "Aptitude Practice",
    icon: "Brain",
    color: "secondary",
    isDefault: true,
    sortOrder: 1,
    difficulty: "medium",
    priority: "medium",
    category: "practice",
    schedule: { type: "daily" }
  },
  {
    title: "Project Development",
    icon: "Folder",
    color: "warning",
    isDefault: true,
    sortOrder: 2,
    difficulty: "hard",
    priority: "high",
    category: "coding",
    schedule: { type: "alternate" }
  },
  {
    title: "Interview Preparation",
    icon: "Users",
    color: "primary",
    isDefault: true,
    sortOrder: 3,
    difficulty: "medium",
    priority: "high",
    category: "practice",
    schedule: { type: "daily" }
  },
  {
    title: "Learning New Skills",
    icon: "Lightbulb",
    color: "secondary",
    isDefault: true,
    sortOrder: 4,
    difficulty: "easy",
    priority: "medium",
    category: "theory",
    schedule: { type: "custom", customDays: [1, 3, 5] } // Mon, Wed, Fri
  },
  {
    title: "Core Subjects",
    icon: "BookOpen",
    color: "warning",
    isDefault: true,
    sortOrder: 5,
    difficulty: "hard",
    priority: "high",
    category: "theory",
    schedule: { type: "daily" }
  },
];

const generateId = () => Math.random().toString(36).substring(2, 9);

const getInitialHabits = (): Habit[] => {
  return DEFAULT_HABITS.map((h) => ({
    ...h,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }));
};

// Check if habit is scheduled for a given date
const isHabitScheduledForDate = (habit: Habit, date: Date): boolean => {
  const dayOfWeek = getDay(date); // 0 = Sunday, 1 = Monday, etc.

  switch (habit.schedule.type) {
    case "daily":
      return true;
    case "alternate": {
      // Check if day number is even (simple alternate logic)
      const dayNum = Math.floor(date.getTime() / (1000 * 60 * 60 * 24));
      return dayNum % 2 === 0;
    }
    case "custom":
      return habit.schedule.customDays?.includes(dayOfWeek) ?? false;
    default:
      return true;
  }
};

// Calculate habit weight
const getHabitWeight = (habit: Habit): number => {
  return DIFFICULTY_WEIGHTS[habit.difficulty] * PRIORITY_WEIGHTS[habit.priority];
};

export function useHabits() {
  const [habits, setHabits] = useLocalStorage<Habit[]>("habits", getInitialHabits());
  const [progress, setProgress] = useLocalStorage<DailyProgress[]>("dailyProgress", []);

  // Get habits scheduled for today
  const todaysHabits = useMemo(() => {
    const today = new Date();
    return habits.filter(habit => isHabitScheduledForDate(habit, today));
  }, [habits]);

  // Filter habits by category
  const getHabitsByCategory = useCallback((category: HabitCategory | "all") => {
    if (category === "all") return habits;
    return habits.filter(h => h.category === category);
  }, [habits]);

  const addHabit = useCallback((
    title: string,
    icon = "CheckCircle2",
    color = "primary",
    difficulty: HabitDifficulty = "medium",
    priority: HabitPriority = "medium",
    category: HabitCategory = "other",
    schedule: HabitSchedule = { type: "daily" }
  ) => {
    const newHabit: Habit = {
      id: generateId(),
      title,
      icon,
      color,
      isDefault: false,
      sortOrder: habits.length,
      createdAt: new Date().toISOString(),
      difficulty,
      priority,
      category,
      schedule,
    };
    setHabits((prev) => [...prev, newHabit]);
    return newHabit;
  }, [habits.length, setHabits]);

  const updateHabit = useCallback((id: string, updates: Partial<Habit>) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...updates } : h)));
  }, [setHabits]);

  const deleteHabit = useCallback((id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setProgress((prev) => prev.filter((p) => p.habitId !== id));
  }, [setHabits, setProgress]);

  const getTodayProgress = useCallback((habitId: string): DailyProgress | undefined => {
    const today = format(new Date(), "yyyy-MM-dd");
    return progress.find((p) => p.habitId === habitId && p.date === today);
  }, [progress]);

  // Optimistic UI update for toggling
  const toggleHabit = useCallback((habitId: string) => {
    const today = format(new Date(), "yyyy-MM-dd");
    const existing = progress.find((p) => p.habitId === habitId && p.date === today);

    if (existing) {
      setProgress((prev) =>
        prev.map((p) =>
          p.id === existing.id ? { ...p, completed: !p.completed } : p
        )
      );
    } else {
      setProgress((prev) => [
        ...prev,
        {
          id: generateId(),
          habitId,
          date: today,
          completed: true,
          notes: "",
          studyTimeMinutes: 0,
        },
      ]);
    }
  }, [progress, setProgress]);

  const updateNotes = useCallback((habitId: string, notes: string) => {
    const today = format(new Date(), "yyyy-MM-dd");
    const existing = progress.find((p) => p.habitId === habitId && p.date === today);

    if (existing) {
      setProgress((prev) =>
        prev.map((p) => (p.id === existing.id ? { ...p, notes } : p))
      );
    } else {
      setProgress((prev) => [
        ...prev,
        {
          id: generateId(),
          habitId,
          date: today,
          completed: false,
          notes,
          studyTimeMinutes: 0,
        },
      ]);
    }
  }, [progress, setProgress]);

  const addStudyTime = useCallback((habitId: string, minutes: number) => {
    const today = format(new Date(), "yyyy-MM-dd");
    const existing = progress.find((p) => p.habitId === habitId && p.date === today);

    if (existing) {
      setProgress((prev) =>
        prev.map((p) =>
          p.id === existing.id
            ? { ...p, studyTimeMinutes: p.studyTimeMinutes + minutes }
            : p
        )
      );
    } else {
      setProgress((prev) => [
        ...prev,
        {
          id: generateId(),
          habitId,
          date: today,
          completed: false,
          notes: "",
          studyTimeMinutes: minutes,
        },
      ]);
    }
  }, [progress, setProgress]);

  const getProgressForDate = useCallback((date: string): DailyProgress[] => {
    return progress.filter((p) => p.date === date);
  }, [progress]);

  const todayProgress = useMemo(() => {
    const today = format(new Date(), "yyyy-MM-dd");
    return progress.filter((p) => p.date === today);
  }, [progress]);

  const todayCompleted = useMemo(() => {
    return todayProgress.filter((p) => p.completed).length;
  }, [todayProgress]);

  // WEIGHTED Productivity Score
  const productivityScore = useMemo(() => {
    if (todaysHabits.length === 0) return 0;

    const totalWeight = todaysHabits.reduce((sum, habit) => sum + getHabitWeight(habit), 0);

    const completedWeight = todaysHabits.reduce((sum, habit) => {
      const isCompleted = todayProgress.some(p => p.habitId === habit.id && p.completed);
      return sum + (isCompleted ? getHabitWeight(habit) : 0);
    }, 0);

    return Math.round((completedWeight / totalWeight) * 100);
  }, [todaysHabits, todayProgress]);

  // Simple (non-weighted) completion count for today
  const todaysCompletedCount = useMemo(() => {
    return todaysHabits.filter(habit =>
      todayProgress.some(p => p.habitId === habit.id && p.completed)
    ).length;
  }, [todaysHabits, todayProgress]);

  const resetHabits = useCallback(() => {
    setHabits(getInitialHabits());
    setProgress([]);
  }, [setHabits, setProgress]);

  return {
    habits,
    todaysHabits,
    progress,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabit,
    updateNotes,
    addStudyTime,
    getTodayProgress,
    getProgressForDate,
    getHabitsByCategory,
    todayProgress,
    todayCompleted,
    todaysCompletedCount,
    productivityScore,
    resetHabits,
    isHabitScheduledForDate,
    getHabitWeight,
  };
}
