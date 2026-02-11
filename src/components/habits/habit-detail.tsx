'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Habit, HabitEvent, HabitTemplate } from "@/lib/types";
import { Calendar, Edit, Target, Trash2, Zap, Plus, AlertTriangle, Forward } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import SegmentedProgressBar from "./segmented-progress-bar";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { handleIncrement, logCraving, logMissedDay, logRelapse } from "@/lib/habit-actions";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function HabitDetail({ habit, template }: { habit: Habit, template: HabitTemplate | null }) {
    const { toast } = useToast();
    const [habits, setHabits] = useLocalStorage<Habit[]>('habits', []);
    const [events, setEvents] = useLocalStorage<HabitEvent[]>('habit-events', []);

    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editedName, setEditedName] = useState(habit.name);

    useEffect(() => {
        setEditedName(habit.name);
    }, [habit.name]);

    const isCompleted = habit.status === 'completed';

    const handleSaveEdit = () => {
        if (editedName.trim() === "") {
            toast({
                variant: "destructive",
                title: "Invalid Name",
                description: "Habit name cannot be empty.",
            });
            return;
        }
        
        const updatedHabits = habits.map(h => 
            h.id === habit.id ? { ...h, name: editedName, updatedAt: new Date().toISOString() } : h
        );
        setHabits(updatedHabits);
        
        toast({
            title: "Habit Updated",
            description: `Your habit has been renamed to "${editedName}".`,
        });
        setIsEditDialogOpen(false);
    };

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
        toast({ title: "Progress Marked!", description: "Another day, another step forward." });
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

    const onLogCraving = () => {
        const { newEvent } = logCraving(habit);
        setEvents([...events, { ...newEvent, id: crypto.randomUUID() }]);
        toast({
            title: "Craving Logged",
            description: "You've successfully logged a craving. Stay strong!",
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
                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline"><Edit className="mr-2 h-4 w-4" /> Edit</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Edit Habit</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="name" className="text-right">
                                        Name
                                    </Label>
                                    <Input
                                        id="name"
                                        value={editedName}
                                        onChange={(e) => setEditedName(e.target.value)}
                                        className="col-span-3"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleSaveEdit}>Save changes</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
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
        </div>
    );
}
