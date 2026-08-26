export type Profile = {
  id: string
  display_name: string | null
  currency: string
  locale: string
  theme: string
  week_starts_on: number
  onboarding_completed: boolean
  available_money_cents: number
  monthly_income_cents: number
  savings_goal_cents: number
}

export type Category = {
  id: string
  name: string
  color: string
  is_default: boolean
  archived: boolean
}

export type Transaction = {
  id: string
  amount_cents: number
  description: string
  category_id: string
  transaction_date: string
  note: string | null
  recurring_expense_id?: string | null
  categories?: Pick<Category, 'name' | 'color'> | null
}

export type MonthlyBudget = { id: string; year: number; month: number; amount_cents: number }
export type CategoryBudget = { id: string; category_id: string; year: number; month: number; amount_cents: number }
export type RecurringExpense = {
  id: string
  description: string
  amount_cents: number
  category_id: string
  day_of_month: number
  active: boolean
}
export type ShoppingList = { id: string; name: string; status: string; archived_at: string | null }
export type ShoppingItem = {
  id: string
  shopping_list_id: string
  name: string
  quantity: number | null
  unit: string | null
  category: string | null
  estimated_price_cents: number | null
  checked: boolean
  sort_order: number
  note: string | null
}
export type PantryItem = { id: string; name: string; quantity: number | null; unit: string | null; category: string | null }
export type MealIngredient = { name: string; quantity: number; unit: string; category: string; optional: boolean }
export type MealPlan = {
  title: string
  servings: number
  estimatedCost: { min: number; max: number; currency: 'EUR' }
  ingredients: MealIngredient[]
}
