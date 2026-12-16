import {validDate,freshForDecision} from "./dates.mjs";
export function quotaAssess(records,spec){
 const keys=["month","week","short"],bad=()=>{throw Error("Invalid quota specification")};
 if(!spec||typeof spec!=="object"||Array.isArray(spec)||!validDate(spec.as_of)||typeof spec.provider_id!=="string"||typeof spec.plan_id!=="string"||typeof spec.basis!=="string"||typeof spec.rule_version!=="string"||Object.keys(spec).some(k=>!["as_of","provider_id","plan_id","basis","rule_version","windows"].includes(k))||!spec.windows||typeof spec.windows!=="object"||Array.isArray(spec.windows)||Object.keys(spec.windows).sort().join(",")!=="month,short,week")bad();
 const gcd=(a,b)=>{while(b){[a,b]=[b,a%b]}return a};
 const frac=(n,d)=>{const g=gcd(n,d);return [n/g,d/g]};
 const add=(a,b)=>frac(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
 const gt=(a,b)=>a[0]*b[1]>b[0]*a[1];
 const decimal=s=>{if(typeof s!=="string"||!/^(0|[1-9]\d{0,11})(\.\d{1,12})?$/.test(s))bad();const [a,b=""]=s.split(".");return frac(BigInt(a+b),10n**BigInt(b.length))};
 const repr=a=>a.map(String).join("/");
 const totals={};for(const w of keys){const rows=spec.windows[w];if(!Array.isArray(rows)||rows.length>1000)bad();const m=new Map();for(const x of rows){if(!x||typeof x.route_id!=="string"||!x.route_id||Object.keys(x).sort().join(",")!=="debit,route_id"||m.has(x.route_id))bad();m.set(x.route_id,decimal(x.debit))}totals[w]=m;}
 // Actual reset windows can cross; totals are independently supplied for each window.
 const p=records.find(p=>p.id===spec.provider_id),a=p?.plans.find(a=>a.id===spec.plan_id),policy=a?.quota_policy;
 const result={provider_id:spec.provider_id,plan_id:spec.plan_id,as_of:spec.as_of,basis:spec.basis,rule_version:spec.rule_version,status:"undetermined",windows:[],gaps:[],qualification:"Conditional arithmetic only: caller supplies cumulative debits in overlapping windows under selected account rules; no balance, route entitlement, price equivalence, latency or permission verified. Overflow excluded."};
 if(!a||!freshForDecision(a,spec.as_of)||!policy||policy.basis!==spec.basis||policy.version!==spec.rule_version){result.gaps.push("current matching quota policy / basis / account rule version required");return result;}
 const origin=p.sources.find(s=>s.id===policy.source);if(!origin){result.gaps.push("quota policy source missing");return result;}
 result.source={url:origin.url,locator:origin.locator,observed_at:a.observed_at,review_after:a.review_after};result.subscription_fee={amount:a.amount,currency:a.currency,period:a.period};
 for(const w of keys){let sum=[0n,1n],missing=[];for(const [id,d] of totals[w]){if(d[0]===0n)continue;const route=p.routes.find(r=>r.id===id);const cs=(a.route_metrics??[]).filter(c=>c.route_id===id&&freshForDecision(c,spec.as_of)&&c.metrics?.monthly_vendor_allowance);const m=cs[0]?.metrics.monthly_vendor_allowance;
  if(!a.route_ids?.includes(id)||!route||!freshForDecision(route,spec.as_of)||cs.length!==1||!m||m.basis!==policy.basis||m.unit!=="vendor_list_USD/month"||typeof m.value!=="number"||!Number.isFinite(m.value)||m.value<=0){missing.push(id);continue}
  const lim=decimal(String(m.value));sum=add(sum,frac(d[0]*lim[1],d[1]*lim[0]));
 }
 const cap=policy.windows?.[w];if(!Array.isArray(cap)||cap.length!==2||!cap.every(Number.isSafeInteger)||cap[0]<=0||cap[1]<=0||cap[0]>cap[1]){result.gaps.push("invalid or missing "+w+" cap");continue}
 const c=frac(BigInt(cap[0]),BigInt(cap[1]));const status=gt(sum,c)?"exceeds":missing.length?"undetermined":"fits";result.windows.push({window:w,semantics:policy.window_semantics?.[w],used_fraction_lower_bound:repr(sum),limit_fraction:repr(c),status,missing_routes:missing});if(missing.length)result.gaps.push(...missing.map(id=>w+": missing comparable current allowance for "+id));
 }
 result.status=result.windows.some(w=>w.status==="exceeds")?"exceeds_included_quota":result.windows.length===3&&result.windows.every(w=>w.status==="fits")?"fits_documented_quota":"undetermined";return result;
}

export function creditDemand(metrics,w,basis){
 if(!w||!basis||(w.cache_write_tokens??0)!==0)return null;
 let total=0n;
 for(const [tokens,key] of [["input_tokens","credit_input_per_token"],["cached_input_tokens","credit_cached_input_per_token"],["output_tokens","credit_output_per_token"]]){
  const n=w[tokens]??0;if(!Number.isSafeInteger(n)||n<0)return null;if(n===0)continue;
  const m=metrics["link.metric."+key];if(!m||m.basis!==basis||m.unit!=="credit/token"||typeof m.value!=="number"||!Number.isSafeInteger(m.value*2)||m.value<0)return null;
  total+=BigInt(n)*BigInt(m.value*2);
 }
 return total;
}

export function weightedBudget(metrics,w){
 const cap=metrics['plan.metric.included_units'];
 if(!cap||cap.unit!=='quota_unit/'+w.period||!cap.basis||!Number.isSafeInteger(cap.value)||cap.value<0)return null;
 const scale=1000000000000n;let debit=0n;const inputs=[];
 for(const [field,key] of [['input_tokens','input'],['cached_input_tokens','cached_input'],['output_tokens','output'],['cache_write_tokens','cache_write']]){
  const n=w[field]??0;if(!Number.isSafeInteger(n)||n<0)return null;if(!n)continue;
  const m=metrics['link.metric.quota_'+key+'_per_token'];if(!m||m.basis!==cap.basis||m.unit!=='quota_unit/token'||typeof m.value!=='number'||!Number.isFinite(m.value)||m.value<0)return null;
  const s=String(m.value);if(!/^\d+(\.\d{1,12})?$/.test(s))return null;const [a,b='']=s.split('.');debit+=BigInt(n)*(BigInt(a)*scale+BigInt(b.padEnd(12,'0')));inputs.push(m.origin);
 }
 const exact=(debit/scale).toString()+'.'+(debit%scale).toString().padStart(12,'0');return {fit:debit<=BigInt(cap.value)*scale,origin:{kind:'documentary_weighted_budget',period:w.period,basis:cap.basis,exact_units:exact.replace(/0+$/,'').replace(/\.$/,''),capacity:cap.origin,inputs,excludes:'prior usage, other modalities, rate limits and account eligibility'}};
}
