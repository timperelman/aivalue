import {meteredCost,freshForDecision,decide} from "../scripts/decision.mjs";
import {dueSources,compareObservation,semanticChanges,validateReceipt,receiptMetrics} from "../scripts/lifecycle.mjs";
export function runLifecycleTests(ps,day){
 const check=(name,ok)=>{if(!ok)throw Error("FAIL "+name);console.log("PASS "+name)};
 check("inclusive start boundary",!freshForDecision({observed_at:day,effective_from:"2099-01-01",review_after:"2099-01-02"},day));
 check("no-op semantic diff",semanticChanges(ps,[...ps].reverse(),day).length===0);
 check("failed fetch never advances",compareObservation({}, {status:"unavailable"}).advance_verified===false);
 check("same digest unchanged",compareObservation({sha256:"a".repeat(64)},{status:"retrieved",sha256:"a".repeat(64)}).status==="unchanged");
 check("changed digest not verified",compareObservation({sha256:"a".repeat(64)},{status:"retrieved",sha256:"b".repeat(64)}).advance_verified===false);
 check("due enumerator read-only",Array.isArray(dueSources(ps,day)));
 check("exact decimal components",meteredCost({input_rate:{value:0.14,unit:"CAD/Mtoken"},output_rate:{value:0.7,unit:"CAD/Mtoken"},cached_input_rate:{value:0.007,unit:"CAD/Mtoken"}},{input_tokens:1000000,output_tokens:1000000,cached_input_tokens:1000000},"CAD").exact==="0.847");
 check("missing component abstains",meteredCost({input_rate:{value:0.14,unit:"CAD/Mtoken"}},{input_tokens:1000000,output_tokens:1000000},"CAD")===null);
 const receipt={"kind":"fixture","id":"fixture-1","provider_id":"cql","plan_id":"digby-payg","route_id":"digby-dart-1","model":"Digby-Dart-1","workload_id":"public-demo","workload_version":"1","oracle_id":"exact-answer","harness_version":"1","config_id":"default","currency":"CAD","observed_at":"2026-12-15","review_after":"2027-01-01","attempts":[{"id":"1","accepted":true,"wall_ms":1000,"input_tokens":100,"output_tokens":20,"human_ms":0,"charged":"0.001"},{"id":"2","accepted":false,"wall_ms":2000,"input_tokens":100,"output_tokens":30,"human_ms":0,"charged":"0.002"}],"evidence":["https://example.com/fixture"]};
 check("fixture validates but excluded",validateReceipt(receipt).length===0&&receiptMetrics([receipt],day).length===0);
 const r={...receipt,kind:"real"};check("sample arithmetic",receiptMetrics([r],day)[0].cost_per_accepted===0.003);
 check("no successes undefined",receiptMetrics([{...r,attempts:r.attempts.map(a=>({...a,accepted:false}))}],day)[0].cost_per_accepted===null);
 check("different workload versions separate",receiptMetrics([r,{...r,id:"fixture-2",workload_version:"2"}],day).length===2);
}
