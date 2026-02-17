import { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Target, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Goal {
  id: string;
  habitId: string | null;
  type: "weekly" | "monthly";
  target: number;
  current: number;
  habit: { title: string } | null;
  percentComplete: number;
  isComplete: boolean;
}

interface GoalsListProps {
  goals: Goal[];
}

export const GoalsList = memo(function GoalsList({ goals }: GoalsListProps) {
  if (goals.length === 0) {
    return (
      <Card className="border-border">
        <CardContent className="py-8 text-center">
          <Target className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No active goals</p>
          <p className="text-sm text-muted-foreground mt-1">
            Set goals in Settings to track your targets
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Target className="w-5 h-5 text-secondary" />
          Active Goals
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {goals.map((goal) => (
          <div key={goal.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {goal.isComplete ? (
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                ) : (
                  <div className="w-4 h-4 rounded-full border-2 border-muted-foreground" />
                )}
                <span className={cn(
                  "font-medium text-sm",
                  goal.isComplete && "text-muted-foreground line-through"
                )}>
                  {goal.habit?.title || "All Habits"}
                </span>
                <span className="text-xs text-muted-foreground px-2 py-0.5 bg-muted rounded-full">
                  {goal.type}
                </span>
              </div>
              <span className="text-sm font-medium">
                {goal.current}/{goal.target}
              </span>
            </div>
            <Progress 
              value={goal.percentComplete} 
              className={cn("h-2", goal.isComplete && "opacity-50")}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
});
