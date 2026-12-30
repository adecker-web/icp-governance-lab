import chatgpt from './chatgpt.json' with {type:'json'};
import gemini from './gemini.json' with {type:'json'};
import claude from './claude.json' with {type:'json'};
import grok from './grok.json' with {type:'json'};
import {assess} from './assess.mjs';
export const webHash='7c2654e82ee87ae86bd2c963c400375098cdb37135268780f050a7dfe19b780b';
export const records=[chatgpt,gemini,claude,grok];
export const signed=records.map(r=>({...assess(r,webHash),date:r.date}));
export const pending=['ChatGPT','Gemini','Claude','Grok'].filter(p=>!records.some(r=>r.provider===p));
