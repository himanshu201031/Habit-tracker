import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  LayoutDashboard,
  Calendar as CalendarIcon,
  BarChart3,
  Settings,
  Compass,
  Bell,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, addDays, subDays, isToday } from "date-fns";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/weekly", label: "Weekly", icon: CalendarIcon },
  { path: "/analytics", label: "Analytics", icon: BarChart3 },
  { path: "/settings", label: "Settings", icon: Settings },
];

interface AppHeaderProps {
  selectedDate?: Date;
  onDateChange?: (date: Date) => void;
  missedHabitsCount?: number;
  userName?: string;
  avatarUrl?: string | null;
}

export function AppHeader({
  selectedDate = new Date(),
  onDateChange,
  missedHabitsCount = 0,
  userName = "User",
  avatarUrl,
}: AppHeaderProps) {
  const location = useLocation();
  const [calendarOpen, setCalendarOpen] = useState(false);

  const handlePreviousDay = () => {
    onDateChange?.(subDays(selectedDate, 1));
  };

  const handleNextDay = () => {
    const tomorrow = addDays(selectedDate, 1);
    if (tomorrow <= new Date()) {
      onDateChange?.(tomorrow);
    }
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      onDateChange?.(date);
      setCalendarOpen(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-2xl gradient-purple flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-300">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col leading-none hidden sm:flex">
            <span className="font-bold text-lg tracking-tight">Consistency</span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-primary font-bold">Compass</span>
          </div>
        </Link>

        {/* Date Selector (Center) */}
        {onDateChange && (
          <div className="flex items-center gap-1 bg-muted/50 rounded-full px-1 py-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={handlePreviousDay}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "h-8 px-3 rounded-full text-sm font-medium",
                    isToday(selectedDate) && "text-primary"
                  )}
                >
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  {isToday(selectedDate)
                    ? "Today"
                    : format(selectedDate, "MMM d, yyyy")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  disabled={(date) => date > new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={handleNextDay}
              disabled={isToday(selectedDate)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-1 mr-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "gap-2",
                      isActive && "bg-primary/10 text-primary"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    <span className="hidden lg:inline">{item.label}</span>
                  </Button>
                </Link>
              );
            })}
          </nav>

          {/* Notification Bell */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                {missedHabitsCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
                    {missedHabitsCount > 9 ? "9+" : missedHabitsCount}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              {missedHabitsCount > 0 ? (
                <>
                  <div className="px-4 py-3 border-b border-border">
                    <p className="text-sm font-medium">Notifications</p>
                    <p className="text-xs text-muted-foreground">
                      {missedHabitsCount} habits need attention
                    </p>
                  </div>
                  <DropdownMenuItem className="py-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-warning/20 flex items-center justify-center flex-shrink-0">
                        <Bell className="w-4 h-4 text-warning" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Habits Reminder</p>
                        <p className="text-xs text-muted-foreground">
                          You have {missedHabitsCount} incomplete habits today
                        </p>
                      </div>
                    </div>
                  </DropdownMenuItem>
                </>
              ) : (
                <div className="px-4 py-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    No new notifications
                  </p>
                </div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Profile Avatar */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={avatarUrl || undefined} alt={userName} />
                  <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                    {getInitials(userName)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-medium">{userName}</p>
                <p className="text-xs text-muted-foreground">Habit Tracker User</p>
              </div>
              <DropdownMenuItem asChild>
                <Link to="/settings" className="gap-2">
                  <User className="w-4 h-4" />
                  Profile Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="gap-2 text-destructive focus:text-destructive">
                <LogOut className="w-4 h-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Navigation */}
          <nav className="flex md:hidden items-center gap-1 ml-2">
            {navItems.slice(0, 3).map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-9 w-9",
                      isActive && "bg-primary/10 text-primary"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                  </Button>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
