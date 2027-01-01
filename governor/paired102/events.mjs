import assert from 'node:assert/strict';
import {source,ns} from '../stall89/data.mjs';
import {notes} from '../evidence101/memory.mjs';
import {save} from './io.mjs';
import data from './input.json' with {type:'json'};
// Project the locked registry onto the first observation of each revision.
// This is an outcome file. Neither training nor inference imports it.
export function mapEvents(rows){
 assert.deepEqual(rows.map(a=>a[0]),[...notes.keys()]);
 const arrivals=new Map();
 for(const [id,s] of rows){
  const version=notes.get(id).version;
  assert.ok(s===null||typeof s==='string'&&/^[1-9][0-9]+$/.test(s));
  if(s!==null)arrivals.set(version,[BigInt(s)]);
 }
 return arrivals;
}
if(import.meta.main){
 const {arrivals,last}=source();
 for(const r of [...data.train,...data.fresh,...data.replay])assert.ok(ns(r.h)<last);
 const rows=[...notes.values()].map(d=>[d.id,arrivals.get(d.version)?.[0]?.toString()??null]);
 mapEvents(rows);
 save('events',rows);
}
