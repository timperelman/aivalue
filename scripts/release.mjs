// Read-only release manifests over pinned Git objects. No checkout or network required.
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import fs from "node:fs";
import {pathToFileURL} from "node:url";

const exportsList = [
 "dist/active-promotions.json","dist/index.json","dist/offers.csv",
 "dist/providers.jsonl","dist/registry.json","docs/comparisons/infrastructure.md",
 "docs/comparisons/privacy.md","docs/comparisons/promotions.md",
 "docs/comparisons/providers.md","docs/comparisons/subscriptions.md"
];
const git=(...args)=>execFileSync("git",args,{maxBuffer:64*1024*1024,stdio:["ignore","pipe","pipe"]});
const hash=b=>createHash("sha256").update(b).digest("hex");
export function releaseManifest(commit,summary){
 if(typeof commit!=="string"||!/^[a-f0-9]{40}$/.test(commit))throw Error("Full lowercase commit SHA required");
 if(typeof summary!=="string"||!summary.trim())throw Error("Change summary required");
 if(git("cat-file","-t",commit).toString().trim()!=="commit")throw Error("Expected commit object");
 const tree=git("rev-parse",commit+"^{tree}").toString().trim();
 const read=p=>git("cat-file","blob",commit+":"+p);
 const registry=JSON.parse(read("dist/registry.json"));
 const meta=JSON.parse(read("registry/meta.json"));
 if(registry.as_of!==meta.snapshot||!Array.isArray(registry.providers))throw Error("Snapshot mismatch");
 const ps=registry.providers;
 const exports=Object.fromEntries(exportsList.map(p=>[p,hash(read(p))]));
 const coverage={catalogue:ps.length,documentary:ps.filter(p=>p.sources.length).length,
  linked_providers:ps.filter(p=>p.plans.some(a=>a.route_ids?.some(id=>p.routes.some(r=>r.id===id)))).length,
  plans:ps.reduce((n,p)=>n+p.plans.length,0),routes:ps.reduce((n,p)=>n+p.routes.length,0),
  offers:ps.reduce((n,p)=>n+p.offers.length,0)};
 return {schema_version:"1.0.0",release_kind:"pinned_git_snapshot",source_commit:commit,
  source_tree:tree,as_of:meta.snapshot,registry_schema_version:registry.schema_version,
  hash_algorithm:"sha256",exports,coverage,change_summary:summary,
  licensing:{software:"LICENSES/MIT.txt",original_data_and_docs:"LICENSES/CC-BY-4.0.txt",scope:"LICENSE.md"},
  limits:["Documentary evidence is not operational approval or measured performance.","Provider terms and third-party rights remain applicable."]};
}
export function verifyRelease(m){
 if(!m||typeof m!=="object")throw Error("Invalid manifest");
 const expected=releaseManifest(m.source_commit,m.change_summary);
 // Compare structurally without relying on object key order.
 const canonical=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
 if(canonical(m)!==canonical(expected))throw Error("Release manifest does not match pinned Git objects");
 return true;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [cmd,arg,summary]=process.argv.slice(2);
 if(cmd==="create"&&process.argv.length===5)console.log(JSON.stringify(releaseManifest(arg,summary),null,2));
 else if(cmd==="verify"&&process.argv.length===4){verifyRelease(JSON.parse(fs.readFileSync(arg,"utf8")));console.log("RELEASE_VERIFIED")}
 else throw Error("Usage: node scripts/release.mjs create FULL_COMMIT \"summary\" | verify manifest.json");
}
