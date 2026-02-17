import { memo } from "react";
import { Button } from "@/components/ui/button";
import { HabitCategory } from "@/types/habits";
import { cn } from "@/lib/utils";
import { Code2, BookOpen, Target, Layers } from "lucide-react";

interface CategoryFilterProps {
  selected: HabitCategory | "all";
  onChange: (category: HabitCategory | "all") => void;
}

const CATEGORIES: { value: HabitCategory | "all"; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: "all", label: "All", icon: Layers },
  { value: "coding", label: "Coding", icon: Code2 },
  { value: "theory", label: "Theory", icon: BookOpen },
  { value: "practice", label: "Practice", icon: Target },
];

export const CategoryFilter = memo(function CategoryFilter({
  selected,
  onChange,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map(({ value, label, icon: Icon }) => (
        <Button
          key={value}
          variant={selected === value ? "default" : "outline"}
          size="sm"
          onClick={() => onChange(value)}
          className={cn(
            "gap-1.5",
            selected === value && "gradient-primary text-primary-foreground"
          )}
        >
          <Icon className="w-3.5 h-3.5" />
          {label}
        </Button>
      ))}
    </div>
  );
});
