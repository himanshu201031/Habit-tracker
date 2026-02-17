import { memo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Plus, 
  Focus, 
  Timer, 
  BarChart3, 
  Sparkles,
  LayoutTemplate,
  Calendar,
  Settings
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

interface QuickActionsMenuProps {
  onAddHabit: () => void;
  onStartFocus: () => void;
  onStartTimer: () => void;
}

export const QuickActionsMenu = memo(function QuickActionsMenu({
  onAddHabit,
  onStartFocus,
  onStartTimer,
}: QuickActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    { 
      label: "Add Habit", 
      icon: Plus, 
      onClick: onAddHabit,
      color: "text-primary",
      shortcut: "A"
    },
    { 
      label: "Focus Mode", 
      icon: Focus, 
      onClick: onStartFocus,
      color: "text-secondary",
      shortcut: "F"
    },
    { 
      label: "Start Timer", 
      icon: Timer, 
      onClick: onStartTimer,
      color: "text-warning",
      shortcut: "T"
    },
  ];

  const navActions = [
    { label: "Analytics", icon: BarChart3, to: "/analytics" },
    { label: "Weekly View", icon: Calendar, to: "/weekly" },
    { label: "Settings", icon: Settings, to: "/settings" },
  ];

  return (
    <>
      {/* Desktop Quick Actions Bar */}
      <div className="hidden md:flex items-center gap-2">
        {actions.map((action) => (
          <Button
            key={action.label}
            variant="outline"
            size="sm"
            onClick={action.onClick}
            className="gap-1.5"
          >
            <action.icon className={cn("w-4 h-4", action.color)} />
            {action.label}
          </Button>
        ))}
      </div>

      {/* Mobile FAB */}
      <div className="md:hidden fixed bottom-6 right-6 z-40">
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
          <DropdownMenuTrigger asChild>
            <motion.button
              className={cn(
                "w-14 h-14 rounded-full shadow-lg flex items-center justify-center",
                "gradient-primary text-primary-foreground glow-primary",
                "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
              )}
              whileTap={{ scale: 0.95 }}
              animate={{ rotate: isOpen ? 45 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <Plus className="w-6 h-6" />
            </motion.button>
          </DropdownMenuTrigger>
          
          <AnimatePresence>
            {isOpen && (
              <DropdownMenuContent 
                align="end" 
                side="top" 
                sideOffset={16}
                className="w-56"
                asChild
              >
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                >
                  {actions.map((action) => (
                    <DropdownMenuItem
                      key={action.label}
                      onClick={action.onClick}
                      className="gap-3 py-3"
                    >
                      <action.icon className={cn("w-5 h-5", action.color)} />
                      <span className="flex-1">{action.label}</span>
                      <kbd className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                        {action.shortcut}
                      </kbd>
                    </DropdownMenuItem>
                  ))}
                  
                  <DropdownMenuSeparator />
                  
                  {navActions.map((action) => (
                    <DropdownMenuItem key={action.label} asChild>
                      <Link to={action.to} className="gap-3 py-3">
                        <action.icon className="w-5 h-5 text-muted-foreground" />
                        <span>{action.label}</span>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </motion.div>
              </DropdownMenuContent>
            )}
          </AnimatePresence>
        </DropdownMenu>
      </div>
    </>
  );
});
