import { memo, useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Habit, DailyProgress } from "@/types/habits";
import { HabitBadges } from "./HabitBadges";
import { TrendBadge } from "./TrendBadge";
import { HabitTrend } from "@/hooks/useAdvancedAnalytics";
import { cn } from "@/lib/utils";
import { 
  Check, 
  Flame, 
  MessageSquare, 
  Clock,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Code2, 
  Brain, 
  Folder, 
  Users, 
  Lightbulb, 
  BookOpen, 
  CheckCircle2 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SortableHabitListProps {
  habits: Habit[];
  getProgress: (habitId: string) => DailyProgress | undefined;
  getStreak: (habitId: string) => number;
  getStudyTime: (habitId: string) => number;
  getTrend?: (habitId: string) => HabitTrend | undefined;
  onToggle: (habitId: string) => void;
  onUpdateNotes: (habitId: string, notes: string) => void;
  onReorder: (habits: Habit[]) => void;
  focusedHabitId?: string | null;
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

export const SortableHabitList = memo(function SortableHabitList({
  habits,
  getProgress,
  getStreak,
  getStudyTime,
  getTrend,
  onToggle,
  onUpdateNotes,
  onReorder,
  focusedHabitId,
}: SortableHabitListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = habits.findIndex((h) => h.id === active.id);
      const newIndex = habits.findIndex((h) => h.id === over.id);
      const newHabits = arrayMove(habits, oldIndex, newIndex).map((h, idx) => ({
        ...h,
        sortOrder: idx,
      }));
      onReorder(newHabits);
    }
  };

  // Filter to only focused habit if focus mode is active
  const displayedHabits = focusedHabitId
    ? habits.filter((h) => h.id === focusedHabitId)
    : habits;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={displayedHabits.map((h) => h.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3">
          {displayedHabits.map((habit) => (
            <SortableHabitCard
              key={habit.id}
              habit={habit}
              progress={getProgress(habit.id)}
              streak={getStreak(habit.id)}
              studyTime={getStudyTime(habit.id)}
              trend={getTrend?.(habit.id)}
              onToggle={onToggle}
              onUpdateNotes={onUpdateNotes}
              isDraggable={!focusedHabitId}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
});

interface SortableHabitCardProps {
  habit: Habit;
  progress?: DailyProgress;
  streak: number;
  studyTime: number;
  trend?: HabitTrend;
  onToggle: (habitId: string) => void;
  onUpdateNotes: (habitId: string, notes: string) => void;
  isDraggable: boolean;
}

function SortableHabitCard({
  habit,
  progress,
  streak,
  studyTime,
  trend,
  onToggle,
  onUpdateNotes,
  isDraggable,
}: SortableHabitCardProps) {
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState(progress?.notes || "");

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: habit.id, disabled: !isDraggable });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isCompleted = progress?.completed || false;
  const IconComponent = ICON_MAP[habit.icon] || CheckCircle2;

  const handleNotesBlur = () => {
    if (notes !== (progress?.notes || "")) {
      onUpdateNotes(habit.id, notes);
    }
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Card
        className={cn(
          "border-border transition-all duration-300 overflow-hidden",
          isCompleted && "border-primary/50 bg-primary/5",
          isDragging && "opacity-50 shadow-lg scale-105"
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Drag Handle */}
            {isDraggable && (
              <button
                {...attributes}
                {...listeners}
                className="touch-none cursor-grab active:cursor-grabbing p-1 -ml-1 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Drag to reorder"
              >
                <GripVertical className="w-4 h-4" />
              </button>
            )}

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
                <div className="flex items-center gap-2 flex-wrap">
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
                  {trend && <TrendBadge trend={trend} compact />}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <HabitBadges 
                    difficulty={habit.difficulty} 
                    priority={habit.priority}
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
    </div>
  );
}
