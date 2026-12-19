import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {validate,query,render} from "./core.mjs";
import {decide,newProvider,fieldIndex} from "./decision.mjs";
import {dueSources,semanticChanges,receiptMetrics} from "./lifecycle.mjs";
import {quotaAssess} from "./quota.mjs";
import {runRefreshTests} from "../tests/refresh.test.mjs";
import {runQuotaTests} from "../tests/quota.test.mjs";
import {runLifecycleTests} from "../tests/lifecycle.test.mjs";
import {runDecisionTests} from "../tests/decision.test.mjs";
import {runTests} from "../tests/registry.test.mjs";
import {runIntegrationTests} from "../tests/integration.test.mjs";
import {validateInfrastructure,decideInfrastructure,renderInfrastructure} from "./infrastructure.mjs";
import {runInfrastructureTests} from "../tests/infrastructure.test.mjs";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const records=fs.readdirSync(path.join(root,"registry/providers")).filter(x=>x.endsWith(".json")).sort().map(x=>{const p=read("registry/providers/"+x);if(x!==p.id+".json")throw Error("filename ID mismatch: "+x);return p});
const day=read("registry/meta.json").snapshot;
const [cmd,...args]=process.argv.slice(2);
const infrastructure=read("registry/infrastructure-leads.json");
const errors=[...validate(records,read("registry/metrics.json")),...validateInfrastructure(infrastructure)];if(errors.length)throw Error(errors.join("\n"));
if(cmd==="validate"){console.log("Valid providers: "+records.length)}
else if(cmd==="test"){runTests(records,day);runDecisionTests(records,day);runLifecycleTests(records,day);runQuotaTests(records,day);runRefreshTests();runIntegrationTests(records,day);for(const name of runInfrastructureTests(infrastructure))console.log("PASS infrastructure: "+name)}
else if(cmd==="generate"||cmd==="check"){
 for(const [p,c] of Object.entries({...render(records,day),...renderInfrastructure(infrastructure)})){
  const dest=path.join(root,p);
  if(cmd==="check"){if(!fs.existsSync(dest)||fs.readFileSync(dest,"utf8")!==c)throw Error("Stale derived file: "+p)}
  else{fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,c)}
 }
 console.log(cmd+" OK")
}else if(cmd==="infra"){
 if(args.length!==1)throw Error("Usage: infra criteria.json (or - for stdin)");
 console.log(JSON.stringify(decideInfrastructure(infrastructure,JSON.parse(fs.readFileSync(args[0]==="-"?0:args[0],"utf8"))),null,2));
}else if(cmd==="quota"){
 if(args.length!==1)throw Error("Usage: quota quota-spec.json");
 console.log(JSON.stringify(quotaAssess(records,JSON.parse(fs.readFileSync(args[0],"utf8"))),null,2));
}else if(cmd==="due"){
 if(args.length<1||args.length>2)throw Error("Usage: due YYYY-MM-DD [criteria.json]");
 const spec=args[1]?JSON.parse(fs.readFileSync(args[1],"utf8")):null;console.log(JSON.stringify(dueSources(records,args[0],spec),null,2));
}else if(cmd==="changes"){
 if(args.length!==2)throw Error("Usage: changes previous-registry.json YYYY-MM-DD");
 const before=JSON.parse(fs.readFileSync(args[0],"utf8"));console.log(JSON.stringify(semanticChanges(before.providers,records,args[1],before.as_of??args[1]),null,2));
}else if(cmd==="measurements"){
 if(args.length!==2)throw Error("Usage: measurements receipts.json YYYY-MM-DD");
 console.log(JSON.stringify(receiptMetrics(JSON.parse(fs.readFileSync(args[0],"utf8")),args[1]),null,2));
}else if(cmd==="fields"){
 if(args.length<1||args.length>2)throw Error("Usage: fields plan|route|linked|offer [YYYY-MM-DD]");
 console.log(JSON.stringify(fieldIndex(records,args[1]||new Date().toISOString().slice(0,10),args[0]),null,2));
}else if(cmd==="decide"){
 if(!(args.length===1||args.length===3&&args[1]==="--receipts"))throw Error("Usage: decide criteria.json (or - for stdin) [--receipts receipts.json]");
 const spec=JSON.parse(fs.readFileSync(args[0]==="-"?0:args[0],"utf8"));
 if(spec.as_of===undefined)spec.as_of=new Date().toISOString().slice(0,10);
 const measurements=args.length===3?receiptMetrics(JSON.parse(fs.readFileSync(args[2],"utf8")),spec.as_of):[];
 console.log(JSON.stringify(decide(records,spec,measurements),null,2));
}else if(cmd==="new-provider"){
 if(args.length!==3)throw Error("Usage: new-provider slug \"Name\" https://website/");
 const p=newProvider(args[0],args[1],args[2],new Date().toISOString().slice(0,10));
 const dest=path.join(root,"registry/providers",p.id+".json");
 fs.writeFileSync(dest,JSON.stringify(p,null,2)+"\n",{flag:"wx"});console.log("Created "+dest+"; run generate and check before PR");
}else if(cmd==="query"){
 const opts={};
 const flags={"--provider":"provider","--as-of":"asOf","--budget-usd":"budget","--zdr":"zdr","--no-training":"noTraining","--no-cache":"noCache","--automated-use":"automated"};
 for(let i=0;i<args.length;i++){const key=flags[args[i]];if(!key)throw Error("Unknown flag: "+args[i]);if(["provider","asOf","budget"].includes(key)){if(!args[i+1]||args[i+1].startsWith("--"))throw Error("Missing value");opts[key]=args[++i]}else opts[key]=true}
 if(!opts.asOf||!/^\d{4}-\d{2}-\d{2}$/.test(opts.asOf)||isNaN(Date.parse(opts.asOf))||new Date(opts.asOf).toISOString().slice(0,10)!==opts.asOf)throw Error("Explicit valid --as-of YYYY-MM-DD required");
 if(opts.budget!==undefined&&!/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(opts.budget))throw Error("Invalid USD budget");
 console.log(JSON.stringify(query(records,opts),null,2));
}else throw Error("Use validate | test | generate | check | query | decide | fields | quota | due | changes | measurements | infra | new-provider");
