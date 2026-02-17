import { useEffect, useState, useCallback } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { SortableHabitList } from "@/components/habits/SortableHabitList";
import { DailyMotivationBanner } from "@/components/habits/DailyMotivationBanner";
import { MiniAnalyticsPanel } from "@/components/habits/MiniAnalyticsPanel";
import { QuickActionsMenu } from "@/components/habits/QuickActionsMenu";
import { ActiveTimerCard } from "@/components/habits/ActiveTimerCard";
import { SmartWarnings } from "@/components/habits/SmartWarnings";
import { StatsCards } from "@/components/habits/StatsCards";
import { DailyChallengeCard } from "@/components/habits/DailyChallengeCard";
import { StudyTimer } from "@/components/habits/StudyTimer";
import { GoalsList } from "@/components/habits/GoalsList";
import { AchievementsGrid } from "@/components/habits/AchievementsGrid";
import { CategoryFilter } from "@/components/habits/CategoryFilter";
import { InsightCards } from "@/components/habits/InsightCards";
import { ConfidenceScoreCard } from "@/components/habits/ConfidenceScoreCard";
import { TemplatePicker } from "@/components/habits/TemplatePicker";
import { CommandPalette } from "@/components/CommandPalette";
import { Button } from "@/components/ui/button";
import { useHabits } from "@/hooks/useHabits";
import { useStreaks } from "@/hooks/useStreaks";
import { useGamification } from "@/hooks/useGamification";
import { useTimer } from "@/hooks/useTimer";
import { useGoals } from "@/hooks/useGoals";
import { useInsights } from "@/hooks/useInsights";
import { useAdvancedAnalytics } from "@/hooks/useAdvancedAnalytics";
import { useFocusMode, FocusModeDialog, FocusModeOverlay } from "@/hooks/useFocusMode";
import { useHabitArchive } from "@/hooks/useHabitArchive";
import { useToast } from "@/hooks/use-toast";
import { HabitCategory, Habit } from "@/types/habits";
import { HabitTemplate } from "@/data/habitTemplates";
import { 
  triggerPerfectDayConfetti, 
  triggerStreakConfetti, 
  triggerAchievementConfetti,
  triggerLevelUpConfetti,
  triggerHabitCompleteConfetti 
} from "@/lib/confetti";
import { Plus, LayoutTemplate, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Dashboard = () => {
  const { toast } = useToast();
  const [categoryFilter, setCategoryFilter] = useState<HabitCategory | "all">("all");
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [prevLevel, setPrevLevel] = useState<number | null>(null);
  const [prevStreak, setPrevStreak] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const {
    habits,
    todaysHabits,
    progress,
    toggleHabit,
    updateNotes,
    addStudyTime,
    getTodayProgress,
    todaysCompletedCount,
    productivityScore,
    getHabitWeight,
    addHabit,
    updateHabit,
  } = useHabits();

  const { streak, getStreakForHabit, canUseGraceDay } = useStreaks(habits, progress);
  const { insights } = useInsights(habits, progress);
  const { addAuditEntry } = useHabitArchive();

  const {
    profile,
    addPoints,
    allAchievements,
    checkAchievements,
    dailyChallenge,
    generateDailyChallenge,
    completeDailyChallenge,
    POINTS_PER_HABIT,
  } = useGamification();

  const { activeGoals } = useGoals(habits, progress);

  const timer = useTimer((habitId, duration) => {
    if (habitId) {
      addStudyTime(habitId, duration);
    }
    toast({
      title: "Session Complete! 🎉",
      description: `Great work! You studied for ${duration} minutes.`,
    });
  });

  // Advanced analytics
  const { habitTrends, confidenceScore } = useAdvancedAnalytics(
    habits,
    progress,
    streak.currentStreak,
    timer.getTotalStudyTime()
  );

  // Focus mode
  const focusMode = useFocusMode(habits);

  // Get active timer habit
  const activeTimerHabit = timer.selectedHabitId 
    ? habits.find(h => h.id === timer.selectedHabitId) || null
    : null;

  // Today's focus - top 3 incomplete habits
  const todaysFocus = todaysHabits
    .filter(h => !getTodayProgress(h.id)?.completed)
    .slice(0, 3)
    .map(h => h.title);

  // Missed habits count for notifications
  const missedHabitsCount = todaysHabits.length - todaysCompletedCount;

  // Generate daily challenge on mount
  useEffect(() => {
    generateDailyChallenge();
  }, [generateDailyChallenge]);

  // Level up celebration
  useEffect(() => {
    if (prevLevel !== null && profile.level > prevLevel) {
      triggerLevelUpConfetti();
      toast({
        title: "Level Up! 🎉",
        description: `You've reached Level ${profile.level}!`,
      });
    }
    setPrevLevel(profile.level);
  }, [profile.level, prevLevel, toast]);

  // Streak milestone celebrations
  useEffect(() => {
    if (prevStreak !== null && streak.currentStreak > prevStreak) {
      if ([7, 30, 100].includes(streak.currentStreak)) {
        triggerStreakConfetti(streak.currentStreak);
        toast({
          title: `${streak.currentStreak}-Day Streak! 🔥`,
          description: "Amazing consistency! Keep it going!",
        });
      }
    }
    setPrevStreak(streak.currentStreak);
  }, [streak.currentStreak, prevStreak, toast]);

  // Check achievements when relevant stats change
  useEffect(() => {
    const perfectDays = progress.filter((p) => p.completed).length;
    const newAchievements = checkAchievements(
      streak.currentStreak,
      perfectDays,
      todaysCompletedCount
    );
    
    if (newAchievements.length > 0) {
      triggerAchievementConfetti();
      newAchievements.forEach((a) => {
        toast({
          title: "Achievement Unlocked! 🏆",
          description: `You earned "${a.badgeName}"!`,
        });
      });
    }
  }, [streak.currentStreak, todaysCompletedCount, progress, checkAchievements, toast]);

  // Handle habit toggle with weighted points
  const handleToggleHabit = useCallback((habitId: string) => {
    const currentProgress = getTodayProgress(habitId);
    const wasCompleted = currentProgress?.completed || false;
    const habit = habits.find(h => h.id === habitId);
    
    toggleHabit(habitId);
    addAuditEntry(habitId, wasCompleted ? "uncompleted" : "completed", { title: habit?.title });
    
    if (!wasCompleted && habit) {
      const weight = getHabitWeight(habit);
      const points = Math.round(POINTS_PER_HABIT * weight);
      addPoints(points);
      triggerHabitCompleteConfetti();
      toast({
        title: "Habit completed! ✓",
        description: `+${points} points earned`,
      });
    }
  }, [getTodayProgress, habits, toggleHabit, getHabitWeight, POINTS_PER_HABIT, addPoints, toast, addAuditEntry]);

  // Handle habit reordering
  const handleReorderHabits = useCallback((reorderedHabits: Habit[]) => {
    reorderedHabits.forEach((habit) => {
      updateHabit(habit.id, { sortOrder: habit.sortOrder });
    });
  }, [updateHabit]);

  // Handle template selection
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

  // Perfect day celebration
  useEffect(() => {
    if (productivityScore === 100 && todaysHabits.length > 0) {
      triggerPerfectDayConfetti();
    }
  }, [productivityScore, todaysHabits.length]);

  // Filter habits by category
  const displayedHabits = todaysHabits
    .filter(habit => categoryFilter === "all" || habit.category === categoryFilter)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  // Get trend for a habit
  const getTrendForHabit = useCallback((habitId: string) => {
    return habitTrends.find(t => t.habitId === habitId);
  }, [habitTrends]);

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-6">
      <AppHeader 
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        missedHabitsCount={missedHabitsCount}
        userName={profile.name}
        avatarUrl={profile.avatarUrl}
      />
      <CommandPalette onAddHabit={() => setShowTemplatePicker(true)} />
      
      {/* Focus Mode Overlay */}
      {focusMode.isActive && focusMode.focusedHabit && (
        <FocusModeOverlay
          habit={focusMode.focusedHabit}
          timeRemaining={focusMode.formattedTimeRemaining}
          onEnd={focusMode.endFocusMode}
        />
      )}

      {/* Focus Mode Dialog */}
      <FocusModeDialog
        isOpen={focusMode.showFocusDialog}
        onClose={focusMode.closeFocusDialog}
        habits={todaysHabits}
        onStart={focusMode.startFocusMode}
      />

      {/* Template Picker */}
      <TemplatePicker
        isOpen={showTemplatePicker}
        onClose={() => setShowTemplatePicker(false)}
        onSelectTemplate={handleSelectTemplate}
      />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Daily Motivation Banner */}
        <DailyMotivationBanner
          userName={profile.name}
          productivityScore={productivityScore}
          currentStreak={streak.currentStreak}
          todaysFocus={todaysFocus}
          level={profile.level}
          completedCount={todaysCompletedCount}
          totalCount={todaysHabits.length}
        />

        {/* Grace Day & Quick Actions Row */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {canUseGraceDay && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full">
                <Shield className="w-3.5 h-3.5 text-primary" />
                Grace day available
              </div>
            )}
          </div>
          <QuickActionsMenu
            onAddHabit={() => setShowTemplatePicker(true)}
            onStartFocus={focusMode.openFocusDialog}
            onStartTimer={() => timer.startTimer()}
          />
        </div>

        {/* Active Timer Card (if running) */}
        <AnimatePresence>
          {timer.status !== "idle" && (
            <ActiveTimerCard
              habit={activeTimerHabit}
              formattedTime={timer.formattedTime}
              status={timer.status}
              onPause={timer.pauseTimer}
              onResume={timer.resumeTimer}
              onReset={timer.resetTimer}
              onSkipBreak={timer.skipBreak}
            />
          )}
        </AnimatePresence>

        {/* Smart Warnings & Insights */}
        {insights.length > 0 && (
          <SmartWarnings insights={insights} maxItems={2} />
        )}

        {/* Stats Cards - Full Width */}
        <StatsCards
          productivityScore={productivityScore}
          completedCount={todaysCompletedCount}
          totalCount={todaysHabits.length}
          currentStreak={streak.currentStreak}
          longestStreak={streak.longestStreak}
          totalPoints={profile.totalPoints}
          level={profile.level}
        />

        {/* Main Grid Layout */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Habits */}
          <div className="lg:col-span-2 space-y-4">
            {/* Today's Habits Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold">Today's Habits</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTemplatePicker(true)}
                  className="gap-1 text-xs"
                >
                  <LayoutTemplate className="w-3.5 h-3.5" />
                  Templates
                </Button>
              </div>
              <CategoryFilter selected={categoryFilter} onChange={setCategoryFilter} />
            </div>
            
            {/* Habit List */}
            {displayedHabits.length > 0 ? (
              <SortableHabitList
                habits={displayedHabits}
                getProgress={getTodayProgress}
                getStreak={getStreakForHabit}
                getStudyTime={timer.getStudyTimeForHabit}
                getTrend={getTrendForHabit}
                onToggle={handleToggleHabit}
                onUpdateNotes={updateNotes}
                onReorder={handleReorderHabits}
                focusedHabitId={focusMode.isActive ? focusMode.focusedHabit?.id : null}
              />
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 bg-card rounded-2xl border border-border"
              >
                <p className="text-muted-foreground mb-4">
                  {categoryFilter === "all" 
                    ? "No habits scheduled for today!" 
                    : `No ${categoryFilter} habits scheduled for today.`}
                </p>
                <Button
                  onClick={() => setShowTemplatePicker(true)}
                  className="gradient-primary text-primary-foreground"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Habits from Template
                </Button>
              </motion.div>
            )}

            {/* Mini Analytics (visible on larger screens below habits) */}
            <div className="hidden lg:block">
              <MiniAnalyticsPanel habits={habits} progress={progress} />
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Confidence Score */}
            <ConfidenceScoreCard data={confidenceScore} />

            {/* Study Timer */}
            <StudyTimer
              status={timer.status}
              formattedTime={timer.formattedTime}
              selectedHabitId={timer.selectedHabitId}
              sessionsCompleted={timer.sessionsCompleted}
              habits={habits}
              onStart={timer.startTimer}
              onPause={timer.pauseTimer}
              onResume={timer.resumeTimer}
              onReset={timer.resetTimer}
              onSkipBreak={timer.skipBreak}
              onSelectHabit={timer.setSelectedHabitId}
            />

            {/* Daily Challenge */}
            <DailyChallengeCard
              challenge={dailyChallenge}
              onComplete={completeDailyChallenge}
            />

            {/* Goals */}
            <GoalsList goals={activeGoals} />

            {/* Mini Analytics (mobile only) */}
            <div className="lg:hidden">
              <MiniAnalyticsPanel habits={habits} progress={progress} />
            </div>
          </div>
        </div>

        {/* Full Insights Section */}
        {insights.length > 2 && (
          <InsightCards insights={insights} maxItems={4} />
        )}

        {/* Achievements */}
        <AchievementsGrid achievements={allAchievements} />
      </main>
    </div>
  );
};

export default Dashboard;
