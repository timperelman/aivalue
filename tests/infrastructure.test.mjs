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
 // Real #20 documentary workload consumer; the same account-wide pool is not six independent quotas.
 const budgetDay="2026-12-23",budget={kind:"free_meter_pool_fit",pool:"team_monthly_credits",scope:"free_credit_based_plan",usage_scope:"all_team_projects_billing_cycle",usage:{production_deploys:"2",non_server_compute_gb_hours:"0",server_compute_gb_hours:"0",bandwidth_gb:"5",web_requests:"50000",ai_model_usage_usd:"0"},min_remaining_credits:"60"};
 const net=(data=d,q=budget,as_of=budgetDay)=>decideInfrastructure(data,{as_of,ids:["netlify"],requirements:[fact,q]}).results[0];
 const budgetRow=r=>r.requirements[1],resultAmount=r=>budgetRow(r).observed?.projected_credits;
 let actual=net();
 check("real Netlify scenario documentary commercial and credit pool fit",actual.status==="eligible"&&budgetRow(actual).status==="satisfied"&&resultAmount(actual).numerator==="140"&&resultAmount(actual).denominator==="1"&&budgetRow(actual).observed.remaining_credits.numerator==="160"&&actual.operationally_qualified===false);
 const zero=Object.fromEntries(Object.keys(budget.usage).map(k=>[k,"0"]));
 actual=net(d,{...budget,usage:{...zero,bandwidth_gb:"15"},min_remaining_credits:"0"});
 check("exact exhausted hard cap is violated even with zero requested reserve",budgetRow(actual).status==="violated"&&resultAmount(actual).numerator==="300");
 actual=net(d,{...budget,usage:{...zero,bandwidth_gb:"14.999999"},min_remaining_credits:"0"});
 check("rational sub-credit precision preserves real nonzero headroom",budgetRow(actual).status==="satisfied"&&budgetRow(actual).observed.remaining_credits.numerator==="1"&&budgetRow(actual).observed.remaining_credits.denominator==="50000");
 actual=net(d,{...budget,min_remaining_credits:"161"});check("explicit minimum reserve is enforced",budgetRow(actual).status==="violated");actual=net(d,{...budget,min_remaining_credits:"160"});check("exact nonzero reserve equality remains satisfied",budgetRow(actual).status==="satisfied");
 actual=net(d,{...budget,usage:{...zero,web_requests:"1",ai_model_usage_usd:"0.01"},min_remaining_credits:"0"});
 check("fractional exact weighted meters combine without binary rounding",resultAmount(actual).numerator==="9001"&&resultAmount(actual).denominator==="5000");
 let incomplete=copy(budget);delete incomplete.usage.ai_model_usage_usd;
 actual=net(d,incomplete);check("missing meter never assumed zero",budgetRow(actual).status==="undetermined"&&budgetRow(actual).missing_metrics.includes("ai_model_usage_usd"));
 actual=net(d,{...budget,usage:{...budget.usage,unsupported_meter:"0"}});check("unknown meter never treated as free",budgetRow(actual).status==="undetermined"&&budgetRow(actual).extra_metrics.includes("unsupported_meter"));
 actual=net(d,{...budget,usage:{...budget.usage,web_requests:"0.5"}});check("count meter cannot accept fraction",budgetRow(actual).status==="undetermined");
 actual=net(d,budget,"2026-12-30");check("exclusive review date invalidates credit plan",budgetRow(actual).status==="undetermined");
 actual=net(d,{...budget,scope:"legacy_plan"});check("meter evidence not reused across subscription scopes",budgetRow(actual).status==="undetermined");
 let meterData=copy(d),provider=meterData.records.find(x=>x.id==="netlify"),meterObs=provider.policy_observations.find(x=>x.key==="credit-meter-rates-20261223");
 let conflict=copy(meterObs);conflict.key="fixture-conflicting-meter-rates";conflict.metered_budgets[0].capacity=301;provider.policy_observations.push(conflict);
 actual=net(meterData);check("conflicting current metered budgets remain undetermined",budgetRow(actual).status==="undetermined");
 provider.policy_observations.pop();meterObs.metered_budgets[0].rates.push(copy(meterObs.metered_budgets[0].rates[0]));check("duplicate meter rejected by catalogue validator",validateInfrastructure(meterData).length>0);
 meterObs.metered_budgets[0].rates.pop();delete meterObs.metered_budgets[0].coverage;check("incomplete documented meter coverage rejected",validateInfrastructure(meterData).length>0);
 for(const invalid of [{...budget,usage_scope:"one_project"},{...budget,usage:{...budget.usage,bandwidth_gb:5}},{...budget,usage:{...budget.usage,bandwidth_gb:"-1"}},{...budget,usage:{...budget.usage,bandwidth_gb:"1e2"}},{...budget,usage:{...budget.usage,bandwidth_gb:"5\n"}}]){let refused=false;try{net(d,invalid)}catch{refused=true}check("malformed or partial-account scenario rejected",refused)}
 const candidates=decideInfrastructure(d,{as_of:budgetDay,ids:["netlify","vercel","github-pages"],requirements:[fact,budget]});check("incompatible free commercial providers remain ineligible without invented meter rates",candidates.results.find(x=>x.id==="netlify").status==="eligible"&&candidates.results.filter(x=>x.id!=="netlify").every(x=>x.status==="ineligible"&&budgetRow(x).status==="undetermined"&&x.operationally_qualified===false));
 return checks;
}
