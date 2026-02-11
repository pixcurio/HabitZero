'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Habit, HabitEvent, HabitTemplate } from "@/lib/types";
import { Calendar, Target, AlertTriangle, Forward, Bot } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import SegmentedProgressBar from "./segmented-progress-bar";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { handleIncrement, logUrgeResisted, logMissedDay, logRelapse } from "@/lib/habit-actions";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useLocalStorage } from "@/hooks/use-local-storage";
import DeleteHabitDialog from "./delete-habit-dialog";

export default function HabitDetail({ habit, template }: { habit: Habit, template: HabitTemplate | null }) {
    const { toast } = useToast();
    const [habits, setHabits] = useLocalStorage<Habit[]>('habits', []);
    const [events, setEvents] = useLocalStorage<HabitEvent[]>('habit-events', []);

    const isCompleted = habit.status === 'completed';
    
    const onIncrement = () => {
      const { updatedHabit, newEvent } = handleIncrement(habit);
      const goalReached = updatedHabit.status === 'completed';
      
      setHabits(habits.map(h => h.id === habit.id ? { ...h, ...updatedHabit } : h));
      setEvents([...events, { ...newEvent, id: crypto.randomUUID() }]);

      if (goalReached && !isCompleted) {
        toast({
          title: `🎉 Goal Achieved!`,
          description: `You've completed your goal for "${habit.name}".`,
        });
      } else if (!goalReached) {
        toast({ title: "Won Today! 💪", description: "Another day, another step forward." });
      }
    };

    const onLogMissedDay = () => {
        const { updatedHabit, newEvent } = logMissedDay(habit);
        setHabits(habits.map(h => h.id === habit.id ? { ...h, ...updatedHabit } : h));
        setEvents([...events, { ...newEvent, id: crypto.randomUUID() }]);
        toast({
            title: "Missed Day Logged",
            description: "Don't worry, one day doesn't break a habit. Keep going!",
        });
    };

    const onLogUrgeResisted = () => {
        const { newEvent } = logUrgeResisted(habit);
        setEvents([...events, { ...newEvent, id: crypto.randomUUID() }]);
        toast({
            title: "Fought Urge! 🔥",
            description: "You've successfully resisted an urge. That's a huge win!",
        });
    };

    const onLogRelapse = () => {
        const { updatedHabit, newEvent } = logRelapse(habit);
        setHabits(habits.map(h => h.id === habit.id ? { ...h, ...updatedHabit } : h));
        setEvents([...events, { ...newEvent, id: crypto.randomUUID() }]);
        toast({
            title: "Relapse Logged",
            description: "It's okay. Every journey has its setbacks. Get back on track.",
            variant: "destructive",
        });
    };

    const renderActions = () => {
        if (isCompleted) return null;

        if (habit.habitType === 'build') {
            return (
                <div className="flex justify-between items-center w-full">
                    <Button variant="outline" onClick={onLogMissedDay} className="text-destructive hover:text-destructive hover:bg-destructive/5">
                        <Forward className="mr-2 h-4 w-4" />
                        Log Missed Day
                    </Button>
                    <Button onClick={onIncrement} className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold">
                        <span className="mr-2 text-lg">💪</span>
                        Won Today
                    </Button>
                </div>
            );
        }
        if (habit.habitType === 'break') {
            return (
                <div className="flex items-center justify-between">
                    <Button variant="outline" onClick={onLogRelapse} className="text-destructive hover:text-destructive hover:bg-destructive/5">
                        <AlertTriangle className="mr-2 h-4 w-4" />
                        Log Relapse
                    </Button>
                    <Button onClick={onLogUrgeResisted} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                        <span className="mr-2 text-lg">🔥</span>
                        Fought Urge
                    </Button>
                </div>
            );
        }
        return null;
    }


    return (
        <div className="space-y-8">
            <header className="space-y-4">
                <div>
                    <h1 className="text-3xl font-bold font-heading">{habit.name}</h1>
                    <p className="text-muted-foreground">Manage your habit and track your long-term progress.</p>
                </div>
                 {habit.habitType === 'break' && !isCompleted && (
                    <div className="border-t pt-4">
                        {renderActions()}
                    </div>
                )}
            </header>

            <div className="space-y-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Mastery Progress</CardTitle>
                        <CardDescription className={cn("transition-colors", isCompleted && "text-accent font-semibold")}>
                            {isCompleted ? "Goal Achieved! 🎉" : `Current streak: ${habit.currentStreakDays} day${habit.currentStreakDays === 1 ? '' : 's'}.`}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-center mb-4">
                            <span className="text-4xl font-bold text-primary">{habit.totalAccumulatedDays}</span>
                            <span className="text-muted-foreground"> / {habit.targetDays} total days</span>
                        </div>
                        <SegmentedProgressBar
                            laps={habit.laps}
                            currentStreak={habit.currentStreakDays}
                            targetDays={habit.targetDays}
                            totalAccumulatedDays={habit.totalAccumulatedDays}
                        />
                    </CardContent>
                </Card>

                <div className={cn("grid gap-6", habit.habitType === 'build' ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1")}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Habit Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="flex items-center gap-4">
                                <Badge variant={habit.habitType === 'build' ? 'default' : 'destructive'} className="capitalize shrink-0 text-sm py-1 px-3">
                                    {habit.habitType}
                                </Badge>
                                <div>
                                    <p className="font-semibold">Habit Type</p>
                                     {habit.habitType === 'break' && (
                                        <div className="flex items-center gap-1 text-sm text-accent font-semibold">
                                            <Bot className="h-4 w-4" />
                                            <span>Auto-tracking active!</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <Separator />
                            <div className="flex items-center gap-4">
                                <Target className="h-6 w-6 text-primary"/>
                                <div>
                                    <p className="font-semibold">Difficulty</p>
                                    <p className="text-muted-foreground">{habit.difficultyLevel} ({habit.difficultyScore})</p>
                                </div>
                            </div>
                            <Separator />
                            <div className="flex items-center gap-4">
                                <Calendar className="h-6 w-6 text-primary"/>
                                <div>
                                    <p className="font-semibold">Status</p>
                                    <p className="text-muted-foreground capitalize">{habit.status}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {habit.habitType === 'build' && (
                         <Card>
                            <CardHeader>
                                <CardTitle>Actions</CardTitle>
                                <CardDescription>Log your progress or challenges.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {renderActions()}
                            </CardContent>
                        </Card>
                    )}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>AI-Powered Strategy</CardTitle>
                        <CardDescription>Custom strategies based on the science of behavior change.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {template ? (
                            <Accordion type="single" collapsible className="w-full">
                                {template.cueRoutineRewardTemplate && <AccordionItem value="item-1">
                                    <AccordionTrigger>Cue, Routine, Reward</AccordionTrigger>
                                    <AccordionContent>
                                        <p className="whitespace-pre-wrap">{template.cueRoutineRewardTemplate}</p>
                                    </AccordionContent>
                                </AccordionItem>}
                                {template.motivationFrictionTemplate && <AccordionItem value="item-2">
                                    <AccordionTrigger>Motivation vs. Friction</AccordionTrigger>
                                    <AccordionContent>
                                        <p className="whitespace-pre-wrap">{template.motivationFrictionTemplate}</p>
                                    </AccordionContent>
                                </AccordionItem>}
                                {template.identityNotesTemplate && <AccordionItem value="item-3">
                                    <AccordionTrigger>Identity Note</AccordionTrigger>
                                    <AccordionContent>
                                       <p className="whitespace-pre-wrap">{template.identityNotesTemplate}</p>
                                    </AccordionContent>
                                </AccordionItem>}
                                {(template.recommendedReplacements?.length > 0 || template.recommendedSupportingActions?.length > 0) && <AccordionItem value="item-4">
                                    <AccordionTrigger>Recommended Actions</AccordionTrigger>
                                    <AccordionContent>
                                        <ul className="list-disc pl-5 space-y-2">
                                            {template.recommendedReplacements?.map((action, i) => (
                                                <li key={`rep-${i}`}>{action}</li>
                                            ))}
                                            {template.recommendedSupportingActions?.map((action, i) => (
                                                <li key={`sup-${i}`}>{action}</li>
                                            ))}
                                        </ul>
                                    </AccordionContent>
                                </AccordionItem>}
                            </Accordion>
                        ) : (
                            <p className="text-muted-foreground text-center py-4">No AI-powered strategy found for this habit.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
            
            <Separator />
            
            <div className="pt-2">
                 <Card className="border-destructive/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                            Danger Zone
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-semibold">Delete This Habit</p>
                                <p className="text-muted-foreground">Once you delete a habit, there is no going back. Please be certain.</p>
                            </div>
                            <div className="mt-4 sm:mt-0">
                                <DeleteHabitDialog habit={habit} />
                            </div>
                        </div>
                   </CardContent>
                </Card>
            </div>
        </div>
    );
}
