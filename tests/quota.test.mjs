import {quotaAssess} from "../scripts/quota.mjs";
import {decide} from "../scripts/decision.mjs";
import {validate} from "../scripts/core.mjs";
export function runQuotaTests(ps,day){
 const check=(n,v)=>{if(!v)throw Error("FAIL "+n);console.log("PASS "+n)};
 const ex={"as_of":"2026-12-15","provider_id":"openkodo","plan_id":"go","basis":"openkodo-vendor-list","rule_version":"december-2026-revised","windows":{"month":[{"route_id":"minimax-m4","debit":"20"},{"route_id":"deepseek-v4-1-flash-1017","debit":"60"}],"week":[{"route_id":"minimax-m4","debit":"8"},{"route_id":"deepseek-v4-1-flash-1017","debit":"12"}],"short":[{"route_id":"minimax-m4","debit":"4"},{"route_id":"deepseek-v4-1-flash-1017","debit":"6"}]}};
 const q=quotaAssess(ps,ex);check("mixed model quotas joint, exact fractions",q.status==="exceeds_included_quota"&&q.windows[0].used_fraction_lower_bound==="1/1"&&q.windows[1].status==="exceeds"&&q.windows[2].status==="fits");
 const fit=JSON.parse(JSON.stringify(ex));fit.windows.week[0].debit="4";check("three windows fit conditionally",quotaAssess(ps,fit).status==="fits_documented_quota");
 check("wrong billing revision abstains",quotaAssess(ps,{...fit,rule_version:"legacy"}).status==="undetermined");check("incompatible debit basis abstains",quotaAssess(ps,{...fit,basis:"opencode-vendor-list"}).status==="undetermined");check("stale allowance abstains",quotaAssess(ps,{...fit,as_of:"2026-12-22"}).status==="undetermined");
 const crossing={...fit,windows:{month:[],week:[],short:[{route_id:"minimax-m4",debit:"8"}]}};check("reset-crossing windows not assumed nested",quotaAssess(ps,crossing).status==="exceeds_included_quota");
 let bad=false;try{quotaAssess(ps,{...fit,windows:{...fit.windows,short:[{route_id:"minimax-m4",debit:1}]}})}catch{bad=true}check("nondecimal debit rejected",bad);
 const missing={...fit,windows:{...fit.windows,short:[{route_id:"unknown",debit:"1"}]}};check("unknown allowance never passes",quotaAssess(ps,missing).status==="undetermined");
 const mm={"as_of":"2026-12-15","scope":"linked","provider_ids":["mimo"],"workload":{"input_tokens":10000000,"output_tokens":1000000,"cached_input_tokens":2000000},"require":[{"key":"route.model","op":"eq","unit":"category","value":"MiMo V2.6 Pro"},{"key":"workload.included_credit_fit","op":"eq","unit":"boolean","value":true,"basis":"mimo-tokenplan-dec2026"}],"objectives":[{"key":"plan.price","unit":"USD/month","direction":"min"}]};
 const decision=decide(ps,mm);check("real MiMo documented credit consumer",decision.frontier[0]==="mimo/lite/mimo-v2-6-pro"&&decision.candidates.find(x=>x.id==="mimo/lite/mimo-v2-6-pro").metrics["workload.subscription_credits"].value===3605000000);
 check("MiMo over quota fails",decide(ps,{...mm,workload:{input_tokens:20000000,output_tokens:1000000}}).candidates.find(x=>x.id==="mimo/lite/mimo-v2-6-pro").status==="ineligible");
 check("unknown MiMo cache write rate abstains",decide(ps,{...mm,workload:{...mm.workload,cache_write_tokens:1}}).frontier.length===0);
 const badPolicy=JSON.parse(JSON.stringify(ps.find(p=>p.id==="openkodo")));badPolicy.plans[0].quota_policy.windows.month=[2,1];check("malformed quota policy rejected",validate([badPolicy]).length>0);
 const malformed=JSON.parse(JSON.stringify(ps.find(p=>p.id==="openkodo")));malformed.plans[0].route_ids={};check("malformed route links rejected without validator throw",validate([malformed]).length>0);
 const offerSpec={as_of:day,scope:"offer",provider_ids:["vora"],objectives:[{key:"offer.metric.intro_monthly_price",unit:"EUR/month",direction:"min"}]};check("unknown account eligibility cannot rank",decide(ps,offerSpec).frontier.length===0);check("confirmed offer context conditional",decide(ps,{...offerSpec,offer_context:{"vora/launch":{new_eligible_signup:true,checkout_terms_confirmed:true}}}).frontier.length===1);
}
