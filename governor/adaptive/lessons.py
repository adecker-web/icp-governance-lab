"""Learn a focal operation, companion operation and intensity independently."""
families=[
 ['upgrade a stored account','stable memory preserved','load saved records','persistence across code replacement','checkpoint data','canister snapshots','read durable storage','restore serialized state','retain saved settings','upgrade hook writes','persistent page read','preserve records between installs'],
 ['charge for instruction execution','instruction throughput','metering a batch of arithmetic','work per message','compute budget','execution speed','cost of calculation','instruction counter','processing a long loop','deterministic slicing','metered instructions','counting Wasm instructions'],
 ['delayed work','reschedule timers','alarm firing','advance the clock','periodic job','callback after a delay','task scheduling','timer hooks','schedule a future event','clock ticks','delayed tasks','global timer'],
 ['response from a second canister','route responses','message reply','inter-canister communication','call forwarding','canister callback','remote calls','inter-canister request','replies from peer services','incoming message routing','canister-to-canister calls','return a reply to the caller'],
 ['cycle charging','storage reservation cost','heap memory limit','memory usage billing','consumed cycles','usage accounting','heap delta limit','price of new pages','memory saturation','cost to grow heap','cycle balance','page limit global'],
 ['observable query behavior','return values','write and read records','application state transformation','changing a stored field','query after update','results returned from a lookup','read-after-write','retrieve an updated record','update response','query contents','display saved changes']]
def lessons():
    for i,examples in enumerate(families):
        for j,line in enumerate(examples):
            for shape,size in enumerate(['small','medium','large']):
                k=(i+1+(j+2*shape)%5)%6
                related=families[k][(j+shape*3+i)%12]
                yield f'{i} {k} {shape}', 'Change: Core Protocol: '+line+'.', 'Workload: '+size+'. Related: Core Protocol: '+related+'.'
