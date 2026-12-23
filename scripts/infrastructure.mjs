import {freshForDecision,validDate} from './dates.mjs';

// A documentary weighted free-meter pool is evaluated only from exact,
// freshly observed rates for the named scope and a complete user scenario.
// Rational arithmetic avoids floating-point acceptance at an exhausted cap.
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const canonicalRateSort=(a,b)=>a.metric<b.metric?-1:a.metric>b.metric?1:0;
const amountRE=/^(?:0|[1-9]\d{0,11})(?:\.\d{1,6})?$/;
const decimalAmount=x=>typeof x==="string"&&x===x.trim()&&amountRE.test(x);
const gcd=(a,b)=>{a=a<0n?-a:a;while(b){const r=a%b;a=b;b=r}return a||1n};
const rational=(n,d=1n)=>{const g=gcd(n,d);return [n/g,d/g]};
const decimalValue=x=>{const [a,b=""]=x.split(".");return rational(BigInt(a+b),10n**BigInt(b.length))};
const plus=(a,b)=>rational(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const minus=(a,b)=>plus(a,[-b[0],b[1]]);
const times=(a,n,d=1)=>rational(a[0]*BigInt(n),a[1]*BigInt(d));
const less=(a,b)=>a[0]*b[1]<b[0]*a[1];
const exact=a=>({numerator:String(a[0]),denominator:String(a[1])});
function budgetIdentity(b){return JSON.stringify([b.pool,b.scope,b.unit,b.capacity,b.exhaustion_behavior,b.coverage,b.usage_scope,[...b.rates].sort(canonicalRateSort).map(x=>[x.metric,x.quantity_kind,x.credits_numerator,x.quantity_denominator])])}
function assessMeteredBudget(r,q,asOf){
 const matches=(r.policy_observations??[]).flatMap(c=>(c.metered_budgets??[]).filter(b=>b.pool===q.pool&&b.scope===q.scope).map(b=>({b,evidence:c})));
 const current=matches.filter(x=>freshForDecision(x.evidence,asOf)),identities=new Set(current.map(x=>budgetIdentity(x.b)));
 if(identities.size!==1)return {requirement:q,status:"undetermined",reason:identities.size>1?"conflicting current metered budget evidence":matches.length?"no current metered budget evidence":"no metered budget evidence at requested pool and scope",evidence:current.map(x=>x.evidence)};
 const b=current[0].b,expected=b.rates.map(x=>x.metric).sort(),supplied=Object.keys(q.usage).sort();
 const missing=expected.filter(x=>!own(q.usage,x)),extra=supplied.filter(x=>!expected.includes(x));
 if(missing.length||extra.length)return {requirement:q,status:"undetermined",reason:"complete named metered usage required",missing_metrics:missing,extra_metrics:extra,evidence:current.map(x=>x.evidence)};
 if(b.rates.some(x=>x.quantity_kind==="count"&&q.usage[x.metric].includes(".")))return {requirement:q,status:"undetermined",reason:"count meter requires integer quantity",evidence:current.map(x=>x.evidence)};
 let projected=[0n,1n];const breakdown=[...b.rates].sort(canonicalRateSort).map(x=>{const used=times(decimalValue(q.usage[x.metric]),x.credits_numerator,x.quantity_denominator);projected=plus(projected,used);return {metric:x.metric,quantity:q.usage[x.metric],credits:exact(used)}});
 const capacity=[BigInt(b.capacity),1n],remaining=minus(capacity,projected),reserve=decimalValue(q.min_remaining_credits);
 // At exact zero the documented hard cap pauses projects even if a caller asks for zero reserve.
 const fits=less(projected,capacity)&&!less(remaining,reserve);
 return {requirement:q,status:fits?"satisfied":"violated",observed:{usage_scope:q.usage_scope,pool:b.pool,capacity_credits:String(b.capacity),projected_credits:exact(projected),remaining_credits:exact(remaining),min_remaining_credits:exact(reserve),meter_breakdown:breakdown,exhaustion_behavior:b.exhaustion_behavior,scenario_only:true},evidence:current.map(x=>x.evidence)};
}

export function validateInfrastructure(d){
 const errors=[],bad=s=>errors.push(s),str=x=>typeof x==="string"&&x.trim().length>0,slug=x=>str(x)&&/^[a-z0-9][a-z0-9_-]*$/.test(x),url=x=>typeof x==="string"&&/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:[/?#][^\s]*)?$/i.test(x),obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 function evidence(c,where){
  if(!obj(c)){bad(where+": evidence object required");return}
  if(!url(c.source_url)||!str(c.locator)||!validDate(c.observed_at)||!validDate(c.review_after)||c.review_after<=c.observed_at)bad(where+": invalid evidence or chronology");
  for(const k of ["effective_from","effective_until"])if(c[k]!=null&&!validDate(c[k]))bad(where+": invalid "+k);
  if(c.effective_from!=null&&c.effective_until!=null&&c.effective_until<=c.effective_from)bad(where+": invalid effective interval");
 }
 function observations(rows,where,legal=false){
  if(!Array.isArray(rows)){bad(where+": observation array required");return}
  const keys=new Set();
  for(const c of rows){
   if(!obj(c)){bad(where+": invalid observation");continue}
   const key=legal?c.jurisdiction+":"+c.key:c.key;
   if(!slug(c.key)||keys.has(key)||!str(c.scope)||!str(c.summary)||(legal?!/^[A-Z]{2}$/.test(c.jurisdiction)||c.evidence!=="primary_legal_or_authority_source":!slug(c.topic)||c.evidence!=="provider_declaration"))bad(where+": invalid/duplicate observation "+key);
   keys.add(key);evidence(c,where+":"+key);
   if(c.metered_budgets!==undefined){
    if(legal||!Array.isArray(c.metered_budgets)||!c.metered_budgets.length){bad(where+": invalid metered budgets");continue}
    const seen=new Set();
    for(const b of c.metered_budgets){
     if(!obj(b)||Object.keys(b).some(k=>!["pool","scope","unit","capacity","exhaustion_behavior","coverage","usage_scope","rates"].includes(k))||!slug(b.pool)||!slug(b.scope)||b.unit!=="credit"||!Number.isSafeInteger(b.capacity)||b.capacity<=0||b.exhaustion_behavior!=="pause_at_capacity"||b.coverage!=="complete_documented_credit_meters"||b.usage_scope!=="all_team_projects_billing_cycle"||!Array.isArray(b.rates)||!b.rates.length){bad(where+": invalid metered budget");continue}
     const k=b.pool+":"+b.scope;if(seen.has(k))bad(where+": duplicate metered budget "+k);seen.add(k);
     const metrics=new Set();
     for(const m of b.rates){if(!obj(m)||Object.keys(m).some(k=>!["metric","quantity_kind","credits_numerator","quantity_denominator"].includes(k))||!slug(m.metric)||!["count","decimal"].includes(m.quantity_kind)||!Number.isSafeInteger(m.credits_numerator)||m.credits_numerator<=0||!Number.isSafeInteger(m.quantity_denominator)||m.quantity_denominator<=0){bad(where+": invalid meter rate");continue}if(metrics.has(m.metric))bad(where+": duplicate meter "+m.metric);metrics.add(m.metric)}
    }
   }
   if(c.facts!==undefined){
    if(!Array.isArray(c.facts)||legal){bad(where+": invalid facts");continue}
    const seen=new Set();
    for(const f of c.facts){if(!obj(f)||!slug(f.predicate)||!slug(f.scope)||typeof f.value!=="boolean"){bad(where+": invalid fact");continue}const k=f.predicate+":"+f.scope;if(seen.has(k))bad(where+": duplicate fact "+k);seen.add(k)}
   }
  }
 }
 if(!obj(d)||d.schema_version!==1||!Array.isArray(d.records))return ["invalid infrastructure catalogue"];
 const ids=new Set();
 for(const r of d.records){
  if(!obj(r)||!slug(r.id)){bad("invalid record");continue}
  if(ids.has(r.id))bad("duplicate record "+r.id);ids.add(r.id);
  if(!slug(r.category)||!url(r.source_url)||!str(r.use_case)||r.operationally_qualified!==false)bad(r.id+": invalid discovery record or unsupported operational approval");
  if(!obj(r.privacy))bad(r.id+": privacy object required");
  const f=r.free_tier;
  if(!obj(f)){bad(r.id+": free tier required");continue}
  if(!["unknown","provider_declared"].includes(f.availability))bad(r.id+": invalid free tier availability");
  if(f.availability==="provider_declared")evidence(f.evidence,r.id+": free tier");
  if(f.quotas!==null&&(!obj(f.quotas)||Object.values(f.quotas).some(v=>typeof v!=="number"||!Number.isFinite(v)||v<0)))bad(r.id+": invalid quota");
  observations(r.policy_observations??[],r.id);
 }
 observations(d.jurisdiction_observations??[],"jurisdictions",true);
 return errors;
}

export function decideInfrastructure(d,s){
 const errors=validateInfrastructure(d);if(errors.length)throw Error(errors.join("\n"));
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x),slug=x=>typeof x==="string"&&/^[a-z0-9][a-z0-9_-]*$/.test(x);
 if(!obj(s)||!validDate(s.as_of)||!Array.isArray(s.requirements)||s.requirements.length===0)throw Error("explicit as_of and nonempty requirements required");
 for(const k of Object.keys(s))if(!["as_of","ids","categories","requirements"].includes(k))throw Error("unknown criteria field "+k);
 for(const k of ["ids","categories"])if(s[k]!==undefined&&(!Array.isArray(s[k])||!s[k].length||s[k].some(x=>!slug(x))||new Set(s[k]).size!==s[k].length))throw Error("invalid "+k);
 for(const q of s.requirements){
  if(!obj(q))throw Error("invalid requirement");
  if(q.kind==="fact"){if(Object.keys(q).some(k=>!["kind","predicate","scope","value"].includes(k))||!slug(q.predicate)||!slug(q.scope)||typeof q.value!=="boolean")throw Error("invalid fact requirement")}
  else if(q.kind==="min_free_quota"){if(Object.keys(q).some(k=>!["kind","metric","amount"].includes(k))||typeof q.metric!=="string"||!/^[A-Za-z][A-Za-z0-9_]*$/.test(q.metric)||/price|^soft_/i.test(q.metric)||typeof q.amount!=="number"||!Number.isFinite(q.amount)||q.amount<0)throw Error("invalid quota requirement")}
  else if(q.kind==="free_meter_pool_fit"){if(Object.keys(q).some(k=>!["kind","pool","scope","usage_scope","usage","min_remaining_credits"].includes(k))||!slug(q.pool)||!slug(q.scope)||q.usage_scope!=="all_team_projects_billing_cycle"||!obj(q.usage)||!Object.keys(q.usage).length||Object.entries(q.usage).some(([k,v])=>!slug(k)||!decimalAmount(v))||!decimalAmount(q.min_remaining_credits))throw Error("invalid complete team meter scenario")}
  else throw Error("unknown requirement kind");
 }
 const results=[];
 for(const r of d.records.filter(x=>(!s.ids||s.ids.includes(x.id))&&(!s.categories||s.categories.includes(x.category)))){
  const requirements=s.requirements.map(q=>{
   if(q.kind==="free_meter_pool_fit")return assessMeteredBudget(r,q,s.as_of);
   if(q.kind==="min_free_quota"){
    const f=r.free_tier,known=f.availability==="provider_declared"&&f.evidence&&freshForDecision(f.evidence,s.as_of)&&f.quotas&&Object.hasOwn(f.quotas,q.metric);
    return known?{requirement:q,status:f.quotas[q.metric]>=q.amount?"satisfied":"violated",observed:f.quotas[q.metric],evidence:[f.evidence]}:{requirement:q,status:"undetermined",reason:"missing, stale or inapplicable quota evidence"};
   }
   const matches=(r.policy_observations??[]).flatMap(c=>(c.facts??[]).filter(f=>f.predicate===q.predicate&&f.scope===q.scope).map(f=>({value:f.value,evidence:c})));
   const current=matches.filter(x=>freshForDecision(x.evidence,s.as_of)),values=new Set(current.map(x=>x.value));
   if(values.size!==1)return {requirement:q,status:"undetermined",reason:values.size>1?"conflicting current evidence":matches.length?"no current evidence":"no evidence at requested scope",evidence:current.map(x=>x.evidence)};
   const observed=current[0].value;
   return {requirement:q,status:observed===q.value?"satisfied":"violated",observed,evidence:current.map(x=>x.evidence)};
  });
  results.push({id:r.id,category:r.category,status:requirements.some(x=>x.status==="violated")?"ineligible":requirements.some(x=>x.status==="undetermined")?"undetermined":"eligible",requirements,operationally_qualified:false});
 }
 return {as_of:s.as_of,scope:"Documentary predicates only; not a deployable workload, legal approval or operational qualification.",uncovered_ids:(s.ids??[]).filter(id=>!d.records.some(x=>x.id===id)),uncovered_categories:(s.categories??[]).filter(category=>!d.records.some(x=>x.category===category)),results};
}

export function renderInfrastructure(d){
 const esc=x=>String(x).replaceAll("|","\\|").replaceAll("\n"," ");
 const lines=["# Infrastructure catalogue","","Generated from `registry/infrastructure-leads.json`. Documentary evidence only; check observation and exclusive review dates. A discovery lead or scoped claim does not establish overall eligibility.","","| Service ID | Category | Free tier evidence | Policy observations |","|---|---|---|---|"];
 for(const r of [...d.records].sort((a,b)=>a.id.localeCompare(b.id,"en"))){const f=r.free_tier;lines.push(`| ${esc(r.id)} | ${esc(r.category)} | ${f.evidence?`[${f.evidence.observed_at}](${f.evidence.source_url})`:"Unknown"} | ${(r.policy_observations??[]).map(c=>`[${esc(c.key)}](${c.source_url}) (${c.observed_at})`).join("; ")||"None"} |`)}
 lines.push("","## Jurisdictional source observations","","These are scoped legal observations, not comprehensive assessments of cloud-data access or surveillance probability.","","| Jurisdiction | Scope | Source |","|---|---|---|");
 for(const c of d.jurisdiction_observations??[])lines.push(`| ${esc(c.jurisdiction)} | ${esc(c.scope)} | [${esc(c.locator)}](${c.source_url}) (${c.observed_at}) |`);
 return {"docs/comparisons/infrastructure.md":lines.join("\n")+"\n"};
}
