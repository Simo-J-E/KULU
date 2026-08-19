import type { Transaction } from '../types'
import type { MonthKey } from './dates'
import { monthRange } from './dates'

export function sumTransactions(items: Transaction[]) {
  return items.reduce((sum, item) => sum + item.amount_cents, 0)
}

export function budgetStats(budgetCents: number, spentCents: number, key: MonthKey, today = new Date()) {
  const { days } = monthRange(key)
  const isCurrent = today.getFullYear() === key.year && today.getMonth() + 1 === key.month
  const day = isCurrent ? Math.min(today.getDate(), days) : key.year < today.getFullYear() || (key.year === today.getFullYear() && key.month < today.getMonth() + 1) ? days : 1
  const remaining = budgetCents - spentCents
  const remainingDays = isCurrent ? Math.max(days - day + 1, 1) : days
  const dailyAvailable = Math.floor(remaining / remainingDays)
  const planned = Math.round((budgetCents * day) / days)
  const paceDifference = planned - spentCents
  return { remaining, remainingDays, dailyAvailable, planned, paceDifference, day, days }
}
