import { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Star, Flame, CheckCircle2, Trophy, Zap, Crown,
  Lock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Achievement } from "@/types/habits";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Star,
  Flame,
  CheckCircle2,
  Trophy,
  Zap,
  Crown,
};

interface AchievementsGridProps {
  achievements: Achievement[];
}

export const AchievementsGrid = memo(function AchievementsGrid({
  achievements,
}: AchievementsGridProps) {
  return (
    <Card className="border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Trophy className="w-5 h-5 text-warning" />
          Achievements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {achievements.map((achievement) => {
            const Icon = iconMap[achievement.icon] || Star;
            const isEarned = !!achievement.earnedAt;

            return (
              <div
                key={achievement.id}
                className={cn(
                  "relative p-4 rounded-xl text-center transition-all",
                  isEarned
                    ? "bg-gradient-to-br from-warning/20 to-warning/5 border border-warning/30"
                    : "bg-muted/30 border border-border opacity-50"
                )}
              >
                {!isEarned && (
                  <Lock className="absolute top-2 right-2 w-3 h-3 text-muted-foreground" />
                )}
                <div className={cn(
                  "w-10 h-10 rounded-xl mx-auto flex items-center justify-center mb-2",
                  isEarned ? "gradient-purple" : "bg-muted"
                )}>
                  <Icon className={cn(
                    "w-5 h-5",
                    isEarned ? "text-white" : "text-muted-foreground"
                  )} />
                </div>
                <h4 className="font-medium text-xs mb-1 truncate">
                  {achievement.badgeName}
                </h4>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {achievement.description}
                </p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
});
