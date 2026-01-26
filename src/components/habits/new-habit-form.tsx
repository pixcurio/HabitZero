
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

// This is a temporary placeholder for the backend scoring engine.
const calculateHabitDetails = (values: FormValues) => {
    let score = 0;
    
    // Scoring based on the rubric
    const scoringMap = {
        frequency: { "many-times-day": 18, "daily": 12, "weekly": 5 },
        emotionalDependency: { "primary-coping": 18, "sometimes": 11, "little-connection": 4 },
        environmentalTriggers: { "many": 18, "few": 11, "rare": 4 },
        socialReinforcement: { "strong": 13, "neutral": 7, "discouraged": 2 },
        withdrawal: { "clear": 18, "mild": 11, "none": 4 }
    };
    
    score += scoringMap.frequency[values.frequency as keyof typeof scoringMap.frequency] || 0;
    score += scoringMap.emotionalDependency[values.emotionalDependency as keyof typeof scoringMap.emotionalDependency] || 0;
    score += scoringMap.environmentalTriggers[values.environmentalTriggers as keyof typeof scoringMap.environmentalTriggers] || 0;
    score += scoringMap.socialReinforcement[values.socialReinforcement as keyof typeof scoringMap.socialReinforcement] || 0;

    if (values.habitType === 'break' && values.withdrawal) {
        score += scoringMap.withdrawal[values.withdrawal as keyof typeof scoringMap.withdrawal] || 0;
    }

    let difficultyLevel: 'Simple' | 'Moderate' | 'Deep' = 'Simple';
    let targetDays = 30;

    if (score > 65) {
        difficultyLevel = 'Deep';
        targetDays = 180;
    } else if (score > 30) {
        difficultyLevel = 'Moderate';
        targetDays = 75;
    }

    return {
        difficultyScore: score,
        difficultyLevel,
        targetDays,
    };
};


export default function NewHabitForm() {
    const { toast } = useToast();
    const router = useRouter();
    const { firestore, user } = useFirebase();

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
        },
    });

    const habitType = form.watch("habitType");

    function onSubmit(values: FormValues) {
        if (!user || !firestore) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "You must be logged in to create a habit.",
            });
            return;
        }

        const { difficultyScore, difficultyLevel, targetDays } = calculateHabitDetails(values);
        
        const newHabit: Omit<Habit, 'id'> = {
            userId: user.uid,
            name: values.name,
            habitType: values.habitType,
            normalizedType: values.name.toLowerCase().replace(/\s+/g, '_'), // placeholder normalization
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
            templateId: 'template_placeholder', // Placeholder
        };

        const habitsCollection = collection(firestore, 'users', user.uid, 'habits');
        addDocumentNonBlocking(habitsCollection, newHabit);

        toast({
            title: "Habit Created!",
            description: `You're all set to start tracking "${values.name}".`,
        });
        router.push("/");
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
                          defaultValue={field.value}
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
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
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
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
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
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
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
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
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
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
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

                <Button type="submit" className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">Create Habit</Button>
            </form>
        </Form>
    );
}

    