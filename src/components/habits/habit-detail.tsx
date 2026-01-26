import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Habit } from "@/lib/types";
import { Calendar, Edit, Target, Trash2 } from "lucide-react";
import HabitProgressChart from "./habit-progress-chart";
import { Badge } from "@/components/ui/badge";

export default function HabitDetail({ habit }: { habit: Habit }) {
    const completionPercentage = Math.round((habit.progress / habit.goal) * 100);

    return (
        <div className="space-y-8">
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline">{habit.name}</h1>
                    <p className="text-muted-foreground">Manage your habit and track your long-term progress.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline"><Edit className="mr-2 h-4 w-4" /> Edit</Button>
                    <Button variant="destructive"><Trash2 className="mr-2 h-4 w-4" /> Delete</Button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-1">
                    <CardHeader>
                        <CardTitle>Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <Target className="h-6 w-6 text-primary"/>
                            <div>
                                <p className="font-semibold">Goal</p>
                                <p className="text-muted-foreground">{habit.goal} {habit.unit}</p>
                            </div>
                        </div>
                        <Separator />
                        <div className="flex items-center gap-4">
                            <Calendar className="h-6 w-6 text-primary"/>
                            <div>
                                <p className="font-semibold">Frequency</p>
                                <p className="text-muted-foreground capitalize">{habit.frequency}</p>
                            </div>
                        </div>
                         <Separator />
                        <div className="flex items-center gap-4">
                             <div className="h-6 w-6 flex items-center justify-center">
                                 <span className="text-primary font-bold text-lg">%</span>
                             </div>
                            <div>
                                <p className="font-semibold">Today's Completion</p>
                                <Badge className="bg-accent text-accent-foreground hover:bg-accent">{completionPercentage}%</Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="md:col-span-2">
                    <HabitProgressChart habit={habit} />
                </div>
            </div>
        </div>
    );
}
