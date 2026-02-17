import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { Habit, HabitSchedule, HabitDifficulty, HabitPriority, HabitCategory } from "@/types/habits";

interface ArchivedHabit extends Habit {
  archivedAt: string;
}

interface AuditEntry {
  id: string;
  habitId: string;
  action: "created" | "updated" | "deleted" | "restored" | "completed" | "uncompleted";
  timestamp: string;
  details?: Record<string, unknown>;
}

export function useHabitArchive() {
  const [archivedHabits, setArchivedHabits] = useLocalStorage<ArchivedHabit[]>("archivedHabits", []);
  const [auditLog, setAuditLog] = useLocalStorage<AuditEntry[]>("habitAuditLog", []);

  const generateId = () => Math.random().toString(36).substring(2, 9);

  const addAuditEntry = useCallback((
    habitId: string,
    action: AuditEntry["action"],
    details?: Record<string, unknown>
  ) => {
    const entry: AuditEntry = {
      id: generateId(),
      habitId,
      action,
      timestamp: new Date().toISOString(),
      details,
    };
    setAuditLog((prev) => [entry, ...prev].slice(0, 500)); // Keep last 500 entries
  }, [setAuditLog]);

  const archiveHabit = useCallback((habit: Habit) => {
    const archived: ArchivedHabit = {
      ...habit,
      archivedAt: new Date().toISOString(),
    };
    setArchivedHabits((prev) => [...prev, archived]);
    addAuditEntry(habit.id, "deleted", { title: habit.title });
  }, [setArchivedHabits, addAuditEntry]);

  const restoreHabit = useCallback((habitId: string): Habit | null => {
    const archived = archivedHabits.find((h) => h.id === habitId);
    if (!archived) return null;

    const { archivedAt, ...habit } = archived;
    setArchivedHabits((prev) => prev.filter((h) => h.id !== habitId));
    addAuditEntry(habitId, "restored", { title: habit.title });
    
    return habit;
  }, [archivedHabits, setArchivedHabits, addAuditEntry]);

  const permanentlyDeleteArchived = useCallback((habitId: string) => {
    setArchivedHabits((prev) => prev.filter((h) => h.id !== habitId));
  }, [setArchivedHabits]);

  const clearAllArchived = useCallback(() => {
    setArchivedHabits([]);
  }, [setArchivedHabits]);

  const getAuditLogForHabit = useCallback((habitId: string) => {
    return auditLog.filter((entry) => entry.habitId === habitId);
  }, [auditLog]);

  const getRecentAuditLog = useCallback((limit: number = 50) => {
    return auditLog.slice(0, limit);
  }, [auditLog]);

  return {
    archivedHabits,
    auditLog,
    archiveHabit,
    restoreHabit,
    permanentlyDeleteArchived,
    clearAllArchived,
    addAuditEntry,
    getAuditLogForHabit,
    getRecentAuditLog,
  };
}
