import {validDate,freshForDecision} from "./dates.mjs";
import {creditDemand,weightedBudget} from "./quota.mjs";
export {validDate,freshForDecision} from "./dates.mjs";

export function validMetric(x){return x&&typeof x==="object"&&typeof x.unit==="string"&&x.unit.length>0&&["number","string","boolean"].includes(typeof x.value)&&(typeof x.value!=="number"||Number.isFinite(x.value))&&x.value!=="unknown"&&(x.basis===undefined||(typeof x.basis==="string"&&x.basis.length>0))}

export function validateDecisionData(records){
 const errors=[];
 for(const p of records){
  if(!p||!Array.isArray(p.plans)||!Array.isArray(p.routes))continue;
  const ids=new Set(p.routes.filter(Boolean).map(r=>r.id));
  const sourceIds=new Set((Array.isArray(p.sources)?p.sources:[]).filter(Boolean).map(s=>s.id));
  for(const [kind,items] of [["plan",p.plans],["route",p.routes],["offer",Array.isArray(p.offers)?p.offers:[]]])for(const item of items){
   if(!item||typeof item!=="object")continue;
   if(item.route_ids!==undefined&&(kind!=="plan"||!Array.isArray(item.route_ids)||!item.route_ids.length||new Set(item.route_ids).size!==item.route_ids.length||item.route_ids.some(id=>typeof id!=="string"||!ids.has(id))))errors.push(`${p.id}/${item.id}: invalid route links`);
   if(item.metrics!==undefined&&(!item.metrics||typeof item.metrics!=="object"||Array.isArray(item.metrics)||Object.entries(item.metrics).some(([k,v])=>!/^[a-z][a-z0-9_]*$/.test(k)||!validMetric(v))))errors.push(`${p.id}/${item.id}: invalid metric`);
   if(item.eligibility_conditions!==undefined&&(kind!=="offer"||!Array.isArray(item.eligibility_conditions)||!item.eligibility_conditions.length||new Set(item.eligibility_conditions).size!==item.eligibility_conditions.length||item.eligibility_conditions.some(x=>typeof x!=="string"||!/^[a-z][a-z0-9_]*$/.test(x))))errors.push(p.id+"/"+item.id+": invalid offer conditions");
   if(item.quota_policy!==undefined){const q=item.quota_policy;if(kind!=="plan"||!q||typeof q!=="object"||!sourceIds.has(q.source)||typeof q.version!=="string"||!q.version||typeof q.basis!=="string"||!q.basis||q.account_rules_required!==true||["month","week","short"].some(k=>!Array.isArray(q.windows?.[k])||q.windows[k].length!==2||!q.windows[k].every(n=>Number.isSafeInteger(n)&&n>0)||q.windows[k][0]>q.windows[k][1]||typeof q.window_semantics?.[k]!=="string"||!q.window_semantics[k]))errors.push(p.id+"/"+item.id+": invalid quota policy");}
   if(item.route_metrics!==undefined){const xs=item.route_metrics;if(kind!=="plan"||!Array.isArray(xs)||new Set(xs.map(x=>x?.id)).size!==xs.length||xs.some(x=>!x||typeof x.id!=="string"||!Array.isArray(item.route_ids)||!item.route_ids.includes(x.route_id)||!sourceIds.has(x.source)||x.evidence!=="provider_declaration"||!validDate(x.observed_at)||!validDate(x.review_after)||x.review_after<=x.observed_at||(x.effective_from!=null&&(!validDate(x.effective_from)||(x.effective_until!=null&&x.effective_from>=x.effective_until)))||(x.effective_until!=null&&(!validDate(x.effective_until)||x.effective_until<=x.observed_at))||!x.metrics||typeof x.metrics!=="object"||Array.isArray(x.metrics)||Object.entries(x.metrics).some(([k,v])=>!/^[a-z][a-z0-9_]*$/.test(k)||!validMetric(v))))errors.push(`${p.id}/${item.id}: invalid linked metrics`);}
   const rateSet=ms=>ms&&typeof ms==="object"&&!Array.isArray(ms)&&["input_rate","output_rate"].every(k=>validMetric(ms[k]))&&Object.entries(ms).filter(([k])=>["input_rate","output_rate","cached_input_rate","cache_write_rate"].includes(k)).every(([,v])=>validMetric(v)&&v.unit===`${item.currency}/Mtoken`&&typeof v.value==="number"&&v.value>=0);
   if(item.input_token_tiers!==undefined){const ts=item.input_token_tiers;if(kind!=="plan"||item.period!=="usage"||!Array.isArray(ts)||!ts.length||item.metrics!==undefined||!ts.every((t,i)=>t&&Number.isSafeInteger(t.max_input_tokens)&&t.max_input_tokens>0&&(i===0||t.max_input_tokens>ts[i-1].max_input_tokens)&&rateSet(t.metrics))||(item.route_metrics||[]).some(x=>Object.keys(x.metrics||{}).some(k=>["input_rate","output_rate","cached_input_rate","cache_write_rate"].includes(k))))errors.push(`${p.id}/${item.id}: invalid input token tiers`);}
   if(kind==="plan"&&item.period==="usage"&&(item.mechanism!=="payg"||item.amount!==null||!item.route_ids?.length||(item.input_token_tiers===undefined&&!rateSet(item.metrics))))errors.push(`${p.id}/${item.id}: invalid PAYG rates`);
  }
 }
 return errors;
}

export function decide(records,spec,measurements=[]){
 if(!Array.isArray(measurements))throw Error("Measurement groups must be an array");
 if(!spec||typeof spec!=="object"||Array.isArray(spec)||!validDate(spec.as_of)||!["plan","route","linked","offer"].includes(spec.scope))throw Error("Valid as_of and scope (plan|route|linked|offer) required");
 const allowed=new Set(["as_of","scope","require","objectives","workload","provider_ids","preference","offer_context"]);for(const k of Object.keys(spec))if(!allowed.has(k))throw Error("Unknown decision option: "+k);
 const require=spec.require??[],objectives=spec.objectives??[];
 const offerContext=spec.offer_context??{};if(!offerContext||typeof offerContext!=="object"||Array.isArray(offerContext)||Object.values(offerContext).some(v=>!v||typeof v!=="object"||Array.isArray(v)||Object.values(v).some(x=>typeof x!=="boolean")))throw Error("Invalid offer context");
 if(spec.preference!==undefined&&spec.preference!=="lexicographic")throw Error("Only explicit lexicographic preference supported");
 if(!Array.isArray(require)||!Array.isArray(objectives))throw Error("require/objectives must be arrays");
 const keyOk=k=>typeof k==="string"&&/^(provider|plan|route|link|workload|offer|measurement)\.[a-z][a-z0-9_.]*$/.test(k);
 for(const c of require){if(!c||!keyOk(c.key)||(c.basis!==undefined&&(typeof c.basis!=="string"||!c.basis))||!["eq","neq","lte","gte","lt","gt","in"].includes(c.op)||typeof c.unit!=="string"||!c.unit||(c.op==="in"? !Array.isArray(c.value)||!c.value.length||c.value.some(x=>!validMetric({value:x,unit:c.unit})):!validMetric(c)))throw Error("Invalid constraint");if(["lte","gte","lt","gt"].includes(c.op)&&typeof c.value!=="number")throw Error("Ordered constraint needs number")}
 const objectiveKeys=new Set();for(const o of objectives){if(!o||!keyOk(o.key)||(o.basis!==undefined&&(typeof o.basis!=="string"||!o.basis))||!["min","max"].includes(o.direction)||typeof o.unit!=="string"||!o.unit||objectiveKeys.has(o.key))throw Error("Invalid/duplicate objective");objectiveKeys.add(o.key)}
 if(spec.provider_ids!==undefined&&(!Array.isArray(spec.provider_ids)||!spec.provider_ids.length||spec.provider_ids.some(x=>typeof x!=="string"||!records.some(p=>p.id===x))))throw Error("Unknown provider selection");
 const w=spec.workload;if(w!==undefined&&(!w||typeof w!=="object"||Array.isArray(w)||Object.keys(w).some(k=>!["input_tokens","output_tokens","cached_input_tokens","cache_write_tokens","period","input_tokens_per_request","requests"].includes(k))||!["input_tokens","output_tokens","cached_input_tokens","cache_write_tokens"].every(k=>(!Object.hasOwn(w,k)||Number.isSafeInteger(w[k])&&w[k]>=0))||!["input_tokens","output_tokens"].every(k=>Object.hasOwn(w,k))))throw Error("Workload requires safe nonnegative integer input/output tokens; explicit uncached input/output; optional cached read and write counts");
 if(w&&(Object.hasOwn(w,"input_tokens_per_request")||Object.hasOwn(w,"requests"))){if(!Number.isSafeInteger(w.input_tokens_per_request)||w.input_tokens_per_request<=0||!Number.isSafeInteger(w.requests)||w.requests<=0||BigInt(w.input_tokens_per_request)*BigInt(w.requests)!==BigInt(w.input_tokens)+BigInt(w.cached_input_tokens??0)+BigInt(w.cache_write_tokens??0))throw Error("Homogeneous request shape must match total input tokens");}
 if(w&&Object.hasOwn(w,"period")&&! ["month","week","30d"].includes(w.period))throw Error("Invalid workload period");
 const entries=[],coverage=[],asOf=spec.as_of;
 function datum(value,unit,origin){return {value,unit,origin}}
 for(const p of records.filter(p=>!spec.provider_ids||spec.provider_ids.includes(p.id)).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)){
  if(p.decision_scope==="non_inference_catalogue"&&spec.scope!=="offer"){coverage.push({provider_id:p.id,candidates:0,stale_or_future:0,unmapped:{plans:[],routes:[]},status:"out_of_scope",source_urls:[...new Set([...p.sources.map(s=>s.url),...(p.website?[p.website]:[])])],discovery:p.discovery});continue;}
  const rows=spec.scope==="offer"?p.offers.map(o=>[null,null,o]):spec.scope==="plan"?p.plans.map(a=>[a,null]):spec.scope==="route"?p.routes.map(r=>[null,r]):p.plans.flatMap(a=>(a.route_ids||[]).map(id=>[a,p.routes.find(r=>r.id===id)]));
  const current=rows.filter(([a,r,o])=>(!o||freshForDecision(o,asOf))&&(!a||freshForDecision(a,asOf))&&(!r||freshForDecision(r,asOf)));
  const missingLinks=spec.scope==="linked"?{plans:p.plans.filter(a=>freshForDecision(a,asOf)&&!current.some(([x])=>x?.id===a.id)).map(a=>a.id),routes:p.routes.filter(r=>freshForDecision(r,asOf)&&!current.some(([,x])=>x?.id===r.id)).map(r=>r.id)}:{plans:[],routes:[]};
  coverage.push({provider_id:p.id,candidates:current.length,stale_or_future:rows.length-current.length,unmapped:missingLinks,status:current.length?"documentary_candidates":rows.length?"needs_refresh":"missing_scoped_evidence",source_urls:[...new Set([...p.sources.map(s=>s.url),...(p.website?[p.website]:[])])],discovery:p.discovery});
  for(const [a,r,o] of current){
   const m=Object.create(null),conflicting=Object.create(null);
   const put=(k,v,u,o,basis)=>{if(v!==null&&v!==undefined&&v!=="unknown")m[k]={...datum(v,u,o),...(basis?{basis}:{})}};
   const source=(c,kind)=>({provider_id:p.id,kind,id:c.id,url:p.sources.find(s=>s.id===c.source)?.url,locator:p.sources.find(s=>s.id===c.source)?.locator,effective_from:c.effective_from??null,observed_at:c.observed_at,review_after:c.review_after,effective_until:c.effective_until??null,evidence:c.evidence});
   put("provider.id",p.id,"category",null);put("provider.category",p.category,"category",null);
   if(a){const s=source(a,"plan");put("plan.id",a.id,"category",s);put("plan.mechanism",a.mechanism,"category",s);if(a.amount!==null)put("plan.price",Number(a.amount),`${a.currency}/${a.period}`,{...s,exact_decimal:a.amount});for(const [k,v] of Object.entries(a.metrics||{}))put("plan.metric."+k,v.value,v.unit,s,v.basis)}
   if(r){const s=source(r,"route");for(const k of ["model","retention","training","cache","automated_use","attestation"])put("route."+k,r[k],"category",s);for(const [k,v] of Object.entries(r.metrics||{}))put("route.metric."+k,v.value,v.unit,s,v.basis)}
   if(o){const s=source(o,"offer");put("offer.id",o.id,"category",s);put("offer.expiry_known",o.effective_until!=null,"boolean",s);for(const [k,v] of Object.entries(o.metrics||{}))put("offer.metric."+k,v.value,v.unit,s,v.basis)}
   if(a&&r){const seen=new Map();for(const c of a.route_metrics||[]){if(c.route_id!==r.id||!freshForDecision(c,asOf))continue;for(const [k,v] of Object.entries(c.metrics)){const key="link.metric."+k;const d={...datum(v.value,v.unit,source(c,"link_metric")),...(v.basis?{basis:v.basis}:{})};if(seen.has(key)){delete m[key];(conflicting[key]??=[seen.get(key)]).push(d);continue}seen.set(key,d);put(key,v.value,v.unit,d.origin,v.basis)}}}
   if(w&&a?.mechanism==="payg"&&a.period==="usage"&&(a.input_token_tiers||a.metrics?.input_rate&&a.metrics?.output_rate)){
    const tier=a.input_token_tiers?.find(t=>w.input_tokens_per_request!==undefined&&w.input_tokens_per_request<=t.max_input_tokens);
    const rates={...(a.input_token_tiers?tier?.metrics:a.metrics)},rateOrigins={};for(const [field,k] of [["input_tokens","input_rate"],["output_tokens","output_rate"],["cached_input_tokens","cached_input_rate"],["cache_write_tokens","cache_write_rate"]]){const key="link.metric."+k;if(conflicting[key])delete rates[k];else if(m[key])rates[k]=m[key];if((w[field]??0)>0&&rates[k])rateOrigins[k]=m[key]?.origin??source(a,"plan");}
    const cost=meteredCost(rates,w,a.currency);
    if(cost){const cached=(w.cached_input_tokens??0)+(w.cache_write_tokens??0)>0;const key=cached?"workload.metered_text_cost":"workload.uncached_text_cost";put(key,cost.value,a.currency,{formula:"sum(disjoint token volumes * documented component rates)/1e6",exact_decimal:cost.exact,source:source(a,"plan"),...(tier?{input_tier_max:tier.max_input_tokens}:{}),rate_origins:rateOrigins,workload:w,excludes:"tax, deposit, tool fees, retries, verification"});if(w.period)put("workload.text_charge",cost.value,a.currency,m[key].origin); }
   }
   if(w&&a&&r){
 const cap=m["plan.metric.monthly_credits"];
 if((w.period??"month")==="month"&&cap?.unit==="credit/month"&&cap.basis&&Number.isSafeInteger(cap.value)&&cap.value>=0){
  const demand=creditDemand(m,w,cap.basis);
  if(demand!==null){
   const fit=demand<=BigInt(cap.value)*2n;
   const origin={kind:"documentary_credit_estimate",formula:"sum(disjoint token volumes * published regular credits/token)",exact_half_credits:demand.toString(),inputs:["credit_input_per_token","credit_cached_input_per_token","credit_output_per_token"].map(k=>m["link.metric."+k]?.origin??null),capacity:cap.origin,excludes:"other usage, discounts, tools, entitlement and account balance"};
   if(demand<=BigInt(Number.MAX_SAFE_INTEGER))put("workload.subscription_credits",Number(demand)/2,"credit",origin,cap.basis);
   put("workload.included_credit_fit",fit,"boolean",origin,cap.basis);
   if(w.period==="month")put("workload.included_budget_fit",fit,"boolean",origin);
  }
 }
}
   if(w&&a&&r&&w.period){const result=weightedBudget(m,w);if(result)put("workload.included_budget_fit",result.fit,"boolean",result.origin);const fit=m["workload.included_budget_fit"];if(fit?.value===true&&a.mechanism==="subscription"&&a.period===w.period&&a.amount!==null)put("workload.text_charge",Number(a.amount),a.currency,{kind:"full_period_fee",exact_decimal:a.amount,fee:source(a,"plan"),capacity:fit.origin,excludes:"tax, prior usage, tools, eligibility and overflow"});}
   if(a&&r){const groups=measurements.filter(g=>g.provider_id===p.id&&g.plan_id===a.id&&g.route_id===r.id&&g.model===r.model);const requested=[...require,...objectives].filter(x=>x.key.startsWith("measurement."));const bases=[...new Set(requested.map(x=>x.basis).filter(Boolean))];const matches=groups.filter(g=>bases.length===0||bases.length===1&&g.basis===bases[0]);if(matches.length===1){const g=matches[0],origin={kind:"contributed_measurements",basis:g.basis,receipts:g.receipts,attempts:g.attempts,accepted:g.accepted,acceptance_wilson_95:g.acceptance_wilson_95};put("measurement.cost_per_accepted",g.cost_per_accepted,g.currency+"/accepted_task",origin,g.basis);put("measurement.acceptance_fraction",g.acceptance_fraction,"fraction",origin,g.basis);put("measurement.effective_output_tokens_per_second",g.effective_output_tokens_per_second,"token/s",origin,g.basis);put("measurement.human_ms",g.human_ms,"ms",origin,g.basis);}}
   const unknown=[],failed=[];
   if(o&&o.effective_until==null)unknown.push({key:"offer.effective_until",reason:"expiry_unconfirmed; recheck offer availability"});
   if(o)for(const condition of o.eligibility_conditions??["offer_eligibility_confirmed"]){const value=offerContext[p.id+"/"+o.id]?.[condition];if(value===false)failed.push({key:"offer.eligibility."+condition,actual:false,required:true});else if(value!==true)unknown.push({key:"offer.eligibility."+condition,reason:"account_eligibility_unconfirmed"}); }
   for(const c of require){const x=m[c.key];if(!x||x.unit!==c.unit||(c.basis!==undefined&&c.basis!==x.basis)||(x.basis!==undefined&&c.basis===undefined)|| (c.op==="in"?!c.value.some(v=>typeof v===typeof x.value):typeof x.value!==typeof c.value)){unknown.push({key:c.key,reason:!x?"missing_evidence":x.unit!==c.unit?"incompatible_unit":(c.basis!==undefined&&c.basis!==x.basis)||(x.basis!==undefined&&c.basis===undefined)?"incompatible_basis":"incompatible_type"});continue}
    const v=x.value,b=c.value;const eq=y=>typeof v===typeof y&&(typeof v==="number"?numericCompare(x,{value:y})===0:v===y);const d=typeof v==="number"&&typeof b==="number"?numericCompare(x,{value:b}):null;const pass=c.op==="eq"?eq(b):c.op==="neq"?!eq(b):c.op==="in"?b.some(eq):c.op==="lte"?d<=0:c.op==="gte"?d>=0:c.op==="lt"?d<0:d>0;if(!pass)failed.push({key:c.key,actual:v,op:c.op,required:b,unit:c.unit});
   }
   for(const o of objectives){const x=m[o.key];if(!x||x.unit!==o.unit||typeof x.value!=="number"||(o.basis!==undefined&&o.basis!==x.basis))unknown.push({key:o.key,reason:!x?"missing_objective_evidence":x.unit!==o.unit?"incompatible_unit":o.basis!==undefined&&o.basis!==x.basis?"incompatible_basis":"nonnumeric_objective"})}
   entries.push({id:[p.id,a?.id,r?.id,o?.id].filter(Boolean).join("/"),provider_id:p.id,plan_id:a?.id??null,route_id:r?.id??null,offer_id:o?.id??null,status:failed.length?"ineligible":unknown.length?"undetermined":"eligible",failed,unknown,metrics:m,conflicting_metrics:conflicting,conditions:[a?.details,r?.details,o?.summary].filter(Boolean)});
  }
 }
 // Keep valid within-basis comparisons, without selecting across incompatible units of account.
 const compareObjective=(a,b,o)=>(o.direction==="min"?1:-1)*numericCompare(a.metrics[o.key],b.metrics[o.key]);
 const dominates=(a,b)=>objectives.length>0&&objectives.every(o=>compareObjective(a,b,o)<=0)&&objectives.some(o=>compareObjective(a,b,o)<0);
 const rank=xs=>objectives.length?xs.filter(x=>!xs.some(y=>dominates(y,x))).map(x=>x.id).sort():[];
 const choose=xs=>{if(spec.preference!=="lexicographic"||!objectives.length||!xs.length)return [];const cmp=(a,b)=>{for(const o of objectives){const d=compareObjective(a,b,o);if(d)return d}return 0};const sorted=[...xs].sort(cmp);return sorted.filter(x=>cmp(x,sorted[0])===0).map(x=>x.id).sort()};
 const qualified=entries.filter(x=>x.status==="eligible"),groups=new Map();
 if(objectives.length)for(const x of qualified){const basis=objectives.map(o=>({key:o.key,unit:o.unit,basis:x.metrics[o.key].basis??null})),key=JSON.stringify(basis);if(!groups.has(key))groups.set(key,{basis,items:[]});groups.get(key).items.push(x)}
 const basis_frontiers=[...groups.values()].map(g=>({basis:g.basis,candidate_ids:g.items.map(x=>x.id).sort(),frontier:rank(g.items),selected:choose(g.items)}));
 if(groups.size>1){const incompatible=objectives.map(o=>({key:o.key,bases:[...new Set(qualified.map(x=>x.metrics[o.key].basis??null))].sort()})).filter(x=>x.bases.length>1);for(const x of qualified){x.status="undetermined";for(const b of incompatible)x.unknown.push({...b,reason:"incompatible_comparison_basis"})}}
 const eligible=entries.filter(x=>x.status==="eligible"),frontier=rank(eligible);
 const scoped=coverage.filter(x=>x.status!=="out_of_scope");
 // An unresolved eligibility predicate cannot change the frontier if all objective values are known, comparable and strictly dominated by a qualified candidate.
 const relevance=x=>{if(!objectives.length)return "eligibility";if(objectives.some(o=>x.unknown.some(u=>u.key===o.key)||!x.metrics[o.key]))return "potential_frontier";return eligible.some(y=>objectives.every(o=>(x.metrics[o.key].basis??null)===(y.metrics[o.key].basis??null))&&dominates(y,x))?"dominated_if_eligible":"potential_frontier"};
 const gaps=entries.filter(x=>x.status==="undetermined").flatMap(x=>x.unknown.map(u=>({provider_id:x.provider_id,candidate_id:x.id,key:u.key,reason:u.reason,required_unit:[...require,...objectives].find(c=>c.key===u.key)?.unit??null,source_urls:coverage.find(c=>c.provider_id===x.provider_id).source_urls,conflicting_claims:x.conflicting_metrics[u.key]??(u.key.startsWith("workload.")?Object.values(x.conflicting_metrics).flat():[]),priority:require.some(c=>c.key===u.key)||u.key.startsWith("offer.eligibility.")?"eligibility":"objective",frontier_relevance:relevance(x),next:"Verify the exact scoped claim and its unit/basis against current primary evidence"})));
 for(const c of scoped.filter(x=>!x.candidates||x.unmapped.plans.length||x.unmapped.routes.length||x.stale_or_future))gaps.push({provider_id:c.provider_id,reason:c.status==="needs_refresh"?"stale_or_future":"incomplete_scoped_coverage",unmapped:c.unmapped,source_urls:c.source_urls,priority:"coverage",next:"Verify applicable plan/model/route or document why out of scope"});
 gaps.sort((a,b)=>Number(a.frontier_relevance==="dominated_if_eligible")-Number(b.frontier_relevance==="dominated_if_eligible")||["eligibility","objective","coverage"].indexOf(a.priority)-["eligibility","objective","coverage"].indexOf(b.priority));
 const selected=choose(eligible);
 const unresolved=gaps.filter(g=>g.frontier_relevance!=="dominated_if_eligible").length;
 return {schema_version:"1.0.0",as_of:asOf,scope:spec.scope,criteria:spec,decision_status:!eligible.length?"no_documented_match":!objectives.length?"filtered_not_ranked":unresolved?"conditional_frontier_incomplete":"conditional_frontier",frontier,selected,basis_frontiers,comparison_status:groups.size>1?"incompatible_bases":groups.size===1?"single_comparable_basis":"no_objective_comparison",gaps,counts:{eligible:eligible.length,ineligible:entries.filter(x=>x.status==="ineligible").length,undetermined:entries.filter(x=>x.status==="undetermined").length,providers_without_current_candidates:scoped.filter(x=>!x.candidates).length,out_of_scope:coverage.length-scoped.length,providers_with_unmapped_or_stale:coverage.filter(x=>x.unmapped.plans.length||x.unmapped.routes.length||x.stale_or_future).length},candidates:entries,coverage,qualification:"documentary comparison only; provider claims, not operational admission; account eligibility, tax, actual capacity and unspecified criteria remain unproven; frontier is conditional on evidence"};
}

export function newProvider(id,name,website,date,category="unclassified",summary="New discovery; needs primary-source review."){
 if(typeof id!=="string"||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||typeof name!=="string"||!name.trim()||typeof website!=="string"||!/^https:\/\/[^/\s]+/.test(website)||!validDate(date))throw Error("Valid slug, name, HTTPS website and observation date required");
 return {schema_version:"1.0.0",id,name,website,category,discovery:{date,status:"unverified_lead",summary},sources:[],plans:[],routes:[],offers:[],observations:[]};
}

export function fieldIndex(records,asOf,scope){
 const d=decide(records,{as_of:asOf,scope});
 const fields=new Map();
 for(const c of d.candidates)for(const [key,v] of Object.entries(c.metrics)){
  const id=key+"\0"+v.unit;let f=fields.get(id);if(!f){f={key,unit:v.unit,type:typeof v.value,observations:0,provider_ids:[]};fields.set(id,f)}
  if(f.type!==typeof v.value)f.type="mixed";
  f.observations++;if(!f.provider_ids.includes(c.provider_id))f.provider_ids.push(c.provider_id);
 }
 return {as_of:asOf,scope,candidate_count:d.candidates.length,fields:[...fields.values()].sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:a.unit<b.unit?-1:a.unit>b.unit?1:0),coverage:d.coverage.map(({provider_id,candidates,stale_or_future,unmapped,status})=>({provider_id,candidates,stale_or_future,unmapped,status}))};
}

export function meteredCost(metrics,w,currency){
 const components=[["input_tokens","input_rate"],["output_tokens","output_rate"],["cached_input_tokens","cached_input_rate"],["cache_write_tokens","cache_write_rate"]];
 let total=0n;
 for(const [key,rate] of components){const n=w[key]??0;if(n===0)continue;const r=metrics[rate];if(!r||r.unit!==currency+"/Mtoken"||typeof r.value!=="number"||!Number.isFinite(r.value)||r.value<0)return null;const s=String(r.value);if(!/^\d+(\.\d{1,12})?$/.test(s))return null;const [a,b=""]=s.split(".");total+=BigInt(n)*(BigInt(a)*1000000000000n+BigInt(b.padEnd(12,"0")))}
 const scale=1000000000000000000n;const str=(total/scale).toString()+"."+(total%scale).toString().padStart(18,"0");const numeric=Number(str);return Number.isFinite(numeric)?{exact:str.replace(/0+$/,"").replace(/\.$/,""),value:numeric}:null;
}

export function numericCompare(a,b){
 if(a.origin?.exact_decimal===undefined&&b.origin?.exact_decimal===undefined)return a.value<b.value?-1:a.value>b.value?1:0;
 const parts=x=>{const s=x.origin?.exact_decimal??String(x.value);const m=/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(s);if(!m)throw Error('Invalid exact numeric evidence');const exp=Number(m[4]??0)-(m[3]?.length??0);if(!Number.isSafeInteger(exp)||Math.abs(exp)>1000||s.length>1000)throw Error('Numeric evidence outside supported precision');return [BigInt(m[1]+m[2]+(m[3]??'')),exp]};
 const [x,p]=parts(a),[y,q]=parts(b),e=Math.min(p,q),u=x*10n**BigInt(p-e),v=y*10n**BigInt(q-e);return u<v?-1:u>v?1:0;
}
