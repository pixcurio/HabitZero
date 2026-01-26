
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useFirebase } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Habit } from "@/lib/types";
import { onHabitCreate } from "@/ai/flows/on-habit-create";
import { useState } from "react";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  habitType: z.enum(["build", "break"], {
    required_error: "You need to select a habit type.",
  }),
  name: z.string().min(2, {
    message: "Habit name must be at least 2 characters.",
  }),
  frequency: z.string({ required_error: "Please select a frequency." }),
  emotionalDependency: z.string({ required_error: "Please make a selection." }),
  environmentalTriggers: z.string({ required_error: "Please make a selection." }),
  socialReinforcement: z.string({ required_error: "Please make a selection." }),
  withdrawal: z.string().optional(),
}).refine(data => {
    // Withdrawal is only required for 'break' habits
    if (data.habitType === 'break') {
        return data.withdrawal !== undefined;
    }
    return true;
}, {
    message: "Please make a selection about withdrawal.",
    path: ["withdrawal"],
});

type FormValues = z.infer<typeof formSchema>;


export default function NewHabitForm() {
    const { toast } = useToast();
    const router = useRouter();
    const { firestore, user } = useFirebase();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
        },
    });

    const habitType = form.watch("habitType");

    async function onSubmit(values: FormValues) {
        if (!user || !firestore) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "You must be logged in to create a habit.",
            });
            return;
        }

        setIsSubmitting(true);

        try {
            const { difficultyScore, difficultyLevel, targetDays, normalizedType } = await onHabitCreate(values);
            
            const newHabit: Omit<Habit, 'id'> = {
                userId: user.uid,
                name: values.name,
                habitType: values.habitType,
                normalizedType: normalizedType,
                difficultyScore,
                difficultyLevel,
                targetDays,
                currentStreakDays: 0,
                totalAccumulatedDays: 0,
                laps: [],
                negativeEventCount: 0,
                relapseRiskScore: difficultyScore, // Initial risk is based on difficulty
                status: 'active',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                templateId: `template_${normalizedType}_${difficultyLevel.toLowerCase()}`, // Placeholder
            };

            const habitsCollection = collection(firestore, 'users', user.uid, 'habits');
            addDocumentNonBlocking(habitsCollection, newHabit);

            toast({
                title: "Habit Created!",
                description: `The AI-powered plan for "${values.name}" is ready.`,
            });
            router.push("/");

        } catch (error) {
            console.error("Failed to create habit:", error);
            toast({
                variant: "destructive",
                title: "Uh oh! Something went wrong.",
                description: "Could not create habit. The AI model might be busy. Please try again later.",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>What is the habit?</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Late night scrolling" {...field} />
                            </FormControl>
                            <FormDescription>
                                A short, clear name for your new habit.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                <FormField
                  control={form.control}
                  name="habitType"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Is this a habit you want to build or break?</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="flex flex-col space-y-1"
                        >
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="build" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              Build a new good habit
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="break" />
                            </FormControl>
                            <FormLabel className="font-normal">
                              Break a bad habit
                            </FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="frequency"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>How often does this habit occur?</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex flex-col space-y-1">
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="many-times-day" /></FormControl>
                            <FormLabel className="font-normal">Many times per day</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="daily" /></FormControl>
                            <FormLabel className="font-normal">Daily</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="weekly" /></FormControl>
                            <FormLabel className="font-normal">Weekly or occasionally</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="emotionalDependency"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>How much is this habit tied to emotional regulation?</FormLabel>
                       <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex flex-col space-y-1">
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="primary-coping" /></FormControl>
                            <FormLabel className="font-normal">It's a primary coping mechanism for stress or comfort</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="sometimes" /></FormControl>
                            <FormLabel className="font-normal">I sometimes use it for emotional relief</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="little-connection" /></FormControl>
                            <FormLabel className="font-normal">It has little to no emotional connection</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                 <FormField
                  control={form.control}
                  name="environmentalTriggers"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>How many environmental cues trigger the habit?</FormLabel>
                       <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex flex-col space-y-1">
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="many" /></FormControl>
                            <FormLabel className="font-normal">Many triggers across different contexts (home, work, social)</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="few" /></FormControl>
                            <FormLabel className="font-normal">A few predictable triggers</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="rare" /></FormControl>
                            <FormLabel className="font-normal">Rare or very limited triggers</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="socialReinforcement"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Does your social environment encourage the habit?</FormLabel>
                       <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex flex-col space-y-1">
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="strong" /></FormControl>
                            <FormLabel className="font-normal">Yes, my friends/family/colleagues also do it</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="neutral" /></FormControl>
                            <FormLabel className="font-normal">It's a neutral environment</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0">
                            <FormControl><RadioGroupItem value="discouraged" /></FormControl>
                            <FormLabel className="font-normal">No, it's socially discouraged</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {habitType === 'break' && (
                    <FormField
                      control={form.control}
                      name="withdrawal"
                      render={({ field }) => (
                        <FormItem className="space-y-3">
                          <FormLabel>Does stopping cause physiological withdrawal symptoms?</FormLabel>
                           <FormControl>
                            <RadioGroup onValueChange={field.onChange} value={field.value} className="flex flex-col space-y-1">
                              <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl><RadioGroupItem value="clear" /></FormControl>
                                <FormLabel className="font-normal">Yes, clear withdrawal symptoms (e.g., headaches, irritability)</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl><RadioGroupItem value="mild" /></FormControl>
                                <FormLabel className="font-normal">Mild discomfort</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl><RadioGroupItem value="none" /></FormControl>
                                <FormLabel className="font-normal">No withdrawal symptoms</FormLabel>
                              </FormItem>
                            </RadioGroup>
                           </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                )}

                <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSubmitting ? "Creating Plan..." : "Create Habit"}
                </Button>
            </form>
        </Form>
    );
}

    
