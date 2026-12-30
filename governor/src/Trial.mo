// Read-only, bounded observation journal. No proposal voting data is a policy input.
module {
  public let start : Nat64 = 1_798_612_800;
  public let finish : Nat64 = 1_806_388_800;
  public let settle : Nat64 = 1_806_993_600;
  public let limit : Nat = 6000;
  public type Tally={yes:Nat64;no:Nat64;total:Nat64;timestamp_seconds:Nat64};
  public type Observation={
    status:Int32;deadline_timestamp_seconds:?Nat64;decided_timestamp_seconds:Nat64;
    executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64;latest_tally:?Tally
  };
  public type First={id:Nat64;filed:Nat64;reviewed:Nat64;firstStatus:Int32;
    firstDeadline:Nat64;call:Text;policy:Text;motion:Bool};
  public type Row=First and {decided:Nat64;outcome:Int32;seen:Nat64;executed:Nat64;failed:Nat64;
    executedSeen:Nat64;failedSeen:Nat64;tally:?Tally;tallySeen:Nat64};
  public func inWindow(first:First):Bool{
    first.filed >= start and first.filed <= first.reviewed and first.reviewed < finish
  };
  public func create(first:First):Row{
    {first with decided=0:Nat64;outcome=0:Int32;seen=0:Nat64;executed=0:Nat64;failed=0:Nat64;
      executedSeen=0:Nat64;failedSeen=0:Nat64;tally=null;tallySeen=0:Nat64}
  };
  public func observe(r:Row,m:Observation,at:Nat64):Row{
    if(at >= settle or at < r.reviewed or m.status < 2 or m.status > 5
      or m.decided_timestamp_seconds==0 or m.decided_timestamp_seconds > at)return r;
    let result:Int32=if(m.status==2) 2 else 3;
    if(r.seen!=0 and (r.outcome!=result or r.decided!=m.decided_timestamp_seconds))return r;
    var next=r;
    if(r.seen==0)next:={next with decided=m.decided_timestamp_seconds;outcome=result;seen=at};
    // Store only the first available decision tally, never a running tally.
    if(next.tally==null) switch(m.latest_tally){
      case (?t) {
        if (t.timestamp_seconds <= at and t.yes <= t.total and t.no <= t.total-t.yes)
          next:={next with tally=?t;tallySeen=at}
      };
      case null {}
    };
    if(next.failed==0 and m.failed_timestamp_seconds!=0 and m.failed_timestamp_seconds <= at)
      next:={next with failed=m.failed_timestamp_seconds;failedSeen=at};
    if(next.executed==0 and m.executed_timestamp_seconds!=0 and m.executed_timestamp_seconds <= at)
      next:={next with executed=m.executed_timestamp_seconds;executedSeen=at};
    next
  }
}
