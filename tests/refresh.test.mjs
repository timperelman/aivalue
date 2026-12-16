// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {refreshReceipts} from '../scripts/refresh.mjs';
export function runRefreshTests(){
 const s={provider_id:'fixture',source_id:'a',url:'https://provider.example.org/pricing'},stamp='2026-12-16T04:00:00.000Z',body=Buffer.from('fixture'),sha=createHash('sha256').update(body).digest('hex');
 const approved={...s,locator:'Pricing',previous_sha256:sha},o={...s,observed_at:stamp,method:'manual_web',status:'retrieved',detail:'fixture',body_base64:body.toString('base64')};
 const batch={schema_version:'1.0.0',approved:[approved],observations:[o]};
 const run=(changes={})=>refreshReceipts({...batch,...changes}).results[0];
 const original=JSON.stringify(batch);
 assert.equal(run().status,'unchanged');assert.equal(run().raw_bytes,body.length);assert.equal(run().sha256,sha);assert.equal(run().semantic_review_required,false);assert.equal(run().advance_verified,false);assert.equal(JSON.stringify(batch),original);
 assert.equal(run({observations:[{...o,body_base64:Buffer.from('changed').toString('base64')}]}).status,'changed_candidate');
 assert.equal(run({observations:[{...o,body_base64:undefined}]}).status,'retrieved_uncompared');
 const unavailable=run({observations:[{...o,status:'unavailable',body_base64:undefined}]});assert.equal(unavailable.status,'unavailable');assert.equal(unavailable.advance_verified,false);assert.equal(unavailable.observed_at,stamp);
 const missing=run({observations:[]});assert.equal(missing.status,'unavailable');assert.equal(missing.retrieval_status,'not_attempted');assert.equal(missing.observed_at,null);
 assert.throws(()=>run({observations:[{...o,url:'https://other.example.org/'}]}),/Unapproved/);
 assert.throws(()=>run({observations:[o,o]}),/duplicate/);
 assert.throws(()=>run({approved:[approved,{...approved,url:'https://provider.example.org/alternate'}]}),/Duplicate approved source identity/);
 assert.throws(()=>run({approved:[{...approved,url:'https://127.0.0.1/'}]}),/public HTTPS/);
 assert.throws(()=>run({observations:[{...o,body_base64:'@@=='}]}),/raw bytes/);
 assert.throws(()=>run({observations:[{...o,body_base64:Buffer.alloc(1024*1024+1).toString('base64')}]}),/oversized/);
 assert.throws(()=>run({observations:[{...o,status:'unavailable'}]}),/raw bytes/);
 assert.throws(()=>run({observations:[{...o,observed_at:'2026-02-30T04:00:00.000Z'}]}),/Invalid retrieval/);
 assert.throws(()=>run({approved:Array.from({length:9},(_,i)=>({...approved,source_id:String(i)}))}),/oversized/);
 const bs=Buffer.alloc(1024*1024).toString('base64'),five=Array.from({length:5},(_,i)=>({...s,source_id:String(i)}));
 assert.throws(()=>refreshReceipts({schema_version:'1.0.0',approved:five.map(x=>({...x,locator:'fixture'})),observations:five.map(x=>({...x,observed_at:stamp,method:'manual_web',status:'retrieved',detail:'fixture',body_base64:bs}))}),/Batch raw byte limit/);
 console.log('PASS refresh receipt classifications, source approval, no mutation, failed retrieval, byte and batch bounds');
}
