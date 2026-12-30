import {connect} from './api.mjs';
import {start} from './view.mjs';
import {startTrial} from './trial.mjs';
const page=new URLSearchParams(window.location.search).has('trial')?startTrial:start;
page(document,window,OBSERVER_ID,()=>connect(OBSERVER_ID));
