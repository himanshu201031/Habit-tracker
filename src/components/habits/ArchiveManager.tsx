import { memo, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { 
  Archive, 
  RotateCcw, 
  Trash2, 
  Clock,
  CheckCircle2,
  XCircle,
  Edit2,
  Plus
} from "lucide-react";
import { format, parseISO } from "date-fns";

interface ArchivedHabit {
  id: string;
  title: string;
  archivedAt: string;
}

interface AuditEntry {
  id: string;
  habitId: string;
  action: "created" | "updated" | "deleted" | "restored" | "completed" | "uncompleted";
  timestamp: string;
  details?: Record<string, unknown>;
}

interface ArchiveManagerProps {
  archivedHabits: ArchivedHabit[];
  auditLog: AuditEntry[];
  onRestore: (habitId: string) => void;
  onPermanentDelete: (habitId: string) => void;
}

const ACTION_CONFIG: Record<AuditEntry["action"], { icon: React.ComponentType<{ className?: string }>; label: string; color: string }> = {
  created: { icon: Plus, label: "Created", color: "text-green-400" },
  updated: { icon: Edit2, label: "Updated", color: "text-blue-400" },
  deleted: { icon: Trash2, label: "Archived", color: "text-red-400" },
  restored: { icon: RotateCcw, label: "Restored", color: "text-purple-400" },
  completed: { icon: CheckCircle2, label: "Completed", color: "text-primary" },
  uncompleted: { icon: XCircle, label: "Uncompleted", color: "text-muted-foreground" },
};

export const ArchiveManager = memo(function ArchiveManager({
  archivedHabits,
  auditLog,
  onRestore,
  onPermanentDelete,
}: ArchiveManagerProps) {
  const recentAudit = useMemo(() => auditLog.slice(0, 20), [auditLog]);

  return (
    <div className="space-y-6">
      {/* Archived Habits */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Archive className="w-5 h-5" />
            Archived Habits
            {archivedHabits.length > 0 && (
              <Badge variant="outline" className="ml-2">
                {archivedHabits.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {archivedHabits.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No archived habits. Deleted habits will appear here.
            </p>
          ) : (
            <div className="space-y-2">
              {archivedHabits.map((habit) => (
                <div
                  key={habit.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border"
                >
                  <div>
                    <span className="font-medium">{habit.title}</span>
                    <p className="text-xs text-muted-foreground">
                      Archived {format(parseISO(habit.archivedAt), "MMM d, yyyy")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onRestore(habit.id)}
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Restore
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => onPermanentDelete(habit.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Audit Log */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Activity Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px]">
            {recentAudit.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No activity recorded yet.
              </p>
            ) : (
              <div className="space-y-1">
                {recentAudit.map((entry, index) => {
                  const config = ACTION_CONFIG[entry.action];
                  const Icon = config.icon;
                  
                  return (
                    <div key={entry.id}>
                      <div className="flex items-center gap-3 py-2">
                        <div className={cn("w-6 h-6 rounded-full flex items-center justify-center bg-muted", config.color)}>
                          <Icon className="w-3 h-3" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">
                            <span className={config.color}>{config.label}</span>
                            {entry.details?.title && (
                              <span className="text-muted-foreground">
                                {" "}"{String(entry.details.title)}"
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(entry.timestamp), "MMM d, h:mm a")}
                          </p>
                        </div>
                      </div>
                      {index < recentAudit.length - 1 && <Separator />}
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
});
