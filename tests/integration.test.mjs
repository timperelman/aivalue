import {decide} from "../scripts/decision.mjs";
import {validate,render} from "../scripts/core.mjs";
import {semanticChanges} from "../scripts/lifecycle.mjs";

// A simulated correction on a real record, never written to the catalogue.
export function runIntegrationTests(records,day){
 const check=(name,ok)=>{if(!ok)throw Error("FAIL "+name);console.log("PASS "+name)};
 const original=records.find(p=>p.id==="private-inference");
 if(!original)throw Error("Missing Private Inference witness");
 const p=structuredClone(original);
 const plan=p.plans.find(a=>a.id==="openai-gpt-6-1-sol-zdr-prepaid");
 if(!plan?.metrics?.input_rate)throw Error("Missing tariff witness");
 const spec={as_of:day,scope:"linked",provider_ids:[p.id],
  workload:{input_tokens:1000000,output_tokens:1000000},
  objectives:[{key:"workload.uncached_text_cost",direction:"min",unit:"USD"}]};
 const id=[p.id,plan.id,plan.route_ids[0]].join("/");
 const candidate=ps=>decide(ps,spec).candidates.find(c=>c.id===id);
 const before=candidate([original])?.metrics["workload.uncached_text_cost"];
 if(!before)throw Error("Missing initial cost witness");
 plan.metrics.input_rate.value+=1;
 check("correction remains valid",validate([p]).length===0);
 const delta=semanticChanges([original],[p],day);
 check("correction appears in semantic feed",delta.some(e=>e.id===p.id+"/plans/"+plan.id&&e.kind==="corrected"));
 const exports=render([p],day);
 const exported=JSON.parse(exports["dist/registry.json"]).providers;
 const after=candidate(exported)?.metrics["workload.uncached_text_cost"];
 check("generated export changes decision by documented volume",after&&after.value===before.value+1);
 check("original record unchanged",candidate([original]).metrics["workload.uncached_text_cost"].value===before.value);
 plan.review_after=day;
 check("expired correction cannot qualify",!candidate([p]));
 const stale=JSON.parse(render([p],day)["dist/registry.json"]).providers;
 check("export preserves expiry refusal",!candidate(stale));
}
