import { useState } from 'react'
import { useData } from '../data/DataProvider'
import { parseMoneyToCents } from '../lib/money'

export function Onboarding() {
  const data = useData()
  const [name, setName] = useState('')
  const [available, setAvailable] = useState('')
  const [income, setIncome] = useState('')
  const [budget, setBudget] = useState('')
  const [goal, setGoal] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const availableCents = parseMoneyToCents(available)
    const incomeCents = parseMoneyToCents(income)
    const budgetCents = parseMoneyToCents(budget)
    const goalCents = parseMoneyToCents(goal)

    if (!name.trim()) {
      setError('Enter your name.')
      return
    }
    if (availableCents === null || incomeCents === null || budgetCents === null || goalCents === null) {
      setError('Enter valid euro amounts in every money field.')
      return
    }

    setSaving(true)
    const message = await data.completeOnboarding({
      display_name: name,
      available_money_cents: availableCents,
      monthly_income_cents: incomeCents,
      monthly_budget_cents: budgetCents,
      savings_goal_cents: goalCents,
    })
    setSaving(false)
    setError(message)
  }

  return (
    <main className="onboarding-page">
      <div className="onboarding-card">
        <a className="brand" href="#/">KULU</a>
        <p className="eyebrow">FIRST SETUP</p>
        <h1>Set up your money plan</h1>
        <p className="muted">Give KULU a starting point. You can change these values later in Settings and Budget.</p>

        <form onSubmit={submit}>
          <label>
            Your name
            <input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Simo" maxLength={80} />
          </label>
          <div className="onboarding-grid">
            <label>
              Money available now
              <input inputMode="decimal" value={available} onChange={(event) => setAvailable(event.target.value)} placeholder="1200" />
              <small>What you currently have available to spend.</small>
            </label>
            <label>
              Monthly income
              <input inputMode="decimal" value={income} onChange={(event) => setIncome(event.target.value)} placeholder="1000" />
              <small>Salary, benefits and other regular income.</small>
            </label>
            <label>
              Planned monthly spending
              <input inputMode="decimal" value={budget} onChange={(event) => setBudget(event.target.value)} placeholder="700" />
              <small>This becomes your monthly KULU budget.</small>
            </label>
            <label>
              Savings goal
              <input inputMode="decimal" value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="3000" />
              <small>The amount you want to build toward.</small>
            </label>
          </div>

          <div className="onboarding-example">
            <strong>After setup</strong>
            <span>Add a €24.62 grocery purchase and KULU reduces your available money automatically.</span>
          </div>

          {error && <p className="form-error">{error}</p>}
          <button className="primary onboarding-submit" disabled={saving}>
            {saving ? 'Saving…' : 'Start using KULU'}
          </button>
        </form>
      </div>
    </main>
  )
}
