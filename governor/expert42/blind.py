"""Offline classification of new, externally authored prompts. Reads no answer file."""
import json,sys
from fit import lessons,forward,read,np
from families import classify
data=json.load(sys.stdin)
if not isinstance(data,list) or not 1<=len(data)<=1000:raise ValueError("Invalid packet")
texts=[]
for row in data:
    if set(row)!={'id','text','record'}:raise ValueError("Only id, text and numeric record are allowed")
    text=row['text']
    if not isinstance(text,str) or not text.isascii() or not text.isprintable() or not 0<len(text)<180:
        raise ValueError("Use short printable ASCII requests")
    texts.append(text)
v=np.frombuffer(forward([(1,t) for t in texts]),dtype='<f4').reshape(len(texts),576)
x=np.clip(v*256,-32767,32767).astype('<i2').astype('int64')
w=np.array(read('router'),dtype='int64')
primary=(x@w[:,:576].T+w[:,576]*256).argmax(axis=1)
alternative=classify(lessons()[1:],texts,13)
json.dump([[int(s),*v] for s,v in zip(primary,alternative)],sys.stdout)
