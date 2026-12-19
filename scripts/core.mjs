import {validateDecisionData,freshForDecision} from "./decision.mjs";
export function validate(records,dictionary){
 const errors=[],ids=new Set();
 const fail=(p,m)=>errors.push(`${p}: ${m}`);
 const date=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 for(const p of records){
  if(!p||typeof p!=="object"){fail("record","not object");continue}
  if(typeof p.id!=="string"||!/^[a-z0-9-]+$/.test(p.id)||ids.has(p.id))fail(p.id,"invalid or duplicate provider ID");ids.add(p.id);
  if(p.schema_version!=="1.0.0"||typeof p.name!=="string"||!p.name||!p.discovery||p.discovery.status!=="unverified_lead"||!date(p.discovery.date))fail(p.id,"invalid provider header");
  if(p.website!==null&&(typeof p.website!=="string"||!/^https:\/\//.test(p.website)))fail(p.id,"invalid website");
  if(!Array.isArray(p.sources)){fail(p.id,"missing sources");continue}
  const sources=new Set();
  if(p.decision_scope!==undefined&&!["non_inference_catalogue","inference_candidate","unresolved"].includes(p.decision_scope))fail(p.id,"invalid decision scope");
  for(const s of p.sources||[]){if(!s||typeof s!=="object"){fail(p.id,"invalid source");continue}if(typeof s.id!=="string"||sources.has(s.id)||typeof s.url!=="string"||!/^https:\/\//.test(s.url)||!date(s.observed_at)||!s.locator)fail(p.id,"invalid or duplicate source");sources.add(s.id)}
  for(const kind of ["plans","routes","offers","observations"]){
   const keys=new Set();if(!Array.isArray(p[kind])){fail(p.id,"missing "+kind);continue}
   for(const c of p[kind]){
    if(!c||typeof c!=="object"){fail(p.id,"invalid "+kind+" claim");continue}
    if(typeof c.id!=="string"||!c.id||keys.has(c.id))fail(p.id,"duplicate/invalid "+kind+" ID");keys.add(c.id);
    if(!sources.has(c.source)||c.evidence!=="provider_declaration"||!date(c.observed_at)||!date(c.review_after)||c.review_after<c.observed_at)fail(p.id,"invalid evidence "+c.id);
    if(c.effective_from!=null&&(!date(c.effective_from)||(c.effective_until!=null&&c.effective_from>=c.effective_until)))fail(p.id,"invalid effective start "+c.id);
    if(c.effective_until!=null&&(!date(c.effective_until)||c.effective_until<=c.observed_at))fail(p.id,"invalid expiry "+c.id);
    if(kind==="plans"&&(!/^[A-Z]{3}$/.test(c.currency)||!(c.period==="usage"?c.amount===null:typeof c.amount==="string"&&Number.isFinite(Number(c.amount))&&/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(c.amount)&&["month","member_month","30d","year"].includes(c.period))))fail(p.id,"invalid price "+c.id);
    if(kind==="routes"&&(!["declared_zero","retained","unknown"].includes(c.retention)||!["prohibited","permitted","unknown"].includes(c.training)||!["unknown","volatile_kv","persistent_possible","none"].includes(c.cache)||!["unknown","permitted","restricted","prohibited"].includes(c.automated_use)||!["unknown","provider_claimed","client_verified"].includes(c.attestation)||!c.model))fail(p.id,"invalid route "+c.id);
   }
  }
 }
 return errors.concat(validateDecisionData(records),dictionary===undefined?[]:validateMetricDictionary(records,dictionary));
}

export function fresh(c,asOf){return freshForDecision(c,asOf)}

export function query(records,opts){
 const out=[];
 for(const p of records){
  if(opts.provider&&p.id!==opts.provider)continue;
  const plans=p.plans.filter(c=>fresh(c,opts.asOf)&&(opts.budget===undefined||c.currency==="USD"&&c.period==="month"&&Number(c.amount)<=Number(opts.budget)));
  const routes=p.routes.filter(c=>fresh(c,opts.asOf)&&(!opts.zdr||c.retention==="declared_zero")&&(!opts.noTraining||c.training==="prohibited")&&(!opts.noCache||c.cache==="none")&&(!opts.automated||c.automated_use==="permitted"));
  if(opts.budget!==undefined&&!plans.length)continue;
  // No plan-to-route mapping is documented in v1; combined eligibility fails closed.
  if(opts.budget!==undefined&&(opts.zdr||opts.noTraining||opts.noCache||opts.automated)){
   const linked=plans.filter(a=>routes.some(r=>a.route_ids?.includes(r.id)));if(!linked.length)continue;
   out.push({id:p.id,name:p.name,website:p.website,category:p.category,plans:linked,routes:routes.filter(r=>linked.some(a=>a.route_ids.includes(r.id))),sources:p.sources,qualification:"documentary linked candidates only"});continue;
  }
  if((opts.zdr||opts.noTraining||opts.noCache||opts.automated)&&!routes.length)continue;
  out.push({id:p.id,name:p.name,website:p.website,category:p.category,discovery:p.discovery,observations:p.observations.filter(c=>fresh(c,opts.asOf)),plans,routes,offers:p.offers.filter(c=>fresh(c,opts.asOf)),sources:p.sources,qualification:"documentary_candidates_only; no plan-route compatibility inferred"});
 }
 return out;
}

export function render(records,asOf){
 const sort=[...records].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 const esc=x=>String(x??"unknown").replaceAll("|","\\|").replaceAll("\n"," ");
 const rows=(headers,body)=>"| "+headers.join(" | ")+" |\n| "+headers.map(()=> "---").join(" | ")+" |\n"+body.map(r=>"| "+r.map(esc).join(" | ")+" |").join("\n")+"\n";
 const src=(p,c)=>`[source](${p.sources.find(s=>s.id===c.source).url})`;
 const banner=`<!-- Generated by scripts/registry.mjs; do not edit. -->\n\nSnapshot: ${asOf}. Provider declarations, not independent assurance. Stale claims excluded from current tables; unknowns are not approvals.\n\n`;
 const active=sort.flatMap(p=>p.offers.filter(c=>fresh(c,asOf)&&c.effective_until!==null).map(c=>[p.name,c.summary,c.effective_until,src(p,c)]));
 const uncertain=sort.flatMap(p=>p.offers.filter(c=>fresh(c,asOf)&&c.effective_until===null).map(c=>[p.name,c.summary,src(p,c)]));
 const prices=sort.flatMap(p=>p.plans.filter(c=>fresh(c,asOf)).map(c=>[p.name,c.id,c.amount===null?"Metered":c.currency+" "+c.amount,c.period,c.mechanism,c.details,src(p,c)]));
 const privacy=sort.flatMap(p=>p.routes.filter(c=>fresh(c,asOf)).map(c=>[p.name,c.model,c.retention,c.training,c.cache,c.details,src(p,c)]));
 const catalogue=sort.map(p=>[`[${p.name}](../../registry/providers/${p.id}.json)`,p.category,p.sources.length?"documentary observations":"discovery only",p.discovery.summary]);
 const obj={};
 obj["dist/index.json"]=JSON.stringify({schema_version:"1.0.0",as_of:asOf,providers:sort.map(p=>({id:p.id,name:p.name,category:p.category,decision_scope:p.decision_scope??"unresolved",path:`registry/providers/${p.id}.json`,documentary_sources:p.sources.length,models:[...new Set(p.routes.filter(c=>fresh(c,asOf)).map(c=>c.model))].sort(),linked_plans:p.plans.filter(c=>fresh(c,asOf)&&c.route_ids?.some(id=>p.routes.some(r=>r.id===id&&fresh(r,asOf)))).length}))},null,2)+"\n";
 obj["docs/comparisons/providers.md"]="# Provider catalogue\n\n"+banner+rows(["Provider","Category","Evidence","Discovery lead (not verified)"],catalogue);
 obj["docs/comparisons/subscriptions.md"]="# Subscription and reserved pricing\n\n"+banner+rows(["Provider","Plan","Price","Period","Mechanism","Constraints","Evidence"],prices);
 obj["docs/comparisons/privacy.md"]="# Route privacy\n\n"+banner+"No row is operationally approved. ZDR does not imply zero volatile cache or no training.\n\n"+rows(["Provider","Route/model","Retention","Training","Cache","Scope","Evidence"],privacy);
 obj["docs/comparisons/promotions.md"]="# Promotions\n\n"+banner+"## Dated offers (end date exclusive)\n\n"+rows(["Provider","Offer","End date","Evidence"],active)+"\n## Observed offers with unknown expiry (recheck before use)\n\n"+rows(["Provider","Offer","Evidence"],uncertain);
 obj["dist/registry.json"]=JSON.stringify({schema_version:"1.0.0",as_of:asOf,providers:sort},null,2)+"\n";
 obj["dist/providers.jsonl"]=sort.map(p=>JSON.stringify(p)).join("\n")+"\n";
 obj["dist/active-promotions.json"]=JSON.stringify(sort.flatMap(p=>p.offers.filter(c=>fresh(c,asOf)&&c.effective_until!==null).map(c=>({provider_id:p.id,...c}))),null,2)+"\n";
 const csv=x=>'"'+String(x??"").replaceAll('"','""')+'"';
 obj["dist/offers.csv"]=[["provider","offer","end_exclusive","evidence"],...active].map(r=>r.map(csv).join(",")).join("\n")+"\n";
 return obj;
}

export function validateMetricDictionary(records,dictionary){
 if(!dictionary||dictionary.schema_version!=="1.0.0"||!dictionary.definitions||typeof dictionary.definitions!=="object")return ["Invalid metric dictionary"];
 const errors=[];
 for(const p of records){
  if(!p||!Array.isArray(p.plans)||!Array.isArray(p.routes)||!Array.isArray(p.offers))continue;
  for(const [kind,items] of [["plan",p.plans],["route",p.routes],["offer",p.offers],["link",p.plans.flatMap(a=>Array.isArray(a?.route_metrics)?a.route_metrics:[])]])
   for(const a of items)for(const [k,v] of Object.entries(a?.metrics||{})){
    const key=kind+".metric."+k,d=dictionary.definitions[key];
    if(!d||!v||d.type!==typeof v.value||!Array.isArray(d.units)||!d.units.includes(v.unit)||d.basis_required&&!v.basis)errors.push(p.id+"/"+a.id+": metric dictionary mismatch "+key);
   }
 }
 return errors;
}
