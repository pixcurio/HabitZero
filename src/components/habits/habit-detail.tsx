'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Habit } from "@/lib/types";
import { Calendar, Edit, Target, Trash2, Zap, Plus, AlertTriangle, Forward } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import SegmentedProgressBar from "./segmented-progress-bar";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useFirestore } from "@/firebase";
import { handleIncrement, logCraving, logMissedDay, logRelapse } from "@/lib/habit-actions";


export default function HabitDetail({ habit }: { habit: Habit }) {
    const { toast } = useToast();
    const firestore = useFirestore();

    const isCompleted = habit.status === 'completed';

    const onIncrement = () => {
      const { goalReached, completed } = handleIncrement(firestore, habit);
      if (goalReached && !completed) {
        toast({
          title: `🎉 Goal Achieved!`,
          description: `You've completed your goal for "${habit.name}".`,
        });
      } else if (!goalReached) {
        toast({ title: "Progress Marked!", description: "Another day, another step forward." });
      }
    };

    const onLogMissedDay = () => {
        logMissedDay(firestore, habit);
        toast({
            title: "Missed Day Logged",
            description: "Don't worry, one day doesn't break a habit. Keep going!",
        });
    };

    const onLogCraving = () => {
        logCraving(firestore, habit);
        toast({
            title: "Craving Logged",
            description: "You've successfully logged a craving. Stay strong!",
        });
    };

    const onLogRelapse = () => {
        logRelapse(firestore, habit);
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
                <div className="grid grid-cols-2 gap-4">
                    <Button onClick={onIncrement}>
                        <Plus className="mr-2 h-4 w-4" />
                        Mark as Done
                    </Button>
                    <Button variant="outline" onClick={onLogMissedDay}>
                        <Forward className="mr-2 h-4 w-4" />
                        Log Missed Day
                    </Button>
                </div>
            );
        }
        if (habit.habitType === 'break') {
            return (
                <div className="grid grid-cols-2 gap-4">
                     <Button onClick={onLogCraving}>
                        <Zap className="mr-2 h-4 w-4 text-yellow-400" />
                        Log Craving
                    </Button>
                    <Button variant="destructive" onClick={onLogRelapse}>
                        <AlertTriangle className="mr-2 h-4 w-4" />
                        Log Relapse
                    </Button>
                </div>
            );
        }
        return null;
    }


    return (
        <div className="space-y-8">
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">{habit.name}</h1>
                    <p className="text-muted-foreground">Manage your habit and track your long-term progress.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline"><Edit className="mr-2 h-4 w-4" /> Edit</Button>
                    <Button variant="destructive" onClick={() => toast({title: "Delete not implemented", variant: "destructive"})}><Trash2 className="mr-2 h-4 w-4" /> Delete</Button>
                </div>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                    <Card>
                        <CardHeader>
                            <CardTitle>Actions</CardTitle>
                            <CardDescription>Log your progress or challenges.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {renderActions()}
                        </CardContent>
                    </Card>
                </div>

                {/* Placeholder for future sections from the blueprint */}
                <Card>
                    <CardHeader>
                        <CardTitle>AI-Generated Plan</CardTitle>
                        <CardDescription>Strategies and insights tailored to your habit. (Coming soon)</CardDescription>
                    </CardHeader>
                    <CardContent className="text-muted-foreground">
                        <p>This section will contain AI-generated content based on the habit template, including:</p>
                        <ul className="list-disc pl-5 mt-2 space-y-1">
                            <li>Cue-Routine-Reward analysis</li>
                            <li>Motivation vs. Friction insights</li>
                            <li>Identity notes</li>
                            <li>Relapse risk assessment</li>
                            <li>Recommended replacement actions</li>
                        </ul>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
