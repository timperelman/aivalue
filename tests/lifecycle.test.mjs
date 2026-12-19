import {meteredCost,freshForDecision,decide,newProvider} from "../scripts/decision.mjs";
import {dueSources,compareObservation,semanticChanges,validateReceipt,receiptMetrics} from "../scripts/lifecycle.mjs";
export function runLifecycleTests(ps,day){
 const check=(name,ok)=>{if(!ok)throw Error("FAIL "+name);console.log("PASS "+name)};
 let rejected=false;try{decide(ps,{as_of:day,scope:"linked",workload:{input_tokens:null,output_tokens:0}})}catch{rejected=true}check("null workload tokens rejected",rejected);
 check("inclusive start boundary",freshForDecision({observed_at:day,effective_from:"2099-01-01",review_after:"2099-01-02"},"2099-01-01")&&!freshForDecision({observed_at:day,effective_from:"2099-01-01",review_after:"2099-01-02"},"2098-12-31"));
 check("no-op semantic diff",semanticChanges(ps,[...ps].reverse(),day).length===0);
 check("failed fetch never advances",compareObservation({}, {status:"unavailable"}).advance_verified===false);
 check("same digest unchanged",compareObservation({sha256:"a".repeat(64)},{status:"retrieved",sha256:"a".repeat(64)}).status==="unchanged");
 check("changed digest not verified",compareObservation({sha256:"a".repeat(64)},{status:"retrieved",sha256:"b".repeat(64)}).advance_verified===false);
 const beforeDue=JSON.stringify(ps);check("due enumerator read-only",Array.isArray(dueSources(ps,day))&&JSON.stringify(ps)===beforeDue);
 check("exact decimal components",meteredCost({input_rate:{value:0.14,unit:"CAD/Mtoken"},output_rate:{value:0.7,unit:"CAD/Mtoken"},cached_input_rate:{value:0.007,unit:"CAD/Mtoken"}},{input_tokens:1000000,output_tokens:1000000,cached_input_tokens:1000000},"CAD").exact==="0.847");
 check("missing component abstains",meteredCost({input_rate:{value:0.14,unit:"CAD/Mtoken"}},{input_tokens:1000000,output_tokens:1000000},"CAD")===null);
 const receipt={"kind":"fixture","id":"fixture-1","provider_id":"cql","plan_id":"digby-payg","route_id":"digby-dart-1","model":"Digby-Dart-1","workload_id":"public-demo","workload_version":"1","oracle_id":"exact-answer","harness_version":"1","config_id":"default","currency":"CAD","observed_at":"2026-12-15","review_after":"2027-01-01","attempts":[{"id":"1","accepted":true,"wall_ms":1000,"input_tokens":100,"output_tokens":20,"human_ms":0,"charged":"0.001"},{"id":"2","accepted":false,"wall_ms":2000,"input_tokens":100,"output_tokens":30,"human_ms":0,"charged":"0.002"}],"evidence":["https://example.com/fixture"]};
 check("fixture validates but excluded",validateReceipt(receipt).length===0&&receiptMetrics([receipt],day).length===0);
 const r={...receipt,kind:"real"};check("sample arithmetic",receiptMetrics([r],day)[0].cost_per_accepted===0.003);
 check("no successes undefined",receiptMetrics([{...r,attempts:r.attempts.map(a=>({...a,accepted:false}))}],day)[0].cost_per_accepted===null);
 check("different workload versions separate",receiptMetrics([r,{...r,id:"fixture-2",workload_version:"2"}],day).length===2);
 const p=newProvider("fixture","Fixture","https://example.com/",day);p.id=r.provider_id;p.sources=[{id:"s",url:"https://example.com/",locator:"fixture"}];const c={source:"s",observed_at:day,review_after:"2099-01-01",evidence:"provider_declaration"};p.routes=[{...c,id:r.route_id,model:r.model,retention:"declared_zero",training:"prohibited",cache:"unknown",automated_use:"unknown",attestation:"unknown",details:"fixture"}];p.plans=[{...c,id:r.plan_id,amount:"1",currency:"CAD",period:"month",mechanism:"subscription",route_ids:[r.route_id],details:"fixture"}];const groups=receiptMetrics([r],day);const spec={as_of:day,scope:"linked",objectives:[{key:"measurement.cost_per_accepted",direction:"min",unit:"CAD/accepted_task",basis:groups[0].basis}]};check("measured receipt consumed by decision",decide([p],spec,groups).frontier.length===1);check("no receipt no ranking",decide([p],spec,[]).frontier.length===0);
 p.offers=[{...c,id:"offer",summary:"fixture",effective_until:"2027-01-01"}];check("unchanged offer expires across snapshots",semanticChanges([p],[p],"2027-01-01",day).some(x=>x.kind==="expired_as_of"));
}
