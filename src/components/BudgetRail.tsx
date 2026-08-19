import { formatMoney } from '../lib/money'
export function BudgetRail({ budget, spent, planned }:{budget:number;spent:number;planned:number}){
 const max=Math.max(budget,spent,1); const spentPct=Math.min(100,(spent/max)*100); const plannedPct=Math.min(100,(planned/max)*100)
 return <div className="budget-rail" aria-label={`Spent ${formatMoney(spent)}. Planned by today ${formatMoney(planned)}. Budget ${formatMoney(budget)}.`}>
   <div className="rail-labels"><span>€0</span><span>{formatMoney(budget)}</span></div>
   <div className="rail-track"><div className="rail-spent" style={{width:`${spentPct}%`}}/><span className="rail-plan" style={{left:`${plannedPct}%`}} title="Planned pace"/><span className="rail-dot" style={{left:`${spentPct}%`}} title="Actual spending"/></div>
   <div className="rail-key"><span>● actual {formatMoney(spent)}</span><span>| planned {formatMoney(planned)}</span></div>
 </div>
}
