import { z } from "zod";

export const RecipeSchema = z.object({
  _id: z.string().optional(),
  dietPlanId: z.string(),
  userId: z.string(),
  day: z.number().min(1).max(7),
  mealType: z.enum(["breakfast", "lunch", "dinner"]),
  title: z.string().min(3),
  ingredients: z.array(z.string()).min(1),
  steps: z.array(z.string()).min(1),
  instructions: z.array(z.string()).min(1),
  nutrition: z.object({
    calories: z.number().min(0),
    protein: z.string().regex(/^\d+g$/),
    carbohydrates: z.string().regex(/^\d+g$/),
    fats: z.string().regex(/^\d+g$/)
  }),
  image: z.string().optional(),
  status: z.enum(["pending", "processing", "completed", "failed"]),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional()
});

export type Recipe = z.infer<typeof RecipeSchema>;