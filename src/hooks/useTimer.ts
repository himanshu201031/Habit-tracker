import { useState, useCallback, useEffect, useRef } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { TimerSession } from "@/types/habits";
import { format } from "date-fns";

export type TimerStatus = "idle" | "running" | "paused" | "break";

const POMODORO_DURATION = 25 * 60; // 25 minutes
const SHORT_BREAK = 5 * 60; // 5 minutes
const LONG_BREAK = 15 * 60; // 15 minutes

export function useTimer(onSessionComplete?: (habitId: string | null, duration: number) => void) {
  const [sessions, setSessions] = useLocalStorage<TimerSession[]>("timerSessions", []);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [timeLeft, setTimeLeft] = useState(POMODORO_DURATION);
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback((habitId?: string) => {
    if (habitId !== undefined) {
      setSelectedHabitId(habitId);
    }
    setStatus("running");
    startTimeRef.current = Date.now();
  }, []);

  const pauseTimer = useCallback(() => {
    setStatus("paused");
    clearTimer();
  }, [clearTimer]);

  const resumeTimer = useCallback(() => {
    setStatus("running");
  }, []);

  const resetTimer = useCallback(() => {
    clearTimer();
    setStatus("idle");
    setTimeLeft(POMODORO_DURATION);
    setSelectedHabitId(null);
  }, [clearTimer]);

  const skipBreak = useCallback(() => {
    clearTimer();
    setStatus("idle");
    setTimeLeft(POMODORO_DURATION);
  }, [clearTimer]);

  const completeSession = useCallback(() => {
    const duration = POMODORO_DURATION - timeLeft;
    const durationMinutes = Math.ceil(duration / 60);

    if (durationMinutes > 0) {
      const session: TimerSession = {
        id: Math.random().toString(36).substring(2, 9),
        habitId: selectedHabitId,
        duration: durationMinutes,
        completedAt: new Date().toISOString(),
      };
      setSessions((prev) => [...prev, session]);

      if (onSessionComplete) {
        onSessionComplete(selectedHabitId, durationMinutes);
      }
    }

    const newSessionsCompleted = sessionsCompleted + 1;
    setSessionsCompleted(newSessionsCompleted);

    // Start break
    if (newSessionsCompleted % 4 === 0) {
      setTimeLeft(LONG_BREAK);
    } else {
      setTimeLeft(SHORT_BREAK);
    }
    setStatus("break");
  }, [timeLeft, selectedHabitId, sessionsCompleted, setSessions, onSessionComplete]);

  useEffect(() => {
    if (status === "running" || status === "break") {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearTimer();
            if (status === "running") {
              completeSession();
            } else {
              // Break finished
              setStatus("idle");
              return POMODORO_DURATION;
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearTimer();
  }, [status, clearTimer, completeSession]);

  const getTodaySessions = useCallback(() => {
    const today = format(new Date(), "yyyy-MM-dd");
    return sessions.filter((s) => s.completedAt.startsWith(today));
  }, [sessions]);

  const getTotalStudyTime = useCallback(() => {
    return sessions.reduce((acc, s) => acc + s.duration, 0);
  }, [sessions]);

  const getStudyTimeForHabit = useCallback((habitId: string) => {
    return sessions
      .filter((s) => s.habitId === habitId)
      .reduce((acc, s) => acc + s.duration, 0);
  }, [sessions]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return {
    status,
    timeLeft,
    formattedTime: formatTime(timeLeft),
    selectedHabitId,
    sessionsCompleted,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    skipBreak,
    setSelectedHabitId,
    getTodaySessions,
    getTotalStudyTime,
    getStudyTimeForHabit,
    sessions,
    POMODORO_DURATION,
    SHORT_BREAK,
    LONG_BREAK,
  };
}
