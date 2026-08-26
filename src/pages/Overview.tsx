import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../data/DataProvider'
import { budgetStats, sumTransactions } from '../lib/budget'
import { formatMoney } from '../lib/money'
import { BudgetRail } from '../components/BudgetRail'
import { ExpenseDialog } from '../components/ExpenseDialog'
import { monthLabel } from '../lib/dates'

export function Overview() {
  const data = useData()
  const [open, setOpen] = useState(false)
  const spent = sumTransactions(data.transactions)
  const stats = budgetStats(data.budget?.amount_cents ?? 0, spent, data.month)
  const recent = data.transactions.slice(0, 6)
  const catSpend = useMemo(() => {
    const map = new Map<string, number>()
    data.transactions.forEach((transaction) =>
      map.set(transaction.category_id, (map.get(transaction.category_id) || 0) + transaction.amount_cents),
    )
    return map
  }, [data.transactions])
  const grocery = data.categories.find((category) => category.name.toLowerCase() === 'groceries')
  const groceryBudget = data.categoryBudgets.find((budget) => budget.category_id === grocery?.id)
  const grocerySpent = grocery ? catSpend.get(grocery.id) || 0 : 0

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">{monthLabel(data.month).toUpperCase()}</p>
          <h1>{data.profile?.display_name ? `${data.profile.display_name}'s overview` : 'Overview'}</h1>
        </div>
        <button className="primary" onClick={() => setOpen(true)}>
          + Add expense
        </button>
      </div>
      {data.error && <p className="error-box">Could not load data: {data.error}</p>}

      <section className="money-summary money-summary-four">
        <div>
          <strong className={(data.profile?.available_money_cents ?? 0) < 0 ? 'negative' : ''}>
            {formatMoney(data.profile?.available_money_cents ?? 0)}
          </strong>
          <span>available now</span>
        </div>
        <div>
          <strong>{formatMoney(spent)}</strong>
          <span>spent this month</span>
        </div>
        <div>
          <strong className={stats.remaining < 0 ? 'negative' : ''}>{data.budget ? formatMoney(stats.remaining) : 'No budget'}</strong>
          <span>{data.budget ? 'budget left' : 'set a monthly budget'}</span>
        </div>
        <div>
          <strong>{formatMoney(data.profile?.savings_goal_cents ?? 0)}</strong>
          <span>savings goal</span>
        </div>
      </section>

      {data.budget ? (
        <>
          <BudgetRail budget={data.budget.amount_cents} spent={spent} planned={stats.planned} />
          <p className="pace-copy">
            {stats.paceDifference >= 0
              ? `${formatMoney(stats.paceDifference)} below planned pace`
              : `${formatMoney(Math.abs(stats.paceDifference))} above planned pace`}
            {' · '}
            {formatMoney(stats.dailyAvailable)} / day available in this budget
          </p>
        </>
      ) : (
        <div className="empty-strip">
          <span>No monthly budget set.</span>
          <Link to="/budget">Set budget</Link>
        </div>
      )}

      <div className="dashboard-grid">
        <section>
          <div className="section-head">
            <h2>Recent transactions</h2>
            <Link to="/transactions">View all</Link>
          </div>
          {recent.length === 0 ? (
            <p className="empty-text">No expenses yet. Add groceries, rent or any other purchase.</p>
          ) : (
            <div className="transaction-list">
              {recent.map((transaction) => (
                <div className="transaction-row" key={transaction.id}>
                  <div>
                    <strong>{transaction.description}</strong>
                    <span>
                      {transaction.categories?.name ?? 'Uncategorized'} ·{' '}
                      {new Date(transaction.transaction_date + 'T12:00:00').toLocaleDateString()}
                    </span>
                  </div>
                  <b>−{formatMoney(transaction.amount_cents)}</b>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="overview-side">
          <div>
            <h3>Monthly income</h3>
            <strong>{formatMoney(data.profile?.monthly_income_cents ?? 0)}</strong>
          </div>
          <div>
            <h3>Monthly budget</h3>
            <strong>{data.budget ? formatMoney(data.budget.amount_cents) : 'Not set'}</strong>
          </div>
          <div>
            <h3>Groceries</h3>
            <strong>
              {groceryBudget ? `${formatMoney(Math.max(0, groceryBudget.amount_cents - grocerySpent))} left` : 'No category budget'}
            </strong>
          </div>
          <div>
            <h3>Upcoming</h3>
            {data.recurring
              .filter((item) => item.active)
              .slice(0, 3)
              .map((item) => (
                <p key={item.id}>
                  <span>
                    {item.description}, day {item.day_of_month}
                  </span>
                  <b>{formatMoney(item.amount_cents)}</b>
                </p>
              ))}
            {!data.recurring.some((item) => item.active) && <span className="muted">No recurring expenses.</span>}
          </div>
          <div>
            <h3>Shopping</h3>
            {data.shoppingLists[0] ? (
              <Link to="/shopping">
                {data.shoppingLists[0].name},{' '}
                {data.shoppingItems.filter((item) => item.shopping_list_id === data.shoppingLists[0].id && !item.checked).length}{' '}
                items remaining
              </Link>
            ) : (
              <span className="muted">No active list.</span>
            )}
          </div>
        </aside>
      </div>
      <ExpenseDialog open={open} onClose={() => setOpen(false)} />
    </div>
  )
}
