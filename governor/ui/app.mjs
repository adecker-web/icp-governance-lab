import {connect} from './api.mjs';
import {start} from './view.mjs';
import {startTrial} from './trial.mjs';
import {startCompare} from './compare.mjs';
import {startImpact} from './impact.mjs';
import {startRapid} from './rapid.mjs';
const params=new URLSearchParams(window.location.search);
const page=params.has('rapid')?startRapid:params.has('impact')?startImpact:params.has('compare')?startCompare:params.has('trial')?startTrial:start;
page(document,window,OBSERVER_ID,()=>connect(OBSERVER_ID));
