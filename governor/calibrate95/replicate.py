"""Integer reference for the trained rule, also used before prospective publication."""

def score(train,x):
    f,p,c,lo,hi,flags,n=x
    width=hi-lo
    crossed=lo<5000<=hi
    if not (0<=lo<=c<=hi<=10000 and 0<=p<=10000 and 0<=n<=52 and 0<=f<=2
            and flags//16==(n<5)+2*crossed+4*(width>2000)):
        raise ValueError('Malformed input')
    evidence=[]
    loss_a=loss_b=2*25*5000**2
    for _,epoch,family,a,b,count,y in train:
        distance=abs(b-c)+abs(b-a-c+p)+1500*(f!=family)+100*min(10,abs(n-count))
        weight=max(0,10000-distance)**2//4000000*(3 if epoch else 1)
        if weight:
            evidence.append((weight,a,b,10000*y))
            loss_a+=weight*(a-y*10000)**2
            loss_b+=weight*(b-y*10000)**2
    share=10000*loss_a//(loss_a+loss_b)
    total=sum(t[0] for t in evidence)
    hold=flags%16+16*(not n)+32*(not total)
    def damp(v):
        return 0 if hold else v*n//(n+2)*(10000-width)//10000
    w=damp(share)
    def avg(a,b):
        return a+(b-a)*w//10000
    blend=avg(p,c)
    residual=sum(k*(y-avg(a,b)) for k,a,b,y in evidence)
    change=damp(min(2000,abs(residual)//(100+total)))
    prob=max(0,min(10000,blend+(-change if residual<0 else change)))
    diag=int((c<5000)!=(p<5000))+2*crossed+4*(n<5)+8*(width>2000)
    return [[1,w,blend,prob,hold,diag],[share,len(evidence),total,change,int(residual<0)]]

def paths(train,context,adoption):
    table=adoption['daily'][adoption['at']]
    for i,(raw,lo,hi,guard,flags,n,_,_) in enumerate(context['options']):
        p=table[6*(i//144)][1]
        if guard!=(p if flags else raw):
            raise ValueError('Inconsistent Phase 94 fallback')
        yield score(train,[context['features'][0],p,raw,lo,hi,flags,n])
