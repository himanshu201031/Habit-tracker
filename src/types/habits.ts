export type HabitDifficulty = "easy" | "medium" | "hard";
export type HabitPriority = "low" | "medium" | "high";
export type HabitCategory = "coding" | "theory" | "practice" | "other";
export type ScheduleType = "daily" | "alternate" | "custom";

export interface HabitSchedule {
  type: ScheduleType;
  customDays?: number[]; // 0 = Sunday, 1 = Monday, etc.
}

export interface Habit {
  id: string;
  title: string;
  icon: string;
  color: string;
  isDefault: boolean;
  sortOrder: number;
  createdAt: string;
  // New fields
  difficulty: HabitDifficulty;
  priority: HabitPriority;
  category: HabitCategory;
  schedule: HabitSchedule;
}

export interface DailyProgress {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  notes: string;
  studyTimeMinutes: number;
}

export interface UserStreak {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  graceDaysUsedThisWeek: number;
  lastGraceWeekStart: string | null;
}

export interface UserProfile {
  name: string;
  totalPoints: number;
  level: number;
  avatarUrl: string | null;
}

export interface Achievement {
  id: string;
  badgeType: string;
  badgeName: string;
  description: string;
  earnedAt: string | null;
  icon: string;
  requirement: number;
}

export interface Goal {
  id: string;
  habitId: string | null;
  type: "weekly" | "monthly";
  target: number;
  current: number;
  startDate: string;
  endDate: string;
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  points: number;
  completed: boolean;
  date: string;
}

export interface TimerSession {
  id: string;
  habitId: string | null;
  duration: number;
  completedAt: string;
}

// Insight types for smart analytics
export interface Insight {
  id: string;
  type: "consistency" | "time_pattern" | "habit_drop" | "achievement" | "tip";
  title: string;
  description: string;
  icon: string;
  priority: number;
}

// Weight mappings for scoring
export const DIFFICULTY_WEIGHTS: Record<HabitDifficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};

export const PRIORITY_WEIGHTS: Record<HabitPriority, number> = {
  low: 1,
  medium: 1.5,
  high: 2,
};
