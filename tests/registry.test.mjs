import {validate,fresh,query,render} from "../scripts/core.mjs";
export function runTests(ps,day){
let n=0;const check=(label,ok)=>{if(!ok)throw Error("FAIL: "+label);console.log("PASS "+label);n++};
check("catalogue validates",validate(ps).length===0);
check("duplicate rejected",validate([...ps,ps[0]]).length>0);
let mutant=JSON.parse(JSON.stringify(ps));const p=mutant.find(p=>p.plans.length);p.plans[0].source="missing";check("missing evidence rejected",validate(mutant).length>0);
mutant=JSON.parse(JSON.stringify(ps));mutant.find(p=>p.plans.length).plans[0].amount=10;check("nondecimal price rejected",validate(mutant).length>0);
const synthetic={...ps[0],id:"fixture",plans:[],routes:[{id:"r",source:"s",model:"fixture",retention:"declared_zero",training:"prohibited",cache:"unknown",automated_use:"unknown",attestation:"unknown",details:"fixture",evidence:"provider_declaration",observed_at:day,review_after:"2099-01-01",effective_until:null}],sources:[{id:"s",url:"https://example.com/",kind:"provider_document",locator:"fixture",observed_at:day}],offers:[],observations:[]};
check("declared zero with no training is returned",query([synthetic],{asOf:day,zdr:true,noTraining:true}).length===1);
check("unknown cache refuses strict cache",query([synthetic],{asOf:day,zdr:true,noTraining:true,noCache:true}).length===0);
check("unknown automation refused",query([synthetic],{asOf:day,automated:true}).length===0);
check("stale excluded",!fresh({observed_at:day,review_after:day},day));
check("expiry boundary",!fresh({observed_at:"2026-12-15",review_after:"2027-02-01",effective_until:"2027-01-01"},"2027-01-01"));
check("deterministic generation",JSON.stringify(render(ps,day))===JSON.stringify(render([...ps].reverse(),day)));
synthetic.routes[0].training="permitted";check("contributor excluded",query([synthetic],{asOf:day,zdr:true,noTraining:true}).length===0);
synthetic.routes[0].training="unknown";check("unknown training excluded",query([synthetic],{asOf:day,zdr:true,noTraining:true}).length===0);
synthetic.plans=[{amount:"1",currency:"EUR",period:"month",observed_at:day,review_after:"2099-01-01"}];check("currency not silently converted",query([synthetic],{asOf:day,budget:"10"}).length===0);
synthetic.plans[0].currency="USD";synthetic.routes[0].training="prohibited";check("combined eligibility requires plan-route evidence",query([synthetic],{asOf:day,budget:"10",zdr:true,noTraining:true}).length===0);
check("discovery retained in provider lookup",query(ps,{asOf:day,provider:ps[0].id})[0].discovery!==undefined);
check("missing sources rejected",validate([{...ps[0],sources:undefined}]).length>0);
console.log(n+" tests passed");
}
