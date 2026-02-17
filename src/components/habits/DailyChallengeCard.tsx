import { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DailyChallenge } from "@/types/habits";
import { Sparkles, Check, Gift } from "lucide-react";

interface DailyChallengeCardProps {
  challenge: DailyChallenge | null;
  onComplete: () => void;
}

export const DailyChallengeCard = memo(function DailyChallengeCard({
  challenge,
  onComplete,
}: DailyChallengeCardProps) {
  if (!challenge) return null;

  return (
    <Card className="border-border bg-gradient-to-br from-card to-secondary/10">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-purple flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <CardTitle className="text-lg">Daily Challenge</CardTitle>
          </div>
          <div className="flex items-center gap-1 text-sm text-primary font-medium">
            <Gift className="w-4 h-4" />
            +{challenge.points} pts
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <h3 className="font-semibold mb-1">{challenge.title}</h3>
        <p className="text-sm text-muted-foreground mb-4">{challenge.description}</p>
        
        {challenge.completed ? (
          <div className="flex items-center gap-2 text-primary">
            <Check className="w-5 h-5" />
            <span className="font-medium">Challenge Completed!</span>
          </div>
        ) : (
          <Button 
            onClick={onComplete}
            className="gradient-primary text-primary-foreground"
          >
            Mark as Complete
          </Button>
        )}
      </CardContent>
    </Card>
  );
});
