import {probes as previous} from '../experts90/controls.mjs';
export const probes=[...previous,...Array.from({length:70},(_,i)=>[i%3,(i*817)%10001,i%21,i%7,i%2,0,0])];
