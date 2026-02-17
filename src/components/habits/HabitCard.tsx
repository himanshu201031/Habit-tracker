import { memo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Habit, DailyProgress } from "@/types/habits";
import { HabitBadges } from "./HabitBadges";
import { cn } from "@/lib/utils";
import { 
  Check, 
  Flame, 
  MessageSquare, 
  Clock,
  ChevronDown,
  ChevronUp,
  Code2, 
  Brain, 
  Folder, 
  Users, 
  Lightbulb, 
  BookOpen, 
  CheckCircle2 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface HabitCardProps {
  habit: Habit;
  progress?: DailyProgress;
  streak: number;
  studyTime: number;
  onToggle: (habitId: string) => void;
  onUpdateNotes: (habitId: string, notes: string) => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Code2,
  Brain,
  Folder,
  Users,
  Lightbulb,
  BookOpen,
  CheckCircle2,
};

export const HabitCard = memo(function HabitCard({
  habit,
  progress,
  streak,
  studyTime,
  onToggle,
  onUpdateNotes,
}: HabitCardProps) {
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState(progress?.notes || "");

  const isCompleted = progress?.completed || false;
  const IconComponent = ICON_MAP[habit.icon] || CheckCircle2;

  const handleNotesBlur = () => {
    if (notes !== (progress?.notes || "")) {
      onUpdateNotes(habit.id, notes);
    }
  };

  return (
    <motion.div layout>
      <Card
        className={cn(
          "border-border transition-all duration-300 overflow-hidden",
          isCompleted && "border-primary/50 bg-primary/5"
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            {/* Completion Button */}
            <motion.div whileTap={{ scale: 0.9 }}>
              <Button
                variant="outline"
                size="icon"
                className={cn(
                  "h-10 w-10 rounded-xl flex-shrink-0 transition-all duration-300",
                  isCompleted
                    ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90"
                    : "hover:border-primary hover:text-primary"
                )}
                onClick={() => onToggle(habit.id)}
              >
                <AnimatePresence mode="wait">
                  {isCompleted ? (
                    <motion.div
                      key="check"
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0, rotate: 180 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Check className="w-5 h-5" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="icon"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                    >
                      <IconComponent className="w-5 h-5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            </motion.div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3
                    className={cn(
                      "font-semibold transition-all",
                      isCompleted && "text-primary line-through opacity-75"
                    )}
                  >
                    {habit.title}
                  </h3>
                  {streak > 0 && (
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="flex items-center gap-1 text-xs text-warning bg-warning/20 px-2 py-0.5 rounded-full"
                    >
                      <Flame className="w-3 h-3" />
                      {streak}
                    </motion.div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <HabitBadges 
                    difficulty={habit.difficulty} 
                    priority={habit.priority}
                    schedule={habit.schedule}
                    compact
                  />
                  {studyTime > 0 && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      <Clock className="w-3 h-3" />
                      {studyTime}m
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 gap-1"
                    onClick={() => setShowNotes(!showNotes)}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {showNotes ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Notes Section */}
              <AnimatePresence>
                {showNotes && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Textarea
                      placeholder="Add notes for today..."
                      className="mt-3 min-h-[60px] text-sm resize-none"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      onBlur={handleNotesBlur}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
});
