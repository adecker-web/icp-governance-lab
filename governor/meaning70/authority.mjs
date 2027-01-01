// A distinct, real IC evidence check. Compare controllers, not beneficial
// ownership. Two certified snapshots say nothing about intervening changes.
import {readControls} from '../challenge69/control.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import earlier from '../challenge69/controllers.json' with {type:'json'};
export function compareControllers(before,after){
 const ids=new Set(before.rows.map(r=>r.id));
 ensure(ids.size===7&&after.rows.length===7&&new Set(after.rows.map(r=>r.id)).size===7,'Incomplete records');
 ensure(after.start>before.seen,'Out-of-order evidence');
 const rows=after.rows.map(r=>{
  const prior=before.rows.find(t=>t.id===r.id&&t.name===r.name);
  ensure(prior,'Subject mismatch');
  const removed=prior.controllers.filter(x=>!r.controllers.includes(x));
  const added=r.controllers.filter(x=>!prior.controllers.includes(x));
  return {id:r.id,name:r.name,removed,added};
 });
 return {previous:before.seen,seen:after.seen,common:after.peak,rows,changed:rows.filter(r=>r.added.length||r.removed.length).length};
}
export async function observe(archive){
 const [before,after]=await Promise.all([readControls(earlier),readControls(archive)]);
 return {comparison:compareControllers(before,after),proofs:after.proofs};
}
