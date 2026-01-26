
import NewHabitForm from "@/components/habits/new-habit-form";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";

export default function NewHabitPage() {
    return (
        <div className="max-w-2xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Define Your New Path</CardTitle>
                    <CardDescription>Answer a few questions to create a personalized plan for your new habit.</CardDescription>
                </CardHeader>
                <CardContent>
                    <NewHabitForm />
                </CardContent>
            </Card>
        </div>
    );
}

    