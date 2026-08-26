import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { useData } from '../data/DataProvider'
import { parseMoneyToCents, formatMoney } from '../lib/money'
import { supabase } from '../lib/supabase'
import { transactionsToCsv, downloadText } from '../lib/csv'

export function Settings() {
  const { signOut } = useAuth()
  const data = useData()
  const [theme, setTheme] = useState(() => localStorage.getItem('kulu-theme') || 'system')
  const [desc, setDesc] = useState('')
  const [amount, setAmount] = useState('')
  const [day, setDay] = useState('1')
  const [cat, setCat] = useState('')
  const [msg, setMsg] = useState('')
  const [deleteText, setDeleteText] = useState('')
  const [name, setName] = useState('')
  const [available, setAvailable] = useState('')
  const [income, setIncome] = useState('')
  const [goal, setGoal] = useState('')

  useEffect(() => {
    if (!data.profile) return
    setName(data.profile.display_name ?? '')
    setAvailable(String(data.profile.available_money_cents / 100))
    setIncome(String(data.profile.monthly_income_cents / 100))
    setGoal(String(data.profile.savings_goal_cents / 100))
  }, [data.profile])

  async function saveMoneyProfile() {
    const availableCents = parseMoneyToCents(available)
    const incomeCents = parseMoneyToCents(income)
    const goalCents = parseMoneyToCents(goal)
    if (availableCents === null || incomeCents === null || goalCents === null) {
      setMsg('Enter valid euro amounts.')
      return
    }
    const error = await data.saveFinancialProfile({
      display_name: name,
      available_money_cents: availableCents,
      monthly_income_cents: incomeCents,
      savings_goal_cents: goalCents,
    })
    setMsg(error ?? 'Money situation saved.')
  }

  async function addRecurring() {
    const cents = parseMoneyToCents(amount)
    const dayNumber = Number(day)
    if (cents === null || !desc.trim() || !cat || dayNumber < 1 || dayNumber > 31) {
      setMsg('Complete every recurring expense field.')
      return
    }
    const error = await data.addRecurring({
      description: desc.trim(),
      amount_cents: cents,
      category_id: cat,
      day_of_month: dayNumber,
      active: true,
    })
    setMsg(error ?? 'Recurring expense saved.')
    if (!error) {
      setDesc('')
      setAmount('')
    }
  }

  async function deleteAccount() {
    if (deleteText !== 'DELETE') return
    const { error } = await supabase.functions.invoke('account-delete')
    if (error) {
      setMsg('Could not delete account.')
      return
    }
    await signOut()
  }

  function changeTheme(next: string) {
    setTheme(next)
    localStorage.setItem('kulu-theme', next)
    if (next === 'system') document.documentElement.removeAttribute('data-theme')
    else document.documentElement.setAttribute('data-theme', next)
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ACCOUNT & DATA</p>
          <h1>Settings</h1>
        </div>
      </div>

      <section className="lined-section">
        <h2>Money situation</h2>
        <p className="muted">Correct these whenever your real balance, income or goal changes.</p>
        <div className="settings-money-grid">
          <label>
            Name
            <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} />
          </label>
          <label>
            Money available now
            <input inputMode="decimal" value={available} onChange={(event) => setAvailable(event.target.value)} />
          </label>
          <label>
            Monthly income
            <input inputMode="decimal" value={income} onChange={(event) => setIncome(event.target.value)} />
          </label>
          <label>
            Savings goal
            <input inputMode="decimal" value={goal} onChange={(event) => setGoal(event.target.value)} />
          </label>
        </div>
        <button className="primary" onClick={() => void saveMoneyProfile()}>
          Save money situation
        </button>
      </section>

      <section className="lined-section">
        <h2>Display</h2>
        <label>
          Theme
          <select value={theme} onChange={(event) => changeTheme(event.target.value)}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </section>

      <section className="lined-section">
        <h2>Recurring expenses</h2>
        <div className="recurring-form">
          <input placeholder="Rent" value={desc} onChange={(event) => setDesc(event.target.value)} />
          <input inputMode="decimal" placeholder="523.80" value={amount} onChange={(event) => setAmount(event.target.value)} />
          <select value={cat} onChange={(event) => setCat(event.target.value)}>
            <option value="">Category</option>
            {data.categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            max="31"
            value={day}
            onChange={(event) => setDay(event.target.value)}
            aria-label="Day of month"
          />
          <button className="secondary" onClick={() => void addRecurring()}>
            Add
          </button>
        </div>
        <div className="budget-rows">
          {data.recurring.map((item) => (
            <p key={item.id}>
              <span>
                {item.description}
                <small>Monthly, day {item.day_of_month}</small>
              </span>
              <b>{formatMoney(item.amount_cents)}</b>
              <button className="text-btn" onClick={() => void data.toggleRecurring(item.id, !item.active)}>
                {item.active ? 'Pause' : 'Resume'}
              </button>
              <button className="delete-link" onClick={() => void data.deleteRecurring(item.id)}>
                Delete
              </button>
            </p>
          ))}
        </div>
      </section>

      <section className="lined-section">
        <h2>Data</h2>
        <p>Download the transactions currently loaded for the selected month.</p>
        <button
          className="secondary"
          onClick={() => downloadText('kulu-transactions.csv', transactionsToCsv(data.transactions), 'text/csv;charset=utf-8')}
        >
          Export transactions
        </button>
      </section>

      <section className="lined-section danger-zone">
        <h2>Delete account</h2>
        <p>This permanently removes your KULU account and stored data.</p>
        <label>
          Type DELETE to continue
          <input value={deleteText} onChange={(event) => setDeleteText(event.target.value)} />
        </label>
        <button className="destructive" disabled={deleteText !== 'DELETE'} onClick={() => void deleteAccount()}>
          Delete account
        </button>
      </section>
      {msg && <p className="status-line">{msg}</p>}
    </div>
  )
}
