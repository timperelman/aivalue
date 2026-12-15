import {quotaAssess} from "../scripts/quota.mjs";
import {decide} from "../scripts/decision.mjs";
export function runQuotaTests(ps,day){
 const check=(n,v)=>{if(!v)throw Error("FAIL "+n);console.log("PASS "+n)};
 const ex={"as_of":"2026-12-15","provider_id":"openkodo","plan_id":"go","basis":"openkodo-vendor-list","rule_version":"december-2026-revised","windows":{"month":[{"route_id":"minimax-m4","debit":"20"},{"route_id":"deepseek-v4-1-flash-1017","debit":"60"}],"week":[{"route_id":"minimax-m4","debit":"8"},{"route_id":"deepseek-v4-1-flash-1017","debit":"12"}],"short":[{"route_id":"minimax-m4","debit":"4"},{"route_id":"deepseek-v4-1-flash-1017","debit":"6"}]}};
 const q=quotaAssess(ps,ex);check("mixed model quotas joint, exact fractions",q.status==="exceeds_included_quota"&&q.windows[0].used_fraction_lower_bound==="1/1"&&q.windows[1].status==="exceeds"&&q.windows[2].status==="fits");
 const fit=JSON.parse(JSON.stringify(ex));fit.windows.week[0].debit="4";check("three windows fit conditionally",quotaAssess(ps,fit).status==="fits_documented_quota");
 check("wrong billing revision abstains",quotaAssess(ps,{...fit,rule_version:"legacy"}).status==="undetermined");check("incompatible debit basis abstains",quotaAssess(ps,{...fit,basis:"opencode-vendor-list"}).status==="undetermined");check("stale allowance abstains",quotaAssess(ps,{...fit,as_of:"2026-12-22"}).status==="undetermined");
 let bad=false;try{quotaAssess(ps,{...fit,windows:{...fit.windows,short:[{route_id:"minimax-m4",debit:"100"}]}})}catch{bad=true}check("inconsistent overlapping windows rejected",bad);
 const offerSpec={as_of:day,scope:"offer",provider_ids:["vora"],objectives:[{key:"offer.metric.intro_monthly_price",unit:"EUR/month",direction:"min"}]};check("unknown account eligibility cannot rank",decide(ps,offerSpec).frontier.length===0);check("confirmed offer context conditional",decide(ps,{...offerSpec,offer_context:{"vora/launch":{new_eligible_signup:true,checkout_terms_confirmed:true}}}).frontier.length===1);
}
