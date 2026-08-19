export function parseMoneyToCents(value: string): number | null {
  const raw = value.trim().replace(/\s/g, '').replace(',', '.')
  if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) return null
  const number = Number(raw)
  if (!Number.isFinite(number) || number < 0) return null
  return Math.round(number * 100)
}

export function formatMoney(cents: number, currency = 'EUR', locale = 'en-FI') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(cents / 100)
}
