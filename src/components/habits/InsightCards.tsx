import { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Insight } from "@/types/habits";
import { cn } from "@/lib/utils";
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Trophy, 
  Clock, 
  Lightbulb,
  Zap,
  Sparkles
} from "lucide-react";

interface InsightCardsProps {
  insights: Insight[];
  maxItems?: number;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Trophy,
  Clock,
  Lightbulb,
  Zap,
  Sparkles,
};

const TYPE_COLORS: Record<Insight["type"], string> = {
  consistency: "bg-primary/20 text-primary",
  time_pattern: "bg-secondary/20 text-secondary",
  habit_drop: "bg-warning/20 text-warning",
  achievement: "bg-primary/20 text-primary",
  tip: "bg-muted text-muted-foreground",
};

export const InsightCards = memo(function InsightCards({
  insights,
  maxItems = 4,
}: InsightCardsProps) {
  const displayInsights = insights.slice(0, maxItems);

  if (displayInsights.length === 0) {
    return null;
  }

  return (
    <Card className="border-border">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Sparkles className="w-5 h-5 text-primary" />
          Smart Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 md:grid-cols-2">
          {displayInsights.map((insight) => {
            const IconComponent = ICON_MAP[insight.icon] || Lightbulb;
            
            return (
              <div
                key={insight.id}
                className={cn(
                  "p-3 rounded-lg border border-border transition-all hover:border-primary/50",
                  insight.type === "habit_drop" && "border-warning/50"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                    TYPE_COLORS[insight.type]
                  )}>
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{insight.title}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {insight.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
});
