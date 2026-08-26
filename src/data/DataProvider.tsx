import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'
import { monthRange, nowMonth, safeDay, type MonthKey } from '../lib/dates'
import type {
  Category,
  CategoryBudget,
  MonthlyBudget,
  PantryItem,
  Profile,
  RecurringExpense,
  ShoppingItem,
  ShoppingList,
  Transaction,
} from '../types'

type ExpenseInput = {
  amount_cents: number
  description: string
  category_id: string
  transaction_date: string
  note?: string
}

type FinancialProfileInput = {
  display_name: string
  available_money_cents: number
  monthly_income_cents: number
  savings_goal_cents: number
}

type OnboardingInput = FinancialProfileInput & { monthly_budget_cents: number }

type DataContextValue = {
  month: MonthKey
  setMonth: (m: MonthKey) => void
  loading: boolean
  error: string | null
  profile: Profile | null
  categories: Category[]
  transactions: Transaction[]
  budget: MonthlyBudget | null
  categoryBudgets: CategoryBudget[]
  recurring: RecurringExpense[]
  shoppingLists: ShoppingList[]
  shoppingItems: ShoppingItem[]
  pantry: PantryItem[]
  refresh: () => Promise<void>
  completeOnboarding: (x: OnboardingInput) => Promise<string | null>
  saveFinancialProfile: (x: FinancialProfileInput) => Promise<string | null>
  addExpense: (x: ExpenseInput) => Promise<string | null>
  updateExpense: (id: string, x: ExpenseInput) => Promise<string | null>
  deleteExpense: (id: string) => Promise<string | null>
  saveBudget: (amount_cents: number) => Promise<string | null>
  saveCategoryBudget: (category_id: string, amount_cents: number) => Promise<string | null>
  addCategory: (name: string) => Promise<string | null>
  addRecurring: (x: Omit<RecurringExpense, 'id'>) => Promise<string | null>
  toggleRecurring: (id: string, active: boolean) => Promise<string | null>
  deleteRecurring: (id: string) => Promise<string | null>
  createShoppingList: (name: string) => Promise<string | null>
  addShoppingItem: (listId: string, item: Partial<ShoppingItem> & { name: string }) => Promise<string | null>
  toggleShoppingItem: (id: string, checked: boolean) => Promise<string | null>
  deleteShoppingItem: (id: string) => Promise<string | null>
  addPantryItem: (name: string) => Promise<string | null>
  deletePantryItem: (id: string) => Promise<string | null>
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth()
  const userId = session?.user.id
  const [month, setMonth] = useState(nowMonth())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [budget, setBudget] = useState<MonthlyBudget | null>(null)
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>([])
  const [recurring, setRecurring] = useState<RecurringExpense[]>([])
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>([])
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([])
  const [pantry, setPantry] = useState<PantryItem[]>([])

  const ensureRecurring = useCallback(async () => {
    if (!userId) return
    const { data: rules } = await supabase
      .from('recurring_expenses')
      .select('*')
      .eq('user_id', userId)
      .eq('active', true)
    if (!rules?.length) return

    for (const rule of rules as RecurringExpense[]) {
      const period = `${month.year}-${String(month.month).padStart(2, '0')}`
      const day = safeDay(month.year, month.month, rule.day_of_month)
      const transaction_date = `${period}-${String(day).padStart(2, '0')}`
      await supabase.from('transactions').upsert(
        {
          user_id: userId,
          amount_cents: rule.amount_cents,
          description: rule.description,
          category_id: rule.category_id,
          transaction_date,
          note: 'Recurring expense',
          recurring_expense_id: rule.id,
          generated_period: period,
        },
        {
          onConflict: 'user_id,recurring_expense_id,generated_period',
          ignoreDuplicates: true,
        },
      )
    }
  }, [userId, month])

  const refresh = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setError(null)
    await ensureRecurring()
    const { start, end } = monthRange(month)
    const results = await Promise.all([
      supabase
        .from('profiles')
        .select(
          'id,display_name,currency,locale,theme,week_starts_on,onboarding_completed,available_money_cents,monthly_income_cents,savings_goal_cents',
        )
        .eq('id', userId)
        .maybeSingle(),
      supabase
        .from('categories')
        .select('id,name,color,is_default,archived')
        .eq('user_id', userId)
        .eq('archived', false)
        .order('name'),
      supabase
        .from('transactions')
        .select('id,amount_cents,description,category_id,transaction_date,note,recurring_expense_id,categories(name,color)')
        .eq('user_id', userId)
        .gte('transaction_date', start)
        .lte('transaction_date', end)
        .order('transaction_date', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('monthly_budgets')
        .select('id,year,month,amount_cents')
        .eq('user_id', userId)
        .eq('year', month.year)
        .eq('month', month.month)
        .maybeSingle(),
      supabase
        .from('category_budgets')
        .select('id,category_id,year,month,amount_cents')
        .eq('user_id', userId)
        .eq('year', month.year)
        .eq('month', month.month),
      supabase
        .from('recurring_expenses')
        .select('id,description,amount_cents,category_id,day_of_month,active')
        .eq('user_id', userId)
        .order('day_of_month'),
      supabase
        .from('shopping_lists')
        .select('id,name,status,archived_at')
        .eq('user_id', userId)
        .is('archived_at', null)
        .order('created_at', { ascending: false }),
      supabase
        .from('shopping_items')
        .select('id,shopping_list_id,name,quantity,unit,category,estimated_price_cents,checked,sort_order,note')
        .eq('user_id', userId)
        .order('sort_order'),
      supabase.from('pantry_items').select('id,name,quantity,unit,category').eq('user_id', userId).order('name'),
    ])

    const firstError = results.find((result) => result.error)?.error
    if (firstError) setError(firstError.message)

    setProfile(results[0].data as Profile | null)
    setCategories((results[1].data as Category[]) ?? [])
    setTransactions((results[2].data as unknown as Transaction[]) ?? [])
    setBudget(results[3].data as MonthlyBudget | null)
    setCategoryBudgets((results[4].data as CategoryBudget[]) ?? [])
    setRecurring((results[5].data as RecurringExpense[]) ?? [])
    setShoppingLists((results[6].data as ShoppingList[]) ?? [])
    setShoppingItems((results[7].data as ShoppingItem[]) ?? [])
    setPantry((results[8].data as PantryItem[]) ?? [])
    setLoading(false)
  }, [userId, month, ensureRecurring])

  useEffect(() => {
    if (userId) void refresh()
  }, [userId, refresh])

  const wrap = async (op: () => PromiseLike<{ error: { message: string } | null }>) => {
    const { error: opError } = await op()
    if (opError) return opError.message
    await refresh()
    return null
  }

  const value = useMemo<DataContextValue>(
    () => ({
      month,
      setMonth,
      loading,
      error,
      profile,
      categories,
      transactions,
      budget,
      categoryBudgets,
      recurring,
      shoppingLists,
      shoppingItems,
      pantry,
      refresh,
      completeOnboarding: async (input) => {
        if (!userId) return 'Not signed in.'
        const { error: budgetError } = await supabase.from('monthly_budgets').upsert(
          {
            user_id: userId,
            year: month.year,
            month: month.month,
            amount_cents: input.monthly_budget_cents,
          },
          { onConflict: 'user_id,year,month' },
        )
        if (budgetError) return budgetError.message

        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            display_name: input.display_name.trim() || null,
            available_money_cents: input.available_money_cents,
            monthly_income_cents: input.monthly_income_cents,
            savings_goal_cents: input.savings_goal_cents,
            onboarding_completed: true,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId)
        if (profileError) return profileError.message
        await refresh()
        return null
      },
      saveFinancialProfile: (input) =>
        wrap(() =>
          supabase
            .from('profiles')
            .update({
              display_name: input.display_name.trim() || null,
              available_money_cents: input.available_money_cents,
              monthly_income_cents: input.monthly_income_cents,
              savings_goal_cents: input.savings_goal_cents,
              updated_at: new Date().toISOString(),
            })
            .eq('id', userId),
        ),
      addExpense: (x) => wrap(() => supabase.from('transactions').insert({ ...x, user_id: userId })),
      updateExpense: (id, x) =>
        wrap(() => supabase.from('transactions').update(x).eq('id', id).eq('user_id', userId)),
      deleteExpense: (id) => wrap(() => supabase.from('transactions').delete().eq('id', id).eq('user_id', userId)),
      saveBudget: (amount_cents) =>
        wrap(() =>
          supabase.from('monthly_budgets').upsert(
            { user_id: userId, year: month.year, month: month.month, amount_cents },
            { onConflict: 'user_id,year,month' },
          ),
        ),
      saveCategoryBudget: (category_id, amount_cents) =>
        wrap(() =>
          supabase.from('category_budgets').upsert(
            { user_id: userId, category_id, year: month.year, month: month.month, amount_cents },
            { onConflict: 'user_id,category_id,year,month' },
          ),
        ),
      addCategory: (name) =>
        wrap(() =>
          supabase
            .from('categories')
            .insert({ user_id: userId, name: name.trim(), color: '#55755F', is_default: false, archived: false }),
        ),
      addRecurring: (x) => wrap(() => supabase.from('recurring_expenses').insert({ ...x, user_id: userId })),
      toggleRecurring: (id, active) =>
        wrap(() => supabase.from('recurring_expenses').update({ active }).eq('id', id).eq('user_id', userId)),
      deleteRecurring: (id) =>
        wrap(() => supabase.from('recurring_expenses').delete().eq('id', id).eq('user_id', userId)),
      createShoppingList: async (name) => {
        const { error: listError } = await supabase
          .from('shopping_lists')
          .insert({ user_id: userId, name: name.trim(), status: 'active' })
        if (listError) return listError.message
        await refresh()
        return null
      },
      addShoppingItem: (shopping_list_id, item) =>
        wrap(() =>
          supabase.from('shopping_items').insert({
            user_id: userId,
            shopping_list_id,
            name: item.name,
            quantity: item.quantity ?? null,
            unit: item.unit ?? null,
            category: item.category ?? 'Other',
            estimated_price_cents: item.estimated_price_cents ?? null,
            checked: false,
            sort_order: item.sort_order ?? shoppingItems.filter((i) => i.shopping_list_id === shopping_list_id).length,
            note: item.note ?? null,
          }),
        ),
      toggleShoppingItem: (id, checked) =>
        wrap(() => supabase.from('shopping_items').update({ checked }).eq('id', id).eq('user_id', userId)),
      deleteShoppingItem: (id) =>
        wrap(() => supabase.from('shopping_items').delete().eq('id', id).eq('user_id', userId)),
      addPantryItem: (name) =>
        wrap(() => supabase.from('pantry_items').insert({ user_id: userId, name: name.trim() })),
      deletePantryItem: (id) =>
        wrap(() => supabase.from('pantry_items').delete().eq('id', id).eq('user_id', userId)),
    }),
    [
      month,
      loading,
      error,
      profile,
      categories,
      transactions,
      budget,
      categoryBudgets,
      recurring,
      shoppingLists,
      shoppingItems,
      pantry,
      userId,
      refresh,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData outside provider')
  return context
}
