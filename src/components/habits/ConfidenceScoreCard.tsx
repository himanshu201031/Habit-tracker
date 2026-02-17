import { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ConfidenceData } from "@/hooks/useAdvancedAnalytics";
import { cn } from "@/lib/utils";
import { Shield, Zap, Clock, Flame, Trophy } from "lucide-react";
import { motion } from "framer-motion";

interface ConfidenceScoreCardProps {
  data: ConfidenceData;
}

const LEVEL_CONFIG: Record<ConfidenceData["level"], { label: string; color: string; emoji: string }> = {
  not_ready: { label: "Just Starting", color: "text-muted-foreground", emoji: "🌱" },
  getting_there: { label: "Getting There", color: "text-yellow-400", emoji: "📈" },
  ready: { label: "Ready", color: "text-primary", emoji: "✅" },
  very_ready: { label: "Very Ready", color: "text-secondary", emoji: "🔥" },
  interview_ready: { label: "Interview Ready!", color: "text-primary", emoji: "🏆" },
};

export const ConfidenceScoreCard = memo(function ConfidenceScoreCard({
  data,
}: ConfidenceScoreCardProps) {
  const levelConfig = LEVEL_CONFIG[data.level];

  return (
    <Card className="border-border overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Confidence Score
          </span>
          <Badge 
            variant="outline" 
            className={cn("text-sm", levelConfig.color)}
          >
            {levelConfig.emoji} {levelConfig.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Main Score */}
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Overall Readiness</span>
            <motion.span 
              className="text-2xl font-bold text-primary"
              key={data.overall}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
            >
              {data.overall}%
            </motion.span>
          </div>
          <div className="relative h-3 rounded-full overflow-hidden bg-muted">
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-secondary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${data.overall}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Breakdown */}
        <div className="grid grid-cols-2 gap-3">
          <BreakdownItem
            icon={<Zap className="w-4 h-4" />}
            label="Consistency"
            value={data.breakdown.consistency}
            max={25}
          />
          <BreakdownItem
            icon={<Trophy className="w-4 h-4" />}
            label="Difficulty"
            value={data.breakdown.difficulty}
            max={25}
          />
          <BreakdownItem
            icon={<Clock className="w-4 h-4" />}
            label="Time Invested"
            value={data.breakdown.timeInvestment}
            max={25}
          />
          <BreakdownItem
            icon={<Flame className="w-4 h-4" />}
            label="Streak Bonus"
            value={data.breakdown.streakBonus}
            max={25}
          />
        </div>
      </CardContent>
    </Card>
  );
});

interface BreakdownItemProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  max: number;
}

function BreakdownItem({ icon, label, value, max }: BreakdownItemProps) {
  const percentage = (value / max) * 100;
  
  return (
    <div className="p-2 rounded-lg bg-muted/30">
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-muted-foreground">{icon}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <Progress value={percentage} className="h-1.5 flex-1" />
        <span className="text-xs font-medium">{value}/{max}</span>
      </div>
    </div>
  );
}
