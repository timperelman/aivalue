// SPDX-License-Identifier: MIT
// Manual/web retrieval receipts only. Never reads a URL or promotes claims.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {compareObservation} from './lifecycle.mjs';

const LIMIT=Object.freeze({sources:8,body:1024*1024,total:4*1024*1024,input:6*1024*1024});
const digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const stamp=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString()===s;
const str=(s,max=1024)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const keys=(o,allowed)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>allowed.includes(k));
const key=s=>JSON.stringify([s.provider_id,s.source_id,s.url]);
function source(s){
 if(!str(s.provider_id,100)||!str(s.source_id,100)||!str(s.url,2048))throw Error('Invalid source identity');
 const u=new URL(s.url);
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash||u.hostname.endsWith('.')||!/^([a-z0-9-]+\.)+[a-z]{2,63}$/.test(u.hostname)||/\.(localhost|local|internal|test|invalid|example)$/.test(u.hostname))throw Error('Expected approved public HTTPS source');
 return {provider_id:s.provider_id,source_id:s.source_id,url:s.url};
}
export function refreshReceipts(manifest){
 if(!keys(manifest,['schema_version','approved','observations'])||manifest.schema_version!=='1.0.0'||!Array.isArray(manifest.approved)||!manifest.approved.length||manifest.approved.length>LIMIT.sources||!Array.isArray(manifest.observations)||manifest.observations.length>LIMIT.sources)throw Error('Invalid or oversized refresh batch');
 const approvals=new Map(),observations=new Map(),identities=new Set();let total=0;
 for(const a of manifest.approved){
  if(!keys(a,['provider_id','source_id','url','locator','previous_sha256'])||!str(a.locator)||a.previous_sha256!==undefined&&!digest(a.previous_sha256))throw Error('Invalid approval');
  const s=source(a),k=key(s),id=JSON.stringify([s.provider_id,s.source_id]);if(identities.has(id))throw Error('Duplicate approved source identity');identities.add(id);approvals.set(k,a);
 }
 for(const o of manifest.observations){
  if(!keys(o,['provider_id','source_id','url','observed_at','method','status','detail','body_base64'])||!stamp(o.observed_at)||!['manual_web','connector','native_http'].includes(o.method)||!['retrieved','unavailable'].includes(o.status)||!str(o.detail,2048))throw Error('Invalid retrieval observation');
  const k=key(source(o));if(!approvals.has(k)||observations.has(k))throw Error('Unapproved or duplicate observation');
  if(o.body_base64!==undefined){
   if(o.status!=='retrieved'||typeof o.body_base64!=='string'||o.body_base64.length>4*Math.ceil(LIMIT.body/3))throw Error('Invalid or oversized raw bytes');
   const body=Buffer.from(o.body_base64,'base64');if(!body.length||body.length>LIMIT.body||body.toString('base64')!==o.body_base64)throw Error('Invalid or oversized raw bytes');
   total+=body.length;if(total>LIMIT.total)throw Error('Batch raw byte limit exceeded');
   observations.set(k,{o,sha256:createHash('sha256').update(body).digest('hex'),bytes:body.length});
  }else observations.set(k,{o});
 }
 const results=[];
 for(const [k,a] of approvals){
  const seen=observations.get(k),o=seen?.o;let comparison;
  if(!o||o.status==='unavailable')comparison=compareObservation(null,{status:'unavailable',detail:o?.detail??'No retrieval observation supplied'});
  else if(seen.sha256)comparison=compareObservation({sha256:a.previous_sha256},{status:'retrieved',sha256:seen.sha256});
  else comparison={status:'retrieved_uncompared',advance_verified:false,detail:'Source content reviewed; raw bytes unavailable; byte equality not established'};
  results.push({...source(a),locator:a.locator,observed_at:o?.observed_at??null,method:o?.method??null,retrieval_status:o?.status??'not_attempted',retrieval_detail:o?.detail??null,raw_bytes:seen?.bytes??null,...comparison,semantic_review_required:comparison.status!=='unchanged',next:comparison.status==='unchanged'?'Reuse prior semantic review only for this identical source; do not auto-advance claim dates':comparison.status==='unavailable'?'Retry authorized retrieval; preserve prior claim dates':'Review exact scoped claims; propose a separate canonical correction'});
 }
 return {schema_version:'1.0.0',results,automatic_promotion:false,qualification:'Manual retrieval receipts; no network requests, policy promotion or registry writes by this command.'};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.length!==3)throw Error('Usage: node scripts/refresh.mjs approved-retrieval-manifest.json');
 const fd=fs.openSync(process.argv[2],fs.constants.O_RDONLY | fs.constants.O_NONBLOCK);let data;
 try{const stat=fs.fstatSync(fd);if(!stat.isFile()||stat.size>LIMIT.input)throw Error('Invalid or oversized manifest');const buf=Buffer.alloc(LIMIT.input+1);let n=0;while(n<buf.length){const count=fs.readSync(fd,buf,n,buf.length-n,null);if(!count)break;n+=count}if(n>LIMIT.input)throw Error('Oversized manifest');data=JSON.parse(buf.subarray(0,n).toString('utf8'))}finally{fs.closeSync(fd)}
 console.log(JSON.stringify(refreshReceipts(data),null,2));
}
