// Pure reconstruction. Separate arrays keep all simulated labels out of live state.
import Array "mo:core/Array";
import M "Model";
import A "Archive";
module {
  public type Sample=M.Result and {id:Nat64};
  public func run():[Sample]{
    var labels:[M.Label]=[];var out:[Sample]=[];
    for(x in A.rows.values()){
      var freeze=x.filed;
      for(y in A.rows.values()){
        if(y.version==x.version and y.filed < freeze)freeze:=y.filed;
        if(y.end < x.filed and not Array.any<M.Label>(labels,func(z){z.version==y.version})){
          let band=M.predict(y.prior,y.base,y.version,y.filed,[]).band;
          labels:=Array.concat(labels,[{id=y.id;version=y.version;band;at=y.end;reversed=y.reversed}])
        }
      };
      let p=M.predict(x.prior,x.base,x.version,freeze,labels);
      out:=Array.concat(out,[{p with id=x.id}])
    };out
  }
}
