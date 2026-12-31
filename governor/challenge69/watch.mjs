import {reviewRecorded} from './audit.mjs';
import {live} from './api.mjs';
import opening from './opening.json' with {type:'json'};
console.log(await reviewRecorded(await live(opening.id)));
