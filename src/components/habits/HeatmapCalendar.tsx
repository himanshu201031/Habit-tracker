import { memo, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Habit, DailyProgress } from "@/types/habits";
import { format, subDays, startOfWeek, addDays, parseISO, isSameDay } from "date-fns";
import { cn } from "@/lib/utils";
import { Flame } from "lucide-react";

interface HeatmapCalendarProps {
  habits: Habit[];
  progress: DailyProgress[];
  weeks?: number;
}

export const HeatmapCalendar = memo(function HeatmapCalendar({
  habits,
  progress,
  weeks = 12,
}: HeatmapCalendarProps) {
  const heatmapData = useMemo(() => {
    const today = new Date();
    const startDate = subDays(startOfWeek(today), (weeks - 1) * 7);
    const data: { date: Date; dateStr: string; level: number; completed: number; total: number }[] = [];

    for (let i = 0; i < weeks * 7; i++) {
      const currentDate = addDays(startDate, i);
      const dateStr = format(currentDate, "yyyy-MM-dd");
      
      // Don't show future dates
      if (currentDate > today) {
        data.push({ date: currentDate, dateStr, level: -1, completed: 0, total: 0 });
        continue;
      }

      const dayProgress = progress.filter(p => p.date === dateStr && p.completed);
      const completed = dayProgress.length;
      const total = habits.length;
      
      let level = 0;
      if (total > 0) {
        const percentage = (completed / total) * 100;
        if (percentage === 0) level = 0;
        else if (percentage < 25) level = 1;
        else if (percentage < 50) level = 2;
        else if (percentage < 75) level = 3;
        else if (percentage < 100) level = 4;
        else level = 5;
      }

      data.push({ date: currentDate, dateStr, level, completed, total });
    }

    return data;
  }, [habits, progress, weeks]);

  // Group data by weeks
  const weeklyData = useMemo(() => {
    const weeksArr: typeof heatmapData[] = [];
    for (let i = 0; i < weeks; i++) {
      weeksArr.push(heatmapData.slice(i * 7, (i + 1) * 7));
    }
    return weeksArr;
  }, [heatmapData, weeks]);

  const getLevelColor = (level: number) => {
    switch (level) {
      case -1: return "bg-transparent";
      case 0: return "bg-muted/30";
      case 1: return "bg-primary/20";
      case 2: return "bg-primary/40";
      case 3: return "bg-primary/60";
      case 4: return "bg-primary/80";
      case 5: return "bg-primary";
      default: return "bg-muted/30";
    }
  };

  const months = useMemo(() => {
    const monthLabels: { month: string; colStart: number }[] = [];
    let lastMonth = "";
    
    weeklyData.forEach((week, weekIndex) => {
      const firstDay = week[0];
      if (firstDay) {
        const monthName = format(firstDay.date, "MMM");
        if (monthName !== lastMonth) {
          monthLabels.push({ month: monthName, colStart: weekIndex });
          lastMonth = monthName;
        }
      }
    });
    
    return monthLabels;
  }, [weeklyData]);

  const today = new Date();

  return (
    <Card className="border-border">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Flame className="w-5 h-5 text-primary" />
          Activity Heatmap
        </CardTitle>
      </CardHeader>
      <CardContent>
        <TooltipProvider delayDuration={100}>
          <div className="overflow-x-auto">
            {/* Month labels */}
            <div className="flex gap-1 mb-1 ml-8">
              {months.map((m, i) => (
                <div
                  key={i}
                  className="text-xs text-muted-foreground"
                  style={{ 
                    marginLeft: i === 0 ? 0 : `${(m.colStart - (months[i - 1]?.colStart || 0) - 1) * 14}px`,
                  }}
                >
                  {m.month}
                </div>
              ))}
            </div>
            
            <div className="flex gap-1">
              {/* Day labels */}
              <div className="flex flex-col gap-1 mr-1">
                <div className="h-3 text-xs text-muted-foreground">Sun</div>
                <div className="h-3 text-xs text-muted-foreground"></div>
                <div className="h-3 text-xs text-muted-foreground">Tue</div>
                <div className="h-3 text-xs text-muted-foreground"></div>
                <div className="h-3 text-xs text-muted-foreground">Thu</div>
                <div className="h-3 text-xs text-muted-foreground"></div>
                <div className="h-3 text-xs text-muted-foreground">Sat</div>
              </div>
              
              {/* Heatmap grid */}
              <div className="flex gap-[3px]">
                {weeklyData.map((week, weekIndex) => (
                  <div key={weekIndex} className="flex flex-col gap-[3px]">
                    {week.map((day, dayIndex) => (
                      <Tooltip key={`${weekIndex}-${dayIndex}`}>
                        <TooltipTrigger asChild>
                          <div
                            className={cn(
                              "w-3 h-3 rounded-sm transition-all hover:ring-2 hover:ring-primary/50",
                              getLevelColor(day.level),
                              isSameDay(day.date, today) && "ring-2 ring-primary"
                            )}
                          />
                        </TooltipTrigger>
                        {day.level >= 0 && (
                          <TooltipContent>
                            <div className="text-xs">
                              <p className="font-medium">{format(day.date, "MMM d, yyyy")}</p>
                              <p className="text-muted-foreground">
                                {day.completed}/{day.total} habits completed
                                {day.completed === day.total && day.total > 0 && " 🎉"}
                              </p>
                            </div>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            
            {/* Legend */}
            <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
              <span>Less</span>
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className={cn("w-3 h-3 rounded-sm", getLevelColor(level))}
                  />
                ))}
              </div>
              <span>More</span>
            </div>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
});
