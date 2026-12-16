import {decide,newProvider,fieldIndex,freshForDecision} from "../scripts/decision.mjs";
import {validate,query} from "../scripts/core.mjs";
export function runDecisionTests(ps,day){
 const check=(name,ok)=>{if(!ok)throw Error("FAIL "+name);console.log("PASS "+name)};
 const spec={as_of:day,scope:"linked",require:[{key:"route.retention",op:"eq",value:"declared_zero",unit:"category"},{key:"plan.price",op:"lte",value:10,unit:"USD/month"}],objectives:[{key:"plan.price",direction:"min",unit:"USD/month"}]};
 const d=decide(ps,spec);
 // Current market evidence may legitimately disappear; compute the witness set from scoped claims, not from decision output.
 const expected=ps.filter(p=>p.decision_scope!=="non_inference_catalogue").flatMap(p=>p.plans.filter(a=>freshForDecision(a,day)&&a.period==="month"&&a.currency==="USD"&&a.amount!==null&&Number(a.amount)<=10).flatMap(a=>p.routes.filter(r=>a.route_ids?.includes(r.id)&&freshForDecision(r,day)&&r.retention==="declared_zero").map(r=>({id:p.id+"/"+a.id+"/"+r.id,training:r.training}))));
 const actual=d.candidates.filter(x=>x.status==="eligible").map(x=>x.id).sort();
 check("real linked budget and retention candidates",JSON.stringify(actual)===JSON.stringify(expected.map(x=>x.id).sort()));
 check("all providers remain explicit",d.coverage.length===ps.length);
 check("currency mismatch undetermined",decide(ps,{as_of:day,scope:"plan",require:[{key:"plan.price",op:"lte",value:10,unit:"USD/month"}]}).candidates.every(x=>x.metrics["plan.price"]?.unit==="USD/month"||x.status==="undetermined"));
 const training=decide(ps,{...spec,require:[...spec.require,{key:"route.training",op:"eq",value:"prohibited",unit:"category"}]});
 check("unknown training not approved",JSON.stringify(training.candidates.filter(x=>x.status==="eligible").map(x=>x.id).sort())===JSON.stringify(expected.filter(x=>x.training==="prohibited").map(x=>x.id).sort()));
 check("expired or stale excluded",decide(ps,{...spec,as_of:"0001-01-01"}).candidates.length===0);
 const fixture=newProvider("fixture-payg","Fixture","https://example.com/",day);const claim={source:"s",evidence:"provider_declaration",observed_at:day,review_after:"2099-01-01"};fixture.sources=[{id:"s",url:"https://example.com/",kind:"provider_document",observed_at:day,locator:"fixture"}];fixture.routes=[{...claim,id:"r",model:"fixture",retention:"declared_zero",training:"prohibited",cache:"none",automated_use:"unknown",attestation:"unknown",details:"fixture"}];fixture.plans=[{...claim,id:"p",mechanism:"payg",amount:null,currency:"CAD",period:"usage",details:"fixture",route_ids:["r"],metrics:{input_rate:{value:0.14,unit:"CAD/Mtoken"},output_rate:{value:0.7,unit:"CAD/Mtoken"}}}];check("PAYG workload estimate",decide([fixture],{as_of:day,scope:"linked",workload:{input_tokens:10000000,output_tokens:1000000},objectives:[{key:"workload.uncached_text_cost",direction:"min",unit:"CAD"}]}).candidates[0].metrics["workload.uncached_text_cost"].value===2.1);
 check("zero-budget legacy query",query(ps,{asOf:day,budget:"0"}).every(x=>x.plans.every(a=>a.amount==="0"&&a.currency==="USD"&&a.period==="month")));
 check("no unlinked private plan",query(ps,{asOf:day,budget:"10",zdr:true}).every(x=>x.plans.every(a=>x.routes.some(r=>a.route_ids?.includes(r.id)))));
 const sub=JSON.parse(JSON.stringify(fixture));sub.plans=[{...claim,id:"s",amount:"10",currency:"USD",period:"month",mechanism:"subscription",details:"fixture",route_ids:["r"]}];check("legacy combined returns linked",query([sub],{asOf:day,budget:"10",zdr:true}).length===1);
 check("deterministic frontier",JSON.stringify(decide([...ps].reverse(),spec))===JSON.stringify(d));
 const p=newProvider("new-service","New Service","https://example.com/",day);
 check("new contributor stub valid",validate([p]).length===0);
 check("new stub cannot become qualified",decide([p],spec).frontier.length===0);
 const x=JSON.parse(JSON.stringify([fixture]));x[0].plans[0].route_ids=["nonexistent"];check("broken route link rejected",validate(x).length>0);
 const y=JSON.parse(JSON.stringify([fixture]));y[0].plans[0].metrics.input_rate.unit="USD/Mtoken";check("PAYG unit mismatch rejected",validate(y).length>0);
 const z=JSON.parse(JSON.stringify([fixture]));z[0].plans[0].metrics.fake={value:NaN,unit:"score"};check("nonfinite metric rejected",validate(z).length>0);
 let refused=false;try{decide(ps,{...spec,objectives:[{key:"plan.price",direction:"maximize",unit:"USD/month"}]})}catch{refused=true}check("malformed objective rejected",refused);
 refused=false;try{decide(ps,{...spec,require:[{key:"route.training",op:"eq",value:"unknown",unit:"category"}]})}catch{refused=true}check("unknown is not explicit eligibility",refused);
 const s={as_of:day,scope:"plan",objectives:[{key:"plan.price",direction:"min",unit:"USD/month"},{key:"plan.metric.concurrency",direction:"max",unit:"request"}]};
 const make=(id,amount,n)=>({...p,id,plans:[{id:"a",amount:String(amount),currency:"USD",period:"month",mechanism:"subscription",metrics:{concurrency:{value:n,unit:"request"}},observed_at:day,review_after:"2099-01-01"}]});
 const q=decide([make("a",2,1),make("b",3,2),make("c",4,1)],s);check("Pareto tradeoff and dominated candidate",JSON.stringify(q.frontier)===JSON.stringify(["a/a","b/a"]));
 check("no objective no fabricated winner",decide(ps,{as_of:day,scope:"plan"}).frontier.length===0);
 check("unknown custom criterion explicit",decide([fixture],{as_of:day,scope:"plan",require:[{key:"plan.metric.some_new_measure",op:"gte",value:1,unit:"score"}]}).counts.undetermined===1);
 const allowance={...claim,id:"allowance",route_id:"r",metrics:{monthly_vendor_allowance:{value:40,unit:"vendor_list_USD/month"}}};sub.plans[0].route_metrics=[allowance];const aSpec={as_of:day,scope:"linked",objectives:[{key:"link.metric.monthly_vendor_allowance",direction:"max",unit:"vendor_list_USD/month"}]};check("scoped allowance with provenance",decide([sub],aSpec).candidates[0].metrics["link.metric.monthly_vendor_allowance"].origin.url==="https://example.com/");
 sub.plans[0].route_metrics.push({...allowance,id:"conflict",metrics:{monthly_vendor_allowance:{value:60,unit:"vendor_list_USD/month"}}});check("conflicting linked claims abstain",decide([sub],aSpec).counts.undetermined===1);
 sub.plans[0].route_metrics=[{...allowance,review_after:day}];check("stale allowance cannot rank",decide([sub],aSpec).counts.undetermined===1);
 sub.plans[0].route_metrics=[{...allowance,route_id:"missing"}];check("invalid metric scope rejected",validate([sub]).length>0);
 fixture.offers=[{...claim,id:"gift",summary:"fixture",effective_until:null,metrics:{credit:{value:10,unit:"CAD"}}}];const oSpec={as_of:day,scope:"offer",objectives:[{key:"offer.metric.credit",direction:"max",unit:"CAD"}]};check("unknown offer expiry not ranked",decide([fixture],oSpec).counts.undetermined===1);fixture.offers[0].effective_until="2027-01-01";check("dated offer still needs eligibility",decide([fixture],oSpec).counts.undetermined===1);check("dated offer eligible with explicit account context",decide([fixture],{...oSpec,offer_context:{"fixture-payg/gift":{offer_eligibility_confirmed:true}}}).frontier[0]==="fixture-payg/gift");check("expired offer absent",decide([fixture],{...oSpec,as_of:"2027-01-01"}).candidates.length===0);check("field catalogue exposes metric units",fieldIndex([fixture],day,"offer").fields.some(f=>f.key==="offer.metric.credit"&&f.unit==="CAD"));
}
