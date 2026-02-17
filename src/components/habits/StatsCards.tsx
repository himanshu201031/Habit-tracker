import { memo, useMemo } from "react";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Flame, Target, Trophy, Zap, TrendingUp, Star } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatsCardsProps {
  productivityScore: number;
  completedCount: number;
  totalCount: number;
  currentStreak: number;
  longestStreak: number;
  totalPoints: number;
  level: number;
}

// Level titles based on level number
const getLevelTitle = (level: number): string => {
  if (level >= 50) return "Legend";
  if (level >= 40) return "Master";
  if (level >= 30) return "Expert";
  if (level >= 20) return "Pro";
  if (level >= 10) return "Skilled";
  if (level >= 5) return "Apprentice";
  return "Beginner";
};

// Points needed for next level
const getPointsForNextLevel = (level: number): number => {
  return level * 100;
};

// Get motivational message based on score
const getScoreMessage = (score: number, completed: number, total: number): string => {
  if (total === 0) return "Add habits to get started!";
  if (score === 100) return "Perfect day! 🎉";
  if (score >= 80) return "Almost there!";
  if (score >= 50) return "Great progress!";
  if (completed > 0) return "Keep pushing!";
  return "Let's get started!";
};

// Get streak message
const getStreakMessage = (current: number, longest: number): string => {
  if (current === 0) return "Start your streak today!";
  if (current === longest && current > 1) return "New record! 🔥";
  if (current >= 30) return "Incredible consistency!";
  if (current >= 7) return "One week strong!";
  if (current >= 3) return "Building momentum!";
  return `Best: ${longest} days`;
};

export const StatsCards = memo(function StatsCards({
  productivityScore,
  completedCount,
  totalCount,
  currentStreak,
  longestStreak,
  totalPoints,
  level,
}: StatsCardsProps) {
  const levelTitle = useMemo(() => getLevelTitle(level), [level]);
  const pointsForNext = useMemo(() => getPointsForNextLevel(level), [level]);
  const levelProgress = useMemo(() => {
    const prevLevelPoints = getPointsForNextLevel(level - 1);
    const pointsInLevel = totalPoints - (level > 1 ? prevLevelPoints : 0);
    const pointsNeeded = pointsForNext - (level > 1 ? prevLevelPoints : 0);
    return Math.min(100, Math.round((pointsInLevel / pointsNeeded) * 100));
  }, [totalPoints, level, pointsForNext]);

  const scoreMessage = useMemo(
    () => getScoreMessage(productivityScore, completedCount, totalCount),
    [productivityScore, completedCount, totalCount]
  );

  const streakMessage = useMemo(
    () => getStreakMessage(currentStreak, longestStreak),
    [currentStreak, longestStreak]
  );

  const isNewRecord = currentStreak === longestStreak && currentStreak > 1;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Productivity Score */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className={cn(
          "border-border bg-card relative overflow-hidden h-full",
          productivityScore === 100 && "border-primary/50 bg-primary/5"
        )}>
          {productivityScore === 100 && (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent" />
          )}
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">Today's Score</span>
              <motion.div 
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  productivityScore >= 80 ? "bg-primary/20" : "bg-muted"
                )}
                animate={productivityScore === 100 ? { 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                } : {}}
                transition={{ duration: 0.5, repeat: productivityScore === 100 ? Infinity : 0, repeatDelay: 2 }}
              >
                <Target className={cn(
                  "w-5 h-5",
                  productivityScore >= 80 ? "text-primary" : "text-muted-foreground"
                )} />
              </motion.div>
            </div>
            
            <div className="flex items-baseline gap-1">
              <motion.span 
                className={cn(
                  "text-3xl font-bold tabular-nums",
                  productivityScore >= 80 ? "text-primary" : 
                  productivityScore >= 50 ? "text-warning" : "text-foreground"
                )}
                key={productivityScore}
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {productivityScore}
              </motion.span>
              <span className="text-lg font-bold text-muted-foreground">%</span>
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{completedCount}/{totalCount} habits</span>
                <span className={cn(
                  "font-medium",
                  productivityScore === 100 ? "text-primary" : "text-muted-foreground"
                )}>
                  {scoreMessage}
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className={cn(
                    "h-full rounded-full",
                    productivityScore >= 80 ? "bg-primary" : 
                    productivityScore >= 50 ? "bg-warning" : "bg-muted-foreground"
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: `${productivityScore}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Current Streak */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Card className={cn(
          "border-border bg-card relative overflow-hidden h-full",
          isNewRecord && "border-warning/50 bg-warning/5"
        )}>
          {currentStreak >= 7 && (
            <div className="absolute inset-0 bg-gradient-to-br from-warning/10 to-transparent" />
          )}
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">Streak</span>
              <motion.div 
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  currentStreak > 0 ? "bg-warning/20" : "bg-muted"
                )}
                animate={currentStreak >= 7 ? { 
                  scale: [1, 1.1, 1],
                } : {}}
                transition={{ duration: 1, repeat: currentStreak >= 7 ? Infinity : 0, repeatDelay: 1 }}
              >
                <Flame className={cn(
                  "w-5 h-5",
                  currentStreak > 0 ? "text-warning" : "text-muted-foreground"
                )} />
              </motion.div>
            </div>

            <div className="flex items-baseline gap-1.5">
              <motion.span 
                className={cn(
                  "text-3xl font-bold tabular-nums",
                  currentStreak > 0 ? "text-warning" : "text-foreground"
                )}
                key={currentStreak}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {currentStreak}
              </motion.span>
              <span className="text-sm font-medium text-muted-foreground">days</span>
            </div>

            <div className="mt-3">
              <div className="flex items-center gap-1.5 text-xs">
                {isNewRecord && <Star className="w-3 h-3 text-warning fill-warning" />}
                <span className={cn(
                  isNewRecord ? "text-warning font-medium" : "text-muted-foreground"
                )}>
                  {streakMessage}
                </span>
              </div>
              {longestStreak > 0 && !isNewRecord && (
                <div className="mt-1.5 h-1.5 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-warning/60"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (currentStreak / longestStreak) * 100)}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Level */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="border-border bg-card relative overflow-hidden h-full">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">Level</span>
              <motion.div 
                className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center"
                whileHover={{ rotate: 15 }}
              >
                <Trophy className="w-5 h-5 text-secondary" />
              </motion.div>
            </div>

            <div className="flex items-baseline gap-2">
              <motion.span 
                className="text-3xl font-bold text-secondary tabular-nums"
                key={level}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {level}
              </motion.span>
              <span className="text-sm font-medium text-secondary/80">{levelTitle}</span>
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Next level</span>
                <span className="text-secondary font-medium">{levelProgress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-secondary"
                  initial={{ width: 0 }}
                  animate={{ width: `${levelProgress}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Points */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <Card className="border-border bg-card relative overflow-hidden h-full">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
          <CardContent className="p-4 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">XP Points</span>
              <motion.div 
                className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                <Zap className="w-5 h-5 text-primary" />
              </motion.div>
            </div>

            <div className="flex items-baseline gap-1">
              <motion.span 
                className="text-3xl font-bold text-primary tabular-nums"
                key={totalPoints}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                {totalPoints.toLocaleString()}
              </motion.span>
              <span className="text-xs font-medium text-primary/60">XP</span>
            </div>

            <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3" />
              <span>Earn more with harder habits</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
});
