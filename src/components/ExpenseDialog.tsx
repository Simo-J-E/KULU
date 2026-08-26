import { useEffect, useState } from 'react'
import { parseMoneyToCents } from '../lib/money'
import { useData } from '../data/DataProvider'
import type { Transaction } from '../types'

export function ExpenseDialog({open,onClose,editing}:{open:boolean;onClose:()=>void;editing?:Transaction|null}){
 const {categories,addExpense,updateExpense}=useData(); const [amount,setAmount]=useState(''); const [description,setDescription]=useState(''); const [category,setCategory]=useState(''); const [date,setDate]=useState(new Date().toISOString().slice(0,10)); const [note,setNote]=useState(''); const [error,setError]=useState<string|null>(null); const [saving,setSaving]=useState(false)
 useEffect(()=>{ if(!open)return; setAmount(editing?String((editing.amount_cents/100).toFixed(2)):''); setDescription(editing?.description??''); setCategory(editing?.category_id??categories.find(c=>c.name.toLowerCase()==='groceries')?.id??categories[0]?.id??''); setDate(editing?.transaction_date??new Date().toISOString().slice(0,10)); setNote(editing?.note??''); setError(null) },[open,editing,categories])
 if(!open)return null
 async function submit(e:React.FormEvent){ e.preventDefault(); const cents=parseMoneyToCents(amount); if(cents===null||cents<=0){setError('Enter a valid amount greater than €0.');return} if(!description.trim()||!category){setError('Description and category are required.');return} setSaving(true); const payload={amount_cents:cents,description:description.trim(),category_id:category,transaction_date:date,note:note.trim()}; const msg=editing?await updateExpense(editing.id,payload):await addExpense(payload); setSaving(false); if(msg){setError(msg);return} onClose() }
 return <div className="dialog-backdrop" role="presentation" onMouseDown={(e)=>{if(e.currentTarget===e.target)onClose()}}><div className="dialog" role="dialog" aria-modal="true" aria-labelledby="expense-title"><form onSubmit={submit}>
  <div className="dialog-head"><h2 id="expense-title">{editing?'Edit expense':'Add expense'}</h2><button type="button" className="text-btn" onClick={onClose}>Close</button></div>
  <label>Amount<input autoFocus inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="24,62"/></label>
  <label>Description<input value={description} onChange={e=>setDescription(e.target.value)} placeholder="K-Supermarket" maxLength={120}/></label>
  <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
  <label>Date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
  <label>Note, optional<textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={500}/></label>
  {error&&<p className="form-error" role="alert">{error}</p>}<div className="dialog-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={saving}>{saving?'Saving…':editing?'Save changes':'Add expense'}</button></div>
 </form></div></div>
}
