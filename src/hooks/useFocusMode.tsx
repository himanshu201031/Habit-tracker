import { useState, useCallback, useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { Habit, HabitDifficulty } from "@/types/habits";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Focus, X, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface FocusModeState {
  active: boolean;
  habitId: string | null;
  startTime: number | null;
  duration: number; // in minutes
}

export function useFocusMode(habits: Habit[]) {
  const [focusState, setFocusState] = useLocalStorage<FocusModeState>("focusMode", {
    active: false,
    habitId: null,
    startTime: null,
    duration: 25,
  });

  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [showFocusDialog, setShowFocusDialog] = useState(false);

  // Calculate remaining time
  useEffect(() => {
    if (!focusState.active || !focusState.startTime) {
      setTimeRemaining(0);
      return;
    }

    const updateTime = () => {
      const elapsed = (Date.now() - focusState.startTime!) / 1000 / 60;
      const remaining = Math.max(0, focusState.duration - elapsed);
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        // Auto-end focus mode when time is up
        setFocusState((prev) => ({
          ...prev,
          active: false,
          habitId: null,
          startTime: null,
        }));
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [focusState.active, focusState.startTime, focusState.duration, setFocusState]);

  const startFocusMode = useCallback((habitId: string, duration: number = 25) => {
    setFocusState({
      active: true,
      habitId,
      startTime: Date.now(),
      duration,
    });
    setShowFocusDialog(false);
  }, [setFocusState]);

  const endFocusMode = useCallback(() => {
    setFocusState({
      active: false,
      habitId: null,
      startTime: null,
      duration: 25,
    });
  }, [setFocusState]);

  const openFocusDialog = useCallback(() => {
    setShowFocusDialog(true);
  }, []);

  const closeFocusDialog = useCallback(() => {
    setShowFocusDialog(false);
  }, []);

  const focusedHabit = focusState.habitId 
    ? habits.find((h) => h.id === focusState.habitId) 
    : null;

  const formattedTimeRemaining = () => {
    const mins = Math.floor(timeRemaining);
    const secs = Math.floor((timeRemaining - mins) * 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return {
    isActive: focusState.active,
    focusedHabit,
    timeRemaining,
    formattedTimeRemaining: formattedTimeRemaining(),
    startFocusMode,
    endFocusMode,
    showFocusDialog,
    openFocusDialog,
    closeFocusDialog,
  };
}

// Focus Mode Dialog Component
interface FocusModeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  habits: Habit[];
  onStart: (habitId: string, duration: number) => void;
}

export function FocusModeDialog({ isOpen, onClose, habits, onStart }: FocusModeDialogProps) {
  const [selectedHabit, setSelectedHabit] = useState<string | null>(null);
  const [duration, setDuration] = useState(25);

  const handleStart = () => {
    if (selectedHabit) {
      onStart(selectedHabit, duration);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Focus className="w-5 h-5 text-primary" />
            Focus Mode
          </DialogTitle>
          <DialogDescription>
            Lock your focus on a single habit. Other habits will be hidden.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Habit Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Habit</label>
            <div className="grid gap-2 max-h-[200px] overflow-y-auto">
              {habits.map((habit) => (
                <button
                  key={habit.id}
                  onClick={() => setSelectedHabit(habit.id)}
                  className={cn(
                    "p-3 rounded-lg border text-left transition-all",
                    selectedHabit === habit.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <span className="font-medium">{habit.title}</span>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {habit.difficulty} • {habit.category}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Duration Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Duration</label>
            <div className="flex gap-2">
              {[15, 25, 45, 60].map((mins) => (
                <Button
                  key={mins}
                  variant={duration === mins ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDuration(mins)}
                  className={cn(
                    duration === mins && "gradient-primary text-primary-foreground"
                  )}
                >
                  {mins}m
                </Button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleStart} 
            disabled={!selectedHabit}
            className="gradient-primary text-primary-foreground"
          >
            <Focus className="w-4 h-4 mr-2" />
            Start Focus
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Focus Mode Overlay Component
interface FocusModeOverlayProps {
  habit: Habit;
  timeRemaining: string;
  onEnd: () => void;
}

export function FocusModeOverlay({ habit, timeRemaining, onEnd }: FocusModeOverlayProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-card border border-primary/50 rounded-2xl p-4 shadow-lg shadow-primary/20 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Focus className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Focused on</p>
          <p className="font-semibold">{habit.title}</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg">
          <Clock className="w-4 h-4 text-primary" />
          <span className="font-mono font-bold text-lg">{timeRemaining}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={onEnd}>
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
