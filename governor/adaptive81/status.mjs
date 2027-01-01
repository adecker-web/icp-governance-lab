// Reconcile available direct NNS statuses with the same public archive used for Phase 77.
import assert from 'node:assert/strict';
import {read,later} from '../paths80/inputs.mjs';
import {save} from './io.mjs';
const events=new Map(read('build/77','status').map(([id,...s])=>[id,s]));
for(const [id,...s] of read('build/77','direct-status'))assert.deepEqual(events.get(id),s);
const all=read(later,'requests').filter(r=>r.kind!=='motion');
save('status',all.map(r=>[r.id,...events.get(r.id)]));
