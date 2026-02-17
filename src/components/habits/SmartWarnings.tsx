import { memo } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Insight } from "@/types/habits";
import { 
  AlertTriangle, 
  Lightbulb,
  TrendingUp,
  CheckCircle2,
  TrendingDown,
  Clock,
  Trophy,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface SmartWarningsProps {
  insights: Insight[];
  maxItems?: number;
}

// Map insight types to visual styles
const getStyles = (type: Insight["type"]) => {
  switch (type) {
    case "habit_drop":
      return {
        container: "border-warning/30 bg-warning/5",
        icon: "text-warning",
      };
    case "tip":
      return {
        container: "border-primary/30 bg-primary/5",
        icon: "text-primary",
      };
    case "achievement":
      return {
        container: "border-secondary/30 bg-secondary/5",
        icon: "text-secondary",
      };
    case "consistency":
      return {
        container: "border-primary/30 bg-primary/5",
        icon: "text-primary",
      };
    case "time_pattern":
      return {
        container: "border-muted bg-muted/30",
        icon: "text-muted-foreground",
      };
    default:
      return {
        container: "border-border bg-card",
        icon: "text-muted-foreground",
      };
  }
};

// Map icon strings to components
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  Clock,
  Trophy,
  Zap,
  CheckCircle2,
};

export const SmartWarnings = memo(function SmartWarnings({
  insights,
  maxItems = 3,
}: SmartWarningsProps) {
  // Prioritize warnings and actionable insights
  const prioritizedInsights = [...insights]
    .sort((a, b) => a.priority - b.priority)
    .slice(0, maxItems);

  if (prioritizedInsights.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {prioritizedInsights.map((insight, index) => {
          const Icon = iconMap[insight.icon] || Lightbulb;
          const styles = getStyles(insight.type);

          return (
            <motion.div
              key={insight.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.1 }}
            >
              <Alert className={cn("border", styles.container)}>
                <Icon className={cn("h-4 w-4", styles.icon)} />
                <AlertDescription className="text-sm">
                  <span className="font-medium">{insight.title}:</span> {insight.description}
                </AlertDescription>
              </Alert>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
});
