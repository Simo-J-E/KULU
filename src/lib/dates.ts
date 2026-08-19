export type MonthKey = { year: number; month: number }

export const nowMonth = (): MonthKey => {
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1 }
}

export function monthRange({ year, month }: MonthKey) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`
  const last = new Date(year, month, 0).getDate()
  const end = `${year}-${String(month).padStart(2, '0')}-${String(last).padStart(2, '0')}`
  return { start, end, days: last }
}

export function shiftMonth(key: MonthKey, delta: number): MonthKey {
  const d = new Date(key.year, key.month - 1 + delta, 1)
  return { year: d.getFullYear(), month: d.getMonth() + 1 }
}

export function monthLabel(key: MonthKey, locale = 'en-FI') {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(key.year, key.month - 1, 1))
}

export function safeDay(year: number, month: number, requested: number) {
  return Math.min(requested, new Date(year, month, 0).getDate())
}
