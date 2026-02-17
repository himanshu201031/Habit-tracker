import { memo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { HABIT_TEMPLATES, HabitTemplate } from "@/data/habitTemplates";
import { cn } from "@/lib/utils";
import { 
  GraduationCap, Zap, Layout, Layers, Target, 
  ChevronRight, Sparkles, Check
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface TemplatePickerProps {
  onSelectTemplate: (template: HabitTemplate) => void;
  isOpen: boolean;
  onClose: () => void;
}

const TEMPLATE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  GraduationCap,
  Zap,
  Layout,
  Layers,
  Target,
};

export const TemplatePicker = memo(function TemplatePicker({
  onSelectTemplate,
  isOpen,
  onClose,
}: TemplatePickerProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<HabitTemplate | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleSelect = (template: HabitTemplate) => {
    setSelectedTemplate(template);
    setShowPreview(true);
  };

  const handleConfirm = () => {
    if (selectedTemplate) {
      onSelectTemplate(selectedTemplate);
      setShowPreview(false);
      setSelectedTemplate(null);
      onClose();
    }
  };

  const handleBack = () => {
    setShowPreview(false);
    setSelectedTemplate(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {showPreview ? selectedTemplate?.name : "Choose a Template"}
          </DialogTitle>
          <DialogDescription>
            {showPreview 
              ? `Preview the habits in "${selectedTemplate?.name}"`
              : "Start with a pre-built habit set or create your own"
            }
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {!showPreview ? (
            <motion.div
              key="templates"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid gap-3 py-4"
            >
              {HABIT_TEMPLATES.map((template) => {
                const IconComponent = TEMPLATE_ICONS[template.icon] || Target;
                
                return (
                  <Card
                    key={template.id}
                    className={cn(
                      "cursor-pointer transition-all hover:border-primary/50 hover:bg-muted/30",
                      template.color === "primary" && "hover:border-primary",
                      template.color === "secondary" && "hover:border-secondary",
                      template.color === "warning" && "hover:border-warning"
                    )}
                    onClick={() => handleSelect(template)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-xl flex items-center justify-center",
                          template.color === "primary" && "bg-primary/20 text-primary",
                          template.color === "secondary" && "bg-secondary/20 text-secondary",
                          template.color === "warning" && "bg-warning/20 text-warning"
                        )}>
                          <IconComponent className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{template.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {template.description}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {template.habits.length} habits
                            </Badge>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key="preview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="py-4"
            >
              <div className="space-y-2 mb-4">
                <p className="text-sm text-muted-foreground">
                  {selectedTemplate?.description}
                </p>
              </div>
              
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {selectedTemplate?.habits.map((habit, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border"
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center",
                      habit.color === "primary" && "bg-primary/20 text-primary",
                      habit.color === "secondary" && "bg-secondary/20 text-secondary",
                      habit.color === "warning" && "bg-warning/20 text-warning"
                    )}>
                      <Check className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <span className="font-medium text-sm">{habit.title}</span>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className={cn(
                          habit.difficulty === "easy" && "text-green-400",
                          habit.difficulty === "medium" && "text-yellow-400",
                          habit.difficulty === "hard" && "text-red-400"
                        )}>
                          {habit.difficulty}
                        </span>
                        <span>•</span>
                        <span>{habit.schedule.type}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <DialogFooter>
          {showPreview ? (
            <>
              <Button variant="outline" onClick={handleBack}>
                Back
              </Button>
              <Button onClick={handleConfirm} className="gradient-primary text-primary-foreground">
                Use This Template
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});
