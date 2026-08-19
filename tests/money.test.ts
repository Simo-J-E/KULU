import { describe,expect,it } from 'vitest'; import { parseMoneyToCents } from '../src/lib/money'
describe('money parsing',()=>{it.each([['12',1200],['12.5',1250],['12.50',1250],['12,50',1250],['0,99',99]])('%s -> %i',(x,y)=>expect(parseMoneyToCents(x)).toBe(y));it.each(['','hello','--12','12,3,4','-1'])('rejects %s',x=>expect(parseMoneyToCents(x)).toBeNull())})
