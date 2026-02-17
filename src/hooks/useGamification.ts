import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { UserProfile, Achievement, DailyChallenge } from "@/types/habits";
import { format } from "date-fns";

const ACHIEVEMENTS: Omit<Achievement, "earnedAt">[] = [
  { id: "first_habit", badgeType: "first_habit", badgeName: "First Step", description: "Complete your first habit", icon: "Star", requirement: 1 },
  { id: "streak_3", badgeType: "streak_3", badgeName: "Getting Started", description: "Maintain a 3-day streak", icon: "Flame", requirement: 3 },
  { id: "streak_7", badgeType: "streak_7", badgeName: "Week Warrior", description: "Maintain a 7-day streak", icon: "Flame", requirement: 7 },
  { id: "streak_14", badgeType: "streak_14", badgeName: "Fortnight Fighter", description: "Maintain a 14-day streak", icon: "Flame", requirement: 14 },
  { id: "streak_30", badgeType: "streak_30", badgeName: "Monthly Master", description: "Maintain a 30-day streak", icon: "Flame", requirement: 30 },
  { id: "perfect_day", badgeType: "perfect_day", badgeName: "Perfect Day", description: "Complete all habits in a day", icon: "CheckCircle2", requirement: 1 },
  { id: "perfect_week", badgeType: "perfect_week", badgeName: "Perfect Week", description: "7 perfect days in a row", icon: "Trophy", requirement: 7 },
  { id: "points_100", badgeType: "points_100", badgeName: "Century Club", description: "Earn 100 points", icon: "Zap", requirement: 100 },
  { id: "points_500", badgeType: "points_500", badgeName: "High Achiever", description: "Earn 500 points", icon: "Zap", requirement: 500 },
  { id: "points_1000", badgeType: "points_1000", badgeName: "Legend", description: "Earn 1000 points", icon: "Crown", requirement: 1000 },
];

const DAILY_CHALLENGES_POOL = [
  { title: "Early Bird", description: "Complete 3 habits before noon", points: 15 },
  { title: "Power Hour", description: "Complete 25 minutes of focused study", points: 20 },
  { title: "All-Rounder", description: "Complete all habits today", points: 25 },
  { title: "Note Taker", description: "Add notes to at least 3 habits", points: 10 },
  { title: "Double Down", description: "Spend 50 minutes on any single habit", points: 20 },
  { title: "Quick Start", description: "Complete your first habit within 30 minutes of starting", points: 10 },
  { title: "Consistency King", description: "Maintain your streak for another day", points: 15 },
  { title: "Deep Focus", description: "Complete a 45-minute study session", points: 25 },
];

const POINTS_PER_HABIT = 10;
const POINTS_PER_STREAK_DAY = 5;
const XP_PER_LEVEL = 100;

export function useGamification() {
  const [profile, setProfile] = useLocalStorage<UserProfile>("userProfile", {
    name: "User",
    totalPoints: 0,
    level: 1,
    avatarUrl: null,
  });

  const [earnedAchievements, setEarnedAchievements] = useLocalStorage<Achievement[]>(
    "achievements",
    []
  );

  const [dailyChallenge, setDailyChallenge] = useLocalStorage<DailyChallenge | null>(
    "dailyChallenge",
    null
  );

  const addPoints = useCallback((points: number) => {
    setProfile((prev) => {
      const newPoints = prev.totalPoints + points;
      const newLevel = Math.floor(newPoints / XP_PER_LEVEL) + 1;
      return {
        ...prev,
        totalPoints: newPoints,
        level: newLevel,
      };
    });
  }, [setProfile]);

  const checkAchievements = useCallback(
    (currentStreak: number, perfectDays: number, totalHabitsCompleted: number) => {
      const newlyEarned: Achievement[] = [];

      ACHIEVEMENTS.forEach((achievement) => {
        const alreadyEarned = earnedAchievements.some(
          (a) => a.badgeType === achievement.badgeType
        );

        if (alreadyEarned) return;

        let earned = false;

        switch (achievement.badgeType) {
          case "first_habit":
            earned = totalHabitsCompleted >= 1;
            break;
          case "streak_3":
            earned = currentStreak >= 3;
            break;
          case "streak_7":
            earned = currentStreak >= 7;
            break;
          case "streak_14":
            earned = currentStreak >= 14;
            break;
          case "streak_30":
            earned = currentStreak >= 30;
            break;
          case "perfect_day":
            earned = perfectDays >= 1;
            break;
          case "perfect_week":
            earned = perfectDays >= 7;
            break;
          case "points_100":
            earned = profile.totalPoints >= 100;
            break;
          case "points_500":
            earned = profile.totalPoints >= 500;
            break;
          case "points_1000":
            earned = profile.totalPoints >= 1000;
            break;
        }

        if (earned) {
          newlyEarned.push({
            ...achievement,
            earnedAt: new Date().toISOString(),
          });
        }
      });

      if (newlyEarned.length > 0) {
        setEarnedAchievements((prev) => [...prev, ...newlyEarned]);
        // Award bonus points for achievements
        newlyEarned.forEach(() => addPoints(25));
      }

      return newlyEarned;
    },
    [earnedAchievements, profile.totalPoints, setEarnedAchievements, addPoints]
  );

  const generateDailyChallenge = useCallback(() => {
    const today = format(new Date(), "yyyy-MM-dd");

    if (dailyChallenge && dailyChallenge.date === today) {
      return dailyChallenge;
    }

    const randomChallenge =
      DAILY_CHALLENGES_POOL[Math.floor(Math.random() * DAILY_CHALLENGES_POOL.length)];

    const newChallenge: DailyChallenge = {
      id: Math.random().toString(36).substring(2, 9),
      ...randomChallenge,
      completed: false,
      date: today,
    };

    setDailyChallenge(newChallenge);
    return newChallenge;
  }, [dailyChallenge, setDailyChallenge]);

  const completeDailyChallenge = useCallback(() => {
    if (dailyChallenge && !dailyChallenge.completed) {
      setDailyChallenge({ ...dailyChallenge, completed: true });
      addPoints(dailyChallenge.points);
    }
  }, [dailyChallenge, setDailyChallenge, addPoints]);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  }, [setProfile]);

  const allAchievements = useMemo(() => {
    return ACHIEVEMENTS.map((a) => {
      const earned = earnedAchievements.find((e) => e.badgeType === a.badgeType);
      return {
        ...a,
        earnedAt: earned?.earnedAt || null,
      };
    });
  }, [earnedAchievements]);

  const pointsToNextLevel = useMemo(() => {
    return XP_PER_LEVEL - (profile.totalPoints % XP_PER_LEVEL);
  }, [profile.totalPoints]);

  return {
    profile,
    updateProfile,
    addPoints,
    earnedAchievements,
    allAchievements,
    checkAchievements,
    dailyChallenge,
    generateDailyChallenge,
    completeDailyChallenge,
    pointsToNextLevel,
    POINTS_PER_HABIT,
    POINTS_PER_STREAK_DAY,
  };
}
