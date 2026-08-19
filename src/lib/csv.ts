import type { Transaction } from '../types'

const esc = (v: string) => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v

export function transactionsToCsv(items: Transaction[]) {
  const rows = items.map((t) => [
    t.transaction_date,
    t.description,
    t.categories?.name ?? '',
    (t.amount_cents / 100).toFixed(2),
    t.note ?? '',
  ].map((x) => esc(String(x))).join(','))
  return ['date,description,category,amount,note', ...rows].join('\n')
}

export function downloadText(name: string, content: string, type = 'text/plain;charset=utf-8') {
  const blob = new Blob(['\ufeff', content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}
