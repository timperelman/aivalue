import {validateInfrastructure,decideInfrastructure,renderInfrastructure} from '../scripts/infrastructure.mjs';

export function runInfrastructureTests(d){
 const checks=[],check=(name,ok)=>{if(!ok)throw Error("FAIL "+name);checks.push(name)};
 const copy=x=>JSON.parse(JSON.stringify(x)),day="2026-12-17";
 check("catalogue valid: "+validateInfrastructure(d).join("; "),validateInfrastructure(d).length===0);
 const e={source_url:"https://example.com/policy",locator:"fixture",observed_at:day,review_after:"2026-12-24"};
 const fact={kind:"fact",predicate:"commercial_primary_site",scope:"free_plan",value:true};
 const record=(id,value)=>({id,category:"hosting",source_url:"https://example.com/",use_case:"fixture",operationally_qualified:false,privacy:{},free_tier:{availability:"provider_declared",quotas:{requests_per_day:100},evidence:e},policy_observations:value===undefined?[]:[{key:"fixture",topic:"commercial_use",scope:"fixture",summary:"fixture",evidence:"provider_declaration",...e,facts:[{predicate:fact.predicate,scope:fact.scope,value}]}]});
 const f={schema_version:1,records:[record("yes",true),record("no",false),record("unknown")]};
 const spec={as_of:day,ids:["yes","no","unknown","absent-provider"],requirements:[fact]};
 let result=decideInfrastructure(f,spec),status=id=>result.results.find(r=>r.id===id)?.status;
 check("affirmative, restriction, unknown",status("yes")==="eligible"&&status("no")==="ineligible"&&status("unknown")==="undetermined");
 check("uncovered ID surfaced",result.uncovered_ids[0]==="absent-provider");
 result=decideInfrastructure(f,{...spec,as_of:"2026-12-24"});check("exclusive review date",status("yes")==="undetermined");
 result=decideInfrastructure(f,{...spec,as_of:"2026-12-16"});check("future evidence excluded",status("no")==="undetermined");
 result=decideInfrastructure(f,{...spec,requirements:[{...fact,scope:"paid_plan"}]});check("scope isolation",result.results.every(r=>r.status==="undetermined"));
 let m=copy(f),c=copy(m.records[0].policy_observations[0]);c.key="fixture-conflict";c.facts[0].value=false;m.records[0].policy_observations.push(c);
 result=decideInfrastructure(m,spec);check("conflicting current evidence",status("yes")==="undetermined");
 m=copy(f);m.records[0].policy_observations[0].source_url="";check("missing evidence rejected",validateInfrastructure(m).length>0);
 m=copy(f);m.records.push(m.records[0]);check("duplicate provider rejected",validateInfrastructure(m).length>0);
 m=copy(f);m.records[0].free_tier.quotas.requests_per_day="100";check("quota coercion rejected",validateInfrastructure(m).length>0);
 const quota={kind:"min_free_quota",metric:"requests_per_day",amount:100};
 m=copy(f);m.records[2].free_tier.quotas=null;
 result=decideInfrastructure(m,{as_of:day,requirements:[quota]});check("quota equality and unknown",status("yes")==="eligible"&&status("unknown")==="undetermined");
 result=decideInfrastructure(f,{as_of:day,requirements:[{...quota,amount:101}]});check("quota violation",status("yes")==="ineligible");
 for(const invalid of [{...spec,as_of:"2026-02-30"},{...spec,requirements:[]},{...spec,requirements:[{...quota,amount:"100"}]},{...spec,requirements:[{...quota,metric:"internet_egress_price_USD"}]},{...spec,budget:0}]){let refused=false;try{decideInfrastructure(f,invalid)}catch{refused=true}check("invalid criterion rejected",refused)}
 m=copy(f);m.records[0].operationally_qualified=true;check("unsupported operational approval rejected",validateInfrastructure(m).length>0);
 check("no operational approval from documentary result",result.results.every(r=>r.operationally_qualified===false));
 check("deterministic generation for record order",JSON.stringify(renderInfrastructure(d))===JSON.stringify(renderInfrastructure({...d,records:[...d.records].reverse()})));
 return checks;
}
