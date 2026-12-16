import {validDate,decide,freshForDecision} from "./decision.mjs";
export function dueSources(records,asOf,spec){
 if(!validDate(asOf))throw Error("Invalid as-of");
 const gaps=spec?decide(records,{...spec,as_of:asOf}).gaps:[];
 const priority=new Map(),exact=new Map();for(const g of gaps){const n=g.frontier_relevance==="dominated_if_eligible"?3:g.priority==="eligibility"?0:g.priority==="objective"?1:2;priority.set(g.provider_id,Math.min(priority.get(g.provider_id)??3,n));for(const c of g.conflicting_claims??[]){if(c.origin?.url){const k=g.provider_id+"\0"+c.origin.url;exact.set(k,Math.min(exact.get(k)??3,n));}}}
 const results=[];
 for(const p of records){if(spec?.provider_ids&&!spec.provider_ids.includes(p.id))continue;if(p.decision_scope==="non_inference_catalogue"&&spec?.scope!=="offer")continue;
  for(const s of p.sources){const cs=[...p.plans,...p.routes,...p.offers,...p.observations,...p.plans.flatMap(a=>a.route_metrics||[])].filter(c=>c.source===s.id);const due=cs.filter(c=>c.observed_at<=asOf&&c.review_after<=asOf);if(due.length||priority.has(p.id))results.push({provider_id:p.id,source_id:s.id,url:s.url,locator:s.locator,priority:exact.get(p.id+"\0"+s.url)??Math.min(3,(priority.get(p.id)??3)+1),reason:exact.has(p.id+"\0"+s.url)?"conflicting_claim":due.length?"review_due":"decision_gap",claims:due.map(c=>c.id),observed_at:s.observed_at})}
  if(!p.sources.length&&p.website)results.push({provider_id:p.id,source_id:null,url:p.website,locator:null,priority:priority.get(p.id)??3,reason:"unverified_discovery",claims:[],observed_at:null});
 }
 return results.sort((a,b)=>a.priority-b.priority||a.provider_id.localeCompare(b.provider_id)||String(a.source_id).localeCompare(String(b.source_id)));
}

export function compareObservation(previous,current){
 if(!current||current.status!=="retrieved")return {status:"unavailable",advance_verified:false,detail:current?.detail??"No successful retrieval"};
 if(typeof current.sha256!=="string"||!/^[a-f0-9]{64}$/.test(current.sha256))throw Error("Invalid observed digest");
 return {status:previous?.sha256===current.sha256?"unchanged":"changed_candidate",advance_verified:false,sha256:current.sha256};
}

export function semanticChanges(before,after,asOf,previousAsOf=asOf){
 if(!validDate(asOf)||!validDate(previousAsOf)||previousAsOf>asOf)throw Error("Invalid as-of range");
 const collect=records=>{const m=new Map();for(const p of records){m.set(p.id,{id:p.id,category:p.category,decision_scope:p.decision_scope,name:p.name,website:p.website});for(const k of ["plans","routes","offers","observations","sources"]){for(const c of p[k]){const {route_metrics,...rest}=c;m.set(p.id+"/"+k+"/"+c.id,rest);for(const v of route_metrics||[])m.set(p.id+"/"+k+"/"+c.id+"/link/"+v.id,v)}}}return m};
 const stable=x=>x===undefined?undefined:JSON.stringify(x, (k,v)=>k==="route_ids"&&Array.isArray(v)?[...v].sort():v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const semantic=c=>c===undefined?undefined:Object.fromEntries(Object.entries(c).filter(([k])=>!["observed_at","review_after"].includes(k)));
 const a=collect(before),b=collect(after),events=[];
 for(const id of [...new Set([...a.keys(),...b.keys()])].sort()){
  const x=a.get(id),y=b.get(id);let kind;
  if(x===undefined)kind="added";else if(y===undefined)kind="removed";else if(stable(x)!==stable(y))kind=stable(semantic(x))===stable(semantic(y))?"observation_updated":"corrected";
  if(kind)events.push({id,kind,before:x??null,after:y??null});
  if(y&&y.effective_until&&y.effective_until<=asOf&&(!x?.effective_until||x.effective_until>previousAsOf||kind==="added"))events.push({id,kind:"expired_as_of",effective_until:y.effective_until});
 }
 return events;
}

export function validateReceipt(r){
 const e=[];if(!r||typeof r!=="object")return ["receipt must be object"];
 for(const k of ["id","provider_id","plan_id","route_id","model","workload_id","workload_version","oracle_id","harness_version","config_id","currency","observed_at","review_after"])if(typeof r[k]!=="string"||!r[k])e.push("missing "+k);
 if(!validDate(r.observed_at)||!validDate(r.review_after)||r.review_after<=r.observed_at)e.push("invalid dates");
 if(!["real","fixture"].includes(r.kind))e.push("invalid kind");
 if(!/^[A-Z]{3}$/.test(r.currency||""))e.push("invalid currency");
 if(!Array.isArray(r.attempts)||!r.attempts.length)e.push("no attempts");else {const ids=new Set();for(const a of r.attempts){if(!a||typeof a.id!=="string"||!a.id||ids.has(a.id)||typeof a.accepted!=="boolean"||!Number.isSafeInteger(a.wall_ms)||a.wall_ms<0||!Number.isSafeInteger(a.input_tokens)||a.input_tokens<0||!Number.isSafeInteger(a.output_tokens)||a.output_tokens<0||!Number.isSafeInteger(a.human_ms)||a.human_ms<0||typeof a.charged!=="string"||!/^(0|[1-9]\d*)(\.\d{1,12})?$/.test(a.charged))e.push("invalid attempt");ids.add(a?.id)}}
 if(r.kind==="real"&&(!Array.isArray(r.evidence)||!r.evidence.length||r.evidence.some(x=>typeof x!=="string"||!x.startsWith("https://"))))e.push("real receipt requires public evidence URL");
 return e;
}

export function receiptMetrics(receipts,asOf){
 if(!validDate(asOf))throw Error("Invalid as-of");
 const groups=new Map(),ids=new Set();
 for(const r of receipts){const err=validateReceipt(r);if(err.length)throw Error(err.join("; "));if(ids.has(r.id))throw Error("duplicate receipt ID");ids.add(r.id);if(r.kind!=="real"||!freshForDecision(r,asOf))continue;
  const key=JSON.stringify([r.provider_id,r.plan_id,r.route_id,r.model,r.workload_id,r.workload_version,r.oracle_id,r.harness_version,r.config_id,r.currency]);let g=groups.get(key);if(!g){g={provider_id:r.provider_id,plan_id:r.plan_id,route_id:r.route_id,model:r.model,basis:JSON.stringify([r.workload_id,r.workload_version,r.oracle_id,r.harness_version,r.config_id]),currency:r.currency,attempts:0,accepted:0,charge_units:0n,wall_ms:0,human_ms:0,output_tokens:0,receipts:[]};groups.set(key,g)}
  const toUnits=s=>{const [a,b=""]=s.split(".");return BigInt(a)*1000000000000n+BigInt(b.padEnd(12,"0"))};
  for(const a of r.attempts){g.attempts++;g.accepted+=Number(a.accepted);g.charge_units+=toUnits(a.charged);g.wall_ms+=a.wall_ms;g.human_ms+=a.human_ms;g.output_tokens+=a.output_tokens}
  g.receipts.push({id:r.id,observed_at:r.observed_at,evidence:r.evidence});
 }
 return [...groups.values()].map(g=>{const {charge_units,...rest}=g;const cost=Number(charge_units)/1e12;const phat=g.accepted/g.attempts,z=1.96,den=1+z*z/g.attempts,mid=(phat+z*z/(2*g.attempts))/den,half=z*Math.sqrt(phat*(1-phat)/g.attempts+z*z/(4*g.attempts*g.attempts))/den;return {...rest,total_charged:cost,cost_per_accepted:g.accepted?cost/g.accepted:null,acceptance_fraction:phat,acceptance_wilson_95:[Math.max(0,mid-half),Math.min(1,mid+half)],effective_output_tokens_per_second:g.wall_ms?g.output_tokens/(g.wall_ms/1000):null}}).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
}
