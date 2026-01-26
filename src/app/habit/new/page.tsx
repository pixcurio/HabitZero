import NewHabitForm from "@/components/habits/new-habit-form";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";

export default function NewHabitPage() {
    return (
        <div className="max-w-2xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Create a New Habit</CardTitle>
                    <CardDescription>What new positive change will you make in your life?</CardDescription>
                </CardHeader>
                <CardContent>
                    <NewHabitForm />
                </CardContent>
            </Card>
        </div>
    );
}
