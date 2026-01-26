'use server';
/**
 * @fileOverview A flow for classifying and scoring a new habit based on user input.
 *
 * - onHabitCreate - Analyzes user input to generate habit difficulty and a plan.
 * - OnHabitCreateInput - The input type for the onHabitCreate function.
 * - OnHabitCreateOutput - The return type for the onHabitCreate function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const OnHabitCreateInputSchema = z.object({
  habitType: z.enum(["build", "break"]),
  name: z.string(),
  frequency: z.string(),
  emotionalDependency: z.string(),
  environmentalTriggers: z.string(),
  socialReinforcement: z.string(),
  withdrawal: z.string().optional(),
});
export type OnHabitCreateInput = z.infer<typeof OnHabitCreateInputSchema>;

export const OnHabitCreateOutputSchema = z.object({
  normalizedType: z.string().describe('A lowercase, snake_cased version of the habit name (e.g., "late_night_scrolling").'),
  difficultyScore: z.number().describe('The total difficulty score calculated from the rubric.'),
  difficultyLevel: z.enum(['Simple', 'Moderate', 'Deep']).describe("The habit's difficulty level."),
  targetDays: z.number().describe('The recommended number of days to complete the habit.'),
});
export type OnHabitCreateOutput = z.infer<typeof OnHabitCreateOutputSchema>;


export async function onHabitCreate(input: OnHabitCreateInput): Promise<OnHabitCreateOutput> {
  return onHabitCreateFlow(input);
}

const scoringPrompt = ai.definePrompt({
  name: 'habitScoringPrompt',
  input: { schema: OnHabitCreateInputSchema },
  output: { schema: OnHabitCreateOutputSchema },
  prompt: `You are a behavioral psychologist tasked with creating a science-backed habit plan. A user has submitted the following information about a habit they want to change. Your job is to analyze their answers, calculate a difficulty score based on a specific rubric, determine the habit's difficulty level, and suggest a realistic target timeline.

**User's Answers:**
- Habit Name: {{name}}
- Habit Type: {{habitType}}
- Frequency: {{frequency}}
- Emotional Dependency: {{emotionalDependency}}
- Environmental Triggers: {{environmentalTriggers}}
- Social Reinforcement: {{socialReinforcement}}
{{#if withdrawal}}
- Withdrawal Symptoms: {{withdrawal}}
{{/if}}

**Scoring Rubric & Logic**

You must score the habit based on the user's answers, mapping them to points for each dimension.

1.  **Frequency and Automaticity (0-20 points)**
    - "many-times-day": 18 points
    - "daily": 12 points
    - "weekly": 5 points

2.  **Emotional Dependency (0-20 points)**
    - "primary-coping": 18 points
    - "sometimes": 11 points
    - "little-connection": 4 points

3.  **Environmental Triggers (0-20 points)**
    - "many": 18 points
    - "few": 11 points
    - "rare": 4 points

4.  **Social Reinforcement (0-13 points)**
    - "strong": 13 points
    - "neutral": 7 points
    - "discouraged": 2 points

5.  **Physiological Withdrawal (0-20 points, only for 'break' habits)**
    - "clear": 18 points
    - "mild": 11 points
    - "none": 4 points

**Calculation Steps:**
1. Sum the points for each dimension based on the user's answers.
2. Based on the total score, determine the difficulty level:
   - 0–30: Simple
   - 31–65: Moderate
   - 66+: Deep
3. Based on the difficulty level, determine the target days:
   - Simple: 30 days
   - Moderate: 75 days
   - Deep: 180 days

**Your Task:**
Based on the user's answers and the rubric, provide a JSON object with the following fields:
- \`normalizedType\`: A lowercase, snake_cased version of the habit name (e.g., "late_night_scrolling").
- \`difficultyScore\`: The total score calculated from the rubric.
- \`difficultyLevel\`: The corresponding level ('Simple', 'Moderate', or 'Deep').
- \`targetDays\`: The recommended number of days based on the difficulty level.

Return ONLY the JSON object.`,
});

const onHabitCreateFlow = ai.defineFlow(
  {
    name: 'onHabitCreateFlow',
    inputSchema: OnHabitCreateInputSchema,
    outputSchema: OnHabitCreateOutputSchema,
  },
  async (input) => {
    const { output } = await scoringPrompt(input);
    if (!output) {
      throw new Error('Failed to get scoring from AI');
    }
    return output;
  }
);
