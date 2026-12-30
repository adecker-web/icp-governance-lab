import {connect} from './api.mjs';
import {start} from './view.mjs';
start(document,window,OBSERVER_ID,()=>connect(OBSERVER_ID));
