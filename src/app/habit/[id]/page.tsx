import HabitDetail from "@/components/habits/habit-detail";
import { placeholderHabits } from "@/lib/placeholder-data";
import { notFound } from "next/navigation";

export default function HabitDetailPage({ params }: { params: { id: string } }) {
    const habit = placeholderHabits.find(h => h.id === params.id);

    if (!habit) {
        notFound();
    }
    
    return <HabitDetail habit={habit} />;
}

export async function generateStaticParams() {
    return placeholderHabits.map((habit) => ({
      id: habit.id,
    }));
}
