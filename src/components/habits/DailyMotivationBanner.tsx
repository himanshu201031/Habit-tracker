import { memo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Flame, Target, Sparkles, TrendingUp, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface DailyMotivationBannerProps {
  userName: string;
  productivityScore: number;
  currentStreak: number;
  todaysFocus: string[];
  level: number;
  completedCount: number;
  totalCount: number;
}

export const DailyMotivationBanner = memo(function DailyMotivationBanner({
  userName,
  productivityScore,
  currentStreak,
  todaysFocus,
  level,
  completedCount,
  totalCount,
}: DailyMotivationBannerProps) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getMotivationMessage = () => {
    if (productivityScore === 100) return "Perfect day! You crushed it! 🎉";
    if (productivityScore >= 80) return "Almost there! Keep pushing!";
    if (productivityScore >= 50) return "Great progress! Keep going!";
    if (completedCount > 0) return "Good start! Momentum building!";
    return "Ready to make today count?";
  };

  const getScoreColor = () => {
    if (productivityScore >= 80) return "text-primary";
    if (productivityScore >= 50) return "text-warning";
    return "text-muted-foreground";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-border bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        
        <CardContent className="p-6 relative">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Greeting Section */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                    {getGreeting()}, <span className="text-gradient">{userName}</span>! 👋
                  </h1>
                  <p className="text-muted-foreground mt-1 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    {getMotivationMessage()}
                  </p>
                </div>
                
                {/* Level Badge */}
                <motion.div 
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/20 text-secondary"
                  whileHover={{ scale: 1.05 }}
                >
                  <Zap className="w-4 h-4" />
                  <span className="text-sm font-semibold">Level {level}</span>
                </motion.div>
              </div>

              {/* Today's Focus */}
              {todaysFocus.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-muted-foreground">Today's Focus:</span>
                  {todaysFocus.slice(0, 3).map((focus, i) => (
                    <span
                      key={i}
                      className="text-xs px-2.5 py-1 rounded-full bg-muted/50 text-foreground font-medium"
                    >
                      {focus}
                    </span>
                  ))}
                  {todaysFocus.length > 3 && (
                    <span className="text-xs text-muted-foreground">
                      +{todaysFocus.length - 3} more
                    </span>
                  )}
                </div>
              )}

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {completedCount} of {totalCount} habits completed
                  </span>
                  <span className={cn("font-semibold", getScoreColor())}>
                    {productivityScore}%
                  </span>
                </div>
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  style={{ transformOrigin: "left" }}
                >
                  <Progress value={productivityScore} className="h-2" />
                </motion.div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="flex md:flex-col items-center justify-center gap-6 md:gap-4 md:border-l md:border-border md:pl-6">
              {/* Productivity Score */}
              <motion.div 
                className="text-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-2">
                  <Target className="w-8 h-8 text-primary" />
                </div>
                <motion.div 
                  className={cn("text-2xl font-bold", getScoreColor())}
                  key={productivityScore}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                >
                  {productivityScore}%
                </motion.div>
                <p className="text-xs text-muted-foreground">Score</p>
              </motion.div>

              {/* Current Streak */}
              <motion.div 
                className="text-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              >
                <div className="w-16 h-16 rounded-2xl bg-warning/20 flex items-center justify-center mx-auto mb-2">
                  <Flame className="w-8 h-8 text-warning" />
                </div>
                <motion.div 
                  className="text-2xl font-bold text-warning"
                  key={currentStreak}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                >
                  {currentStreak}
                </motion.div>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </motion.div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
});
