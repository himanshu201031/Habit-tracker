import { memo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Habit } from "@/types/habits";
import { Timer, Pause, Play, X, SkipForward } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ActiveTimerCardProps {
  habit: Habit | null;
  formattedTime: string;
  status: "idle" | "running" | "paused" | "break";
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSkipBreak: () => void;
}

export const ActiveTimerCard = memo(function ActiveTimerCard({
  habit,
  formattedTime,
  status,
  onPause,
  onResume,
  onReset,
  onSkipBreak,
}: ActiveTimerCardProps) {
  if (status === "idle" || !habit) {
    return null;
  }

  const isBreak = status === "break";
  const isRunning = status === "running";
  const isPaused = status === "paused";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
    >
      <Card className={cn(
        "border-border overflow-hidden",
        isBreak && "border-secondary/50 bg-secondary/5",
        (isRunning || isPaused) && "border-primary/50 bg-primary/5"
      )}>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            {/* Timer Icon */}
            <motion.div 
              className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
                isBreak ? "bg-secondary/20" : "bg-primary/20"
              )}
              animate={isRunning ? { 
                scale: [1, 1.05, 1],
              } : {}}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
            >
              <Timer className={cn(
                "w-6 h-6",
                isBreak ? "text-secondary" : "text-primary"
              )} />
            </motion.div>

            {/* Timer Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={cn(
                  "text-xs font-medium px-2 py-0.5 rounded-full",
                  isBreak 
                    ? "bg-secondary/20 text-secondary" 
                    : isPaused 
                      ? "bg-warning/20 text-warning"
                      : "bg-primary/20 text-primary"
                )}>
                  {isBreak ? "Break Time" : isPaused ? "Paused" : "Focus"}
                </span>
              </div>
              <p className="font-medium text-sm truncate mt-1">{habit.title}</p>
              <motion.p 
                className={cn(
                  "text-2xl font-bold tabular-nums",
                  isBreak ? "text-secondary" : "text-primary"
                )}
                key={formattedTime}
              >
                {formattedTime}
              </motion.p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1.5">
              {isBreak ? (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onSkipBreak}
                  className="h-9 w-9 rounded-lg"
                >
                  <SkipForward className="w-4 h-4" />
                </Button>
              ) : isRunning ? (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onPause}
                  className="h-9 w-9 rounded-lg border-warning/50 text-warning hover:bg-warning/10"
                >
                  <Pause className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onResume}
                  className="h-9 w-9 rounded-lg border-primary/50 text-primary hover:bg-primary/10"
                >
                  <Play className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={onReset}
                className="h-9 w-9 rounded-lg text-muted-foreground hover:text-destructive"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
});
