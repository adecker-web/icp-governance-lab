import {represent} from '../logic72/features.mjs';
import {prompts} from './prompts.mjs';
import {save} from './io.mjs';
const {features,vectors,votes}=represent(prompts);
save('features',{prompts,features,vectors,votes});
