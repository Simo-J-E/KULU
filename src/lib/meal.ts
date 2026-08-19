import { z } from 'zod'

export const mealSchema = z.object({
  title: z.string().min(1),
  servings: z.number().int().min(1).max(20),
  estimatedCost: z.object({ min: z.number().nonnegative(), max: z.number().nonnegative(), currency: z.literal('EUR') }),
  ingredients: z.array(z.object({
    name: z.string().min(1),
    quantity: z.number().nonnegative(),
    unit: z.string().min(1),
    category: z.string().min(1),
    optional: z.boolean(),
  })).min(1).max(60),
})
