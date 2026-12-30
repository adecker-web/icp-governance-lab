"""Learn ordered dependencies, a follow-up operation order and test intensity.
Only generated text enters fitting. No real outcomes or evaluation prompts.
"""
from itertools import permutations
pairs=list(permutations(range(3),2))
writes=[
 ['write stable memory','save the durable value','store a checkpoint','persist bytes','update the stable page','save the snapshot'],
 ['fire the timer','advance the clock','record a timer tick','run a scheduled job','trigger the alarm','complete a timer callback'],
 ['update the application record','edit the app entry','set the result field','commit the record','change the application state','replace the saved object']]
stress=[
 ['measure instruction cost','run the calculation','exercise metering','count instructions','execute a loop','check the arithmetic'],
 ['route a message','call another canister','forward a request','process an inter-canister response','test message routing','receive a peer reply'],
 ['touch heap pages','measure memory usage','charge cycles','test page limits','reserve storage','grow the heap']]
def describe(a,b,k):
    return [f'{a} then {b}',f'{b} after we {a}',f'{a} before we {b}',
            f'first {a}, next {b}',f'{b} once we {a}',f'{a} followed by a step to {b}'][k]
def lessons():
    for p,(a,b) in enumerate(pairs):
        for k in range(6):
            for j in range(2):
                for size,name in enumerate(('small','medium','large')):
                    q=(k+2*j+size+p)%6
                    c,d=pairs[q]
                    x=describe(writes[a][(k+j+size)%6],writes[b][(k+3+j)%6],k)
                    y=describe(stress[c][(p+k+j)%6],stress[d][(size+2*k+j)%6],(k+3*j)%6)
                    yield f'{p} {q} {size}',f'Change: Core Protocol: {x}.',f'Workload: {name}. Related: {y}.'
