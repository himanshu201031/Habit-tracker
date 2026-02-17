import { memo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Pause, RotateCcw, Coffee, SkipForward } from "lucide-react";
import { cn } from "@/lib/utils";
import { Habit } from "@/types/habits";
import { TimerStatus } from "@/hooks/useTimer";

interface StudyTimerProps {
  status: TimerStatus;
  formattedTime: string;
  selectedHabitId: string | null;
  sessionsCompleted: number;
  habits: Habit[];
  onStart: (habitId?: string) => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSkipBreak: () => void;
  onSelectHabit: (habitId: string | null) => void;
}

export const StudyTimer = memo(function StudyTimer({
  status,
  formattedTime,
  selectedHabitId,
  sessionsCompleted,
  habits,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkipBreak,
  onSelectHabit,
}: StudyTimerProps) {
  const isBreak = status === "break";
  
  return (
    <Card className={cn(
      "border-border transition-all",
      isBreak && "border-secondary/50 bg-secondary/5"
    )}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            {isBreak ? (
              <>
                <Coffee className="w-5 h-5 text-secondary" />
                Break Time
              </>
            ) : (
              <>
                <Play className="w-5 h-5 text-primary" />
                Study Timer
              </>
            )}
          </CardTitle>
          <span className="text-sm text-muted-foreground">
            {sessionsCompleted} sessions today
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Timer Display */}
        <div className="text-center py-6">
          <div className={cn(
            "text-6xl font-bold font-mono",
            isBreak ? "text-secondary" : "text-primary"
          )}>
            {formattedTime}
          </div>
          {isBreak && (
            <p className="text-sm text-muted-foreground mt-2">
              Take a break, you've earned it!
            </p>
          )}
        </div>

        {/* Habit Selection (only when idle) */}
        {status === "idle" && (
          <Select
            value={selectedHabitId || "none"}
            onValueChange={(v) => onSelectHabit(v === "none" ? null : v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a habit (optional)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No specific habit</SelectItem>
              {habits.map((habit) => (
                <SelectItem key={habit.id} value={habit.id}>
                  {habit.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* Controls */}
        <div className="flex justify-center gap-3">
          {status === "idle" && (
            <Button
              onClick={() => onStart()}
              className="gradient-primary text-primary-foreground px-8"
            >
              <Play className="w-4 h-4 mr-2" />
              Start
            </Button>
          )}

          {status === "running" && (
            <>
              <Button variant="outline" onClick={onPause}>
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </Button>
              <Button variant="ghost" onClick={onReset}>
                <RotateCcw className="w-4 h-4" />
              </Button>
            </>
          )}

          {status === "paused" && (
            <>
              <Button onClick={onResume} className="gradient-primary text-primary-foreground">
                <Play className="w-4 h-4 mr-2" />
                Resume
              </Button>
              <Button variant="ghost" onClick={onReset}>
                <RotateCcw className="w-4 h-4" />
              </Button>
            </>
          )}

          {status === "break" && (
            <Button variant="outline" onClick={onSkipBreak}>
              <SkipForward className="w-4 h-4 mr-2" />
              Skip Break
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
});
