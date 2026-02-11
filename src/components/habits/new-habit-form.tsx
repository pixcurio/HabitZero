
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
import { collection, doc, serverTimestamp } from "firebase/firestore";
import { addDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import type { Habit, HabitTemplate } from "@/lib/types";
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
            
            const templateId = `template_${normalizedType}_${difficultyLevel.toLowerCase()}`;
            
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
                relapseRiskScore: difficultyScore,
                relapseRiskLevel: 'low',
                status: 'active',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                templateId: templateId,
            };

            const newHabitTemplate: Omit<HabitTemplate, 'id'> = {
                habitType: values.habitType,
                normalizedType: normalizedType,
                difficultyLevel: difficultyLevel,
                defaultTargetDays: targetDays,
                cueRoutineRewardTemplate: "This is a placeholder for the cue, routine, and reward loop. The AI will generate a detailed strategy here.",
                motivationFrictionTemplate: "This is a placeholder for the motivation vs. friction analysis. The AI will provide insights on how to make your habit easier to stick with.",
                identityNotesTemplate: "This is a placeholder for identity-related notes. The AI will help you connect this habit to the person you want to become.",
                relapseRiskProfile: "This is a placeholder for the relapse risk profile. The AI will outline potential challenges and how to overcome them.",
                recommendedReplacements: ["Placeholder action 1", "Placeholder action 2"],
                recommendedSupportingActions: ["Placeholder support action 1"],
                microSupportMessages: ["You can do it!", "One day at a time.", "Progress, not perfection."],
                triggerTags: ["morning", "work", "stress"],
                cravingQuestions: ["What are you feeling right now?", "What's the real need behind this craving?"],
                relapseOrMissQuestions: ["What was the trigger?", "How can you handle this trigger differently next time?"],
                strategyBlocks: ["Mindfulness exercises", "If-then planning"],
                version: 1,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                difficultyScoreRange: { min: 0, max: 0},
            };

            const habitsCollection = collection(firestore, 'users', user.uid, 'habits');
            const templateRef = doc(firestore, 'habitTemplates', templateId);

            addDocumentNonBlocking(habitsCollection, newHabit);
            setDocumentNonBlocking(templateRef, newHabitTemplate, { merge: true });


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

                <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90">
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSubmitting ? "Creating Plan..." : "Create Habit"}
                </Button>
            </form>
        </Form>
    );
}

    
