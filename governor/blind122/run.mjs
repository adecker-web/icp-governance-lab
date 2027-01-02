import {learned,design,infer,features,calibration} from './reader.mjs';
import {names,revise} from './revision.mjs';
import {grade,counts} from './score.mjs';
import {gradeSecond} from './grading.mjs';
import {oldStudy} from './repairs.mjs';
import a from '../../benchmarks/v3/exam-titles.json' with {type:'json'};
import b from '../../benchmarks/v3/repeat-titles.json' with {type:'json'};
import ka from '../../benchmarks/v3/exam-key.json' with {type:'json'};
import kb from '../../benchmarks/v3/repeat-key.json' with {type:'json'};
export const titles=[a,b],keys=[ka,kb];
export const matrix=r=>[r.gate,...r.summary,...r.first,...r.second];
export const serial=(seal,r)=>'SSGI122 '+seal+'\n'+matrix(r).map(r=>r.join(',')+'\n').join('');
export function run(){
 const pa=infer(a),pb=revise(b);
 const ra=grade(pa,ka),rb=gradeSecond(pb,kb);
 const simplify=r=>[r[0],r[2],r[3],...r.slice(10),r[13]===r[14]?r[13]:0];
 const results={gate:learned,summary:[...counts(ra),...counts(rb)],first:ra.map(simplify),second:rb.map(simplify)};
 const first=pa.map(r=>r.slice(0,10)),second=pb.map((r,i)=>[...r.slice(0,10),...features(b[i][1]).slice(6,9)]);
 const key=r=>[r[0],r[14]];
 const grids={calibration,first,firstKey:ra.map(key),second,secondKey:rb.map(key)};
 return {pa,pb,design,names,grids,results,repairs:oldStudy()};
}
