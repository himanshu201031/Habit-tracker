import { useState, useCallback } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { CommandPalette } from "@/components/CommandPalette";
import { TemplatePicker } from "@/components/habits/TemplatePicker";
import { ArchiveManager } from "@/components/habits/ArchiveManager";
import { useHabits } from "@/hooks/useHabits";
import { useGamification } from "@/hooks/useGamification";
import { useGoals } from "@/hooks/useGoals";
import { useHabitArchive } from "@/hooks/useHabitArchive";
import { useToast } from "@/hooks/use-toast";
import { HabitDifficulty, HabitPriority, HabitCategory, HabitSchedule, Habit } from "@/types/habits";
import { HabitTemplate } from "@/data/habitTemplates";
import { 
  Plus, Trash2, Edit2, User, Target, Palette, 
  RotateCcw, Moon, Sun, CheckCircle2, Download,
  Flame, Zap, Archive, LayoutTemplate
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const COLOR_OPTIONS = [
  { value: "primary", label: "Green", class: "bg-primary" },
  { value: "secondary", label: "Purple", class: "bg-secondary" },
  { value: "warning", label: "Orange", class: "bg-warning" },
];

const DIFFICULTY_OPTIONS: { value: HabitDifficulty; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const PRIORITY_OPTIONS: { value: HabitPriority; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const CATEGORY_OPTIONS: { value: HabitCategory; label: string }[] = [
  { value: "coding", label: "Coding" },
  { value: "theory", label: "Theory" },
  { value: "practice", label: "Practice" },
  { value: "other", label: "Other" },
];

const DAY_OPTIONS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
];

const Settings = () => {
  const { habits, addHabit, updateHabit, deleteHabit, resetHabits, progress } = useHabits();
  const { profile, updateProfile } = useGamification();
  const { addGoal, goals, deleteGoal } = useGoals(habits, progress);
  const { 
    archivedHabits, 
    auditLog, 
    archiveHabit, 
    restoreHabit, 
    permanentlyDeleteArchived,
    addAuditEntry 
  } = useHabitArchive();
  const { toast } = useToast();

  // Template picker
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);

  // New habit form state
  const [newHabitTitle, setNewHabitTitle] = useState("");
  const [newHabitColor, setNewHabitColor] = useState("primary");
  const [newHabitDifficulty, setNewHabitDifficulty] = useState<HabitDifficulty>("medium");
  const [newHabitPriority, setNewHabitPriority] = useState<HabitPriority>("medium");
  const [newHabitCategory, setNewHabitCategory] = useState<HabitCategory>("other");
  const [newHabitScheduleType, setNewHabitScheduleType] = useState<"daily" | "alternate" | "custom">("daily");
  const [newHabitCustomDays, setNewHabitCustomDays] = useState<number[]>([1, 3, 5]);

  const [editingHabit, setEditingHabit] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(
    document.documentElement.classList.contains("dark")
  );

  // Goal creation state
  const [goalHabitId, setGoalHabitId] = useState<string>("all");
  const [goalType, setGoalType] = useState<"weekly" | "monthly">("weekly");
  const [goalTarget, setGoalTarget] = useState("5");

  const handleAddHabit = () => {
    if (!newHabitTitle.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a habit name",
      });
      return;
    }

    const schedule: HabitSchedule = {
      type: newHabitScheduleType,
      customDays: newHabitScheduleType === "custom" ? newHabitCustomDays : undefined,
    };

    const habit = addHabit(
      newHabitTitle.trim(), 
      "CheckCircle2", 
      newHabitColor,
      newHabitDifficulty,
      newHabitPriority,
      newHabitCategory,
      schedule
    );
    
    addAuditEntry(habit.id, "created", { title: habit.title });
    setNewHabitTitle("");
    toast({
      title: "Habit added!",
      description: `"${newHabitTitle}" has been added with ${newHabitDifficulty} difficulty.`,
    });
  };

  const handleUpdateHabit = (id: string) => {
    if (!editTitle.trim()) return;
    updateHabit(id, { title: editTitle.trim() });
    addAuditEntry(id, "updated", { title: editTitle.trim() });
    setEditingHabit(null);
    toast({ title: "Habit updated!" });
  };

  // Soft delete - archive instead of permanently delete
  const handleDeleteHabit = (habit: Habit) => {
    archiveHabit(habit);
    deleteHabit(habit.id);
    toast({
      title: "Habit archived",
      description: `"${habit.title}" moved to archive. You can restore it anytime.`,
    });
  };

  // Restore from archive
  const handleRestoreHabit = useCallback((habitId: string) => {
    const restored = restoreHabit(habitId);
    if (restored) {
      // Re-add the habit
      addHabit(
        restored.title,
        restored.icon,
        restored.color,
        restored.difficulty,
        restored.priority,
        restored.category,
        restored.schedule
      );
      toast({
        title: "Habit restored!",
        description: `"${restored.title}" is back in your habits.`,
      });
    }
  }, [restoreHabit, addHabit, toast]);

  const handleResetAll = () => {
    resetHabits();
    localStorage.removeItem("dailyProgress");
    localStorage.removeItem("userStreak");
    localStorage.removeItem("userProfile");
    localStorage.removeItem("achievements");
    localStorage.removeItem("goals");
    localStorage.removeItem("timerSessions");
    localStorage.removeItem("dailyChallenge");
    localStorage.removeItem("archivedHabits");
    localStorage.removeItem("habitAuditLog");
    toast({
      title: "All data reset",
      description: "Your habits and progress have been reset to defaults.",
    });
    window.location.reload();
  };

  const handleToggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    document.documentElement.classList.toggle("dark", newMode);
    localStorage.setItem("theme", newMode ? "dark" : "light");
  };

  const handleAddGoal = () => {
    const target = parseInt(goalTarget);
    if (isNaN(target) || target < 1) {
      toast({
        variant: "destructive",
        title: "Invalid target",
        description: "Please enter a valid target number.",
      });
      return;
    }

    addGoal(goalHabitId === "all" ? null : goalHabitId, goalType, target);
    toast({
      title: "Goal created!",
      description: `Your ${goalType} goal has been set.`,
    });
  };

  const handleExportData = () => {
    const data = {
      habits,
      progress,
      profile,
      goals,
      archivedHabits,
      auditLog,
      exportedAt: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `habit-tracker-export-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Data exported!",
      description: "Your data has been downloaded as JSON.",
    });
  };

  const handleSelectTemplate = useCallback((template: HabitTemplate) => {
    template.habits.forEach((habitData) => {
      addHabit(
        habitData.title,
        habitData.icon,
        habitData.color,
        habitData.difficulty,
        habitData.priority,
        habitData.category,
        habitData.schedule
      );
    });
    
    toast({
      title: "Template Applied! 📋",
      description: `${template.habits.length} habits from "${template.name}" added.`,
    });
  }, [addHabit, toast]);

  const toggleCustomDay = (day: number) => {
    setNewHabitCustomDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day].sort()
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <CommandPalette />

      <TemplatePicker
        isOpen={showTemplatePicker}
        onClose={() => setShowTemplatePicker(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      <main className="container mx-auto px-4 py-6 space-y-6 max-w-4xl">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl md:text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your habits, goals, and preferences</p>
        </motion.div>

        <Tabs defaultValue="habits" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="habits">Habits</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
            <TabsTrigger value="archive">Archive</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Habits Tab */}
          <TabsContent value="habits" className="space-y-6">
            {/* Quick Actions */}
            <div className="flex gap-2">
              <Button
                onClick={() => setShowTemplatePicker(true)}
                variant="outline"
                className="gap-2"
              >
                <LayoutTemplate className="w-4 h-4" />
                Use Template
              </Button>
            </div>

            {/* Add New Habit */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Add New Habit
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Row 1: Title and Color */}
                <div className="flex gap-2">
                  <Input
                    value={newHabitTitle}
                    onChange={(e) => setNewHabitTitle(e.target.value)}
                    placeholder="Habit name..."
                    onKeyDown={(e) => e.key === "Enter" && handleAddHabit()}
                    className="flex-1"
                  />
                  <Select value={newHabitColor} onValueChange={setNewHabitColor}>
                    <SelectTrigger className="w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLOR_OPTIONS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          <div className="flex items-center gap-2">
                            <div className={cn("w-3 h-3 rounded-full", c.class)} />
                            {c.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Row 2: Difficulty, Priority, Category */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Difficulty</Label>
                    <Select value={newHabitDifficulty} onValueChange={(v: HabitDifficulty) => setNewHabitDifficulty(v)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DIFFICULTY_OPTIONS.map((d) => (
                          <SelectItem key={d.value} value={d.value}>
                            <div className="flex items-center gap-2">
                              <Flame className={cn(
                                "w-3 h-3",
                                d.value === "easy" && "text-green-400",
                                d.value === "medium" && "text-yellow-400",
                                d.value === "hard" && "text-red-400"
                              )} />
                              {d.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Priority</Label>
                    <Select value={newHabitPriority} onValueChange={(v: HabitPriority) => setNewHabitPriority(v)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRIORITY_OPTIONS.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            <div className="flex items-center gap-2">
                              <Zap className={cn(
                                "w-3 h-3",
                                p.value === "low" && "text-muted-foreground",
                                p.value === "medium" && "text-secondary",
                                p.value === "high" && "text-primary"
                              )} />
                              {p.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Category</Label>
                    <Select value={newHabitCategory} onValueChange={(v: HabitCategory) => setNewHabitCategory(v)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Row 3: Schedule */}
                <div>
                  <Label className="text-xs text-muted-foreground">Schedule</Label>
                  <div className="flex gap-2 mt-1">
                    <Select value={newHabitScheduleType} onValueChange={(v: "daily" | "alternate" | "custom") => setNewHabitScheduleType(v)}>
                      <SelectTrigger className="w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="alternate">Alternate</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    {newHabitScheduleType === "custom" && (
                      <div className="flex gap-1 flex-wrap items-center">
                        {DAY_OPTIONS.map((day) => (
                          <Button
                            key={day.value}
                            type="button"
                            variant={newHabitCustomDays.includes(day.value) ? "default" : "outline"}
                            size="sm"
                            className={cn(
                              "h-8 w-8 p-0 text-xs",
                              newHabitCustomDays.includes(day.value) && "gradient-primary text-primary-foreground"
                            )}
                            onClick={() => toggleCustomDay(day.value)}
                          >
                            {day.label[0]}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <Button onClick={handleAddHabit} className="w-full gradient-primary text-primary-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Habit
                </Button>
              </CardContent>
            </Card>

            {/* Habits List */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Your Habits ({habits.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {habits.map((habit) => (
                    <div
                      key={habit.id}
                      className="flex items-center justify-between p-3 bg-card rounded-lg border border-border"
                    >
                      {editingHabit === habit.id ? (
                        <div className="flex-1 flex gap-2">
                          <Input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleUpdateHabit(habit.id);
                              if (e.key === "Escape") setEditingHabit(null);
                            }}
                            autoFocus
                          />
                          <Button size="sm" onClick={() => handleUpdateHabit(habit.id)}>
                            Save
                          </Button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                              habit.color === "primary" && "bg-primary/20 text-primary",
                              habit.color === "secondary" && "bg-secondary/20 text-secondary",
                              habit.color === "warning" && "bg-warning/20 text-warning"
                            )}>
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <span className="font-medium truncate block">{habit.title}</span>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span className={cn(
                                  habit.difficulty === "easy" && "text-green-400",
                                  habit.difficulty === "medium" && "text-yellow-400",
                                  habit.difficulty === "hard" && "text-red-400"
                                )}>
                                  {habit.difficulty}
                                </span>
                                <span>•</span>
                                <span>{habit.category}</span>
                                <span>•</span>
                                <span>{habit.schedule.type}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingHabit(habit.id);
                                setEditTitle(habit.title);
                              }}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-warning"
                              onClick={() => handleDeleteHabit(habit)}
                            >
                              <Archive className="w-4 h-4" />
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals" className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Create Goal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  <Select value={goalHabitId} onValueChange={setGoalHabitId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Habit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Habits</SelectItem>
                      {habits.map((h) => (
                        <SelectItem key={h.id} value={h.id}>
                          {h.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={goalType} onValueChange={(v: "weekly" | "monthly") => setGoalType(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    placeholder="Target"
                    min="1"
                  />
                  <Button onClick={handleAddGoal} className="gradient-primary text-primary-foreground">
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Active Goals */}
            {goals.length > 0 && (
              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Active Goals</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {goals.map((goal) => (
                      <div
                        key={goal.id}
                        className="flex items-center justify-between p-3 bg-card rounded-lg border border-border"
                      >
                        <div>
                          <span className="font-medium">
                            {goal.habit?.title || "All Habits"}
                          </span>
                          <span className="text-sm text-muted-foreground ml-2">
                            {goal.current}/{goal.target} ({goal.type})
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteGoal(goal.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Archive Tab */}
          <TabsContent value="archive">
            <ArchiveManager
              archivedHabits={archivedHabits}
              auditLog={auditLog}
              onRestore={handleRestoreHabit}
              onPermanentDelete={permanentlyDeleteArchived}
            />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            {/* Profile */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Display Name</Label>
                  <Input
                    id="name"
                    value={profile.name}
                    onChange={(e) => updateProfile({ name: e.target.value })}
                    placeholder="Your name"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Appearance */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Appearance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Dark Mode</Label>
                    <p className="text-sm text-muted-foreground">
                      Toggle dark/light theme
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sun className="w-4 h-4 text-muted-foreground" />
                    <Switch
                      checked={isDarkMode}
                      onCheckedChange={handleToggleDarkMode}
                    />
                    <Moon className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Export Data */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Export Data
                </CardTitle>
                <CardDescription>Download your habits, progress, and audit log as JSON</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={handleExportData} variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Export as JSON
                </Button>
              </CardContent>
            </Card>

            {/* Reset Data */}
            <Card className="border-border border-destructive/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <RotateCcw className="w-5 h-5" />
                  Reset Data
                </CardTitle>
                <CardDescription>
                  Clear all your habits, progress, and achievements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                      Reset All Data
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all your habits, progress, streaks,
                        achievements, and goals. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleResetAll}
                        className="bg-destructive text-destructive-foreground"
                      >
                        Yes, Reset Everything
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Settings;
