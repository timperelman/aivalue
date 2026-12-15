export function freshForDecision(c,asOf){return c.observed_at<=asOf&&(c.effective_from==null||c.effective_from<=asOf)&&asOf<c.review_after&&(c.effective_until==null||asOf<c.effective_until)}

export function validDate(x){return typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x}

