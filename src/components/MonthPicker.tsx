import { monthLabel, shiftMonth } from '../lib/dates'
import { useData } from '../data/DataProvider'
export function MonthPicker(){ const {month,setMonth}=useData(); return <div className="month-picker"><button className="text-btn" onClick={()=>setMonth(shiftMonth(month,-1))} aria-label="Previous month">‹</button><strong>{monthLabel(month)}</strong><button className="text-btn" onClick={()=>setMonth(shiftMonth(month,1))} aria-label="Next month">›</button></div> }
