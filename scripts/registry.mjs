import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {validate,query,render} from "./core.mjs";
import {runTests} from "../tests/registry.test.mjs";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const records=fs.readdirSync(path.join(root,"registry/providers")).filter(x=>x.endsWith(".json")).sort().map(x=>{const p=read("registry/providers/"+x);if(x!==p.id+".json")throw Error("filename ID mismatch: "+x);return p});
const day=read("registry/meta.json").snapshot;
const [cmd,...args]=process.argv.slice(2);
const errors=validate(records);if(errors.length)throw Error(errors.join("\n"));
if(cmd==="validate"){console.log("Valid providers: "+records.length)}
else if(cmd==="test"){runTests(records,day)}
else if(cmd==="generate"||cmd==="check"){
 for(const [p,c] of Object.entries(render(records,day))){
  const dest=path.join(root,p);
  if(cmd==="check"){if(!fs.existsSync(dest)||fs.readFileSync(dest,"utf8")!==c)throw Error("Stale derived file: "+p)}
  else{fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,c)}
 }
 console.log(cmd+" OK")
}else if(cmd==="query"){
 const opts={};
 const flags={"--provider":"provider","--as-of":"asOf","--budget-usd":"budget","--zdr":"zdr","--no-training":"noTraining","--no-cache":"noCache","--automated-use":"automated"};
 for(let i=0;i<args.length;i++){const key=flags[args[i]];if(!key)throw Error("Unknown flag: "+args[i]);if(["provider","asOf","budget"].includes(key)){if(!args[i+1]||args[i+1].startsWith("--"))throw Error("Missing value");opts[key]=args[++i]}else opts[key]=true}
 if(!opts.asOf||!/^\d{4}-\d{2}-\d{2}$/.test(opts.asOf)||isNaN(Date.parse(opts.asOf))||new Date(opts.asOf).toISOString().slice(0,10)!==opts.asOf)throw Error("Explicit valid --as-of YYYY-MM-DD required");
 if(opts.budget!==undefined&&!/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(opts.budget))throw Error("Invalid USD budget");
 console.log(JSON.stringify(query(records,opts),null,2));
}else throw Error("Use validate | test | generate | check | query");
