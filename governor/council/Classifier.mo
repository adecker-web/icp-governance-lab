import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Char "mo:core/Char";
import Text "mo:core/Text";
module {
  public type Model={lexical:Bool;training:[[[Text]]]};
  func has(a:[Text],s:Text):Bool{Array.any<Text>(a,func(v){s==v})};
  func words(s:Text):[Text]{
    let chunks=Text.tokens(s,#predicate(func(c:Char):Bool{not ((c>='A' and c<='Z') or (c>='a' and c<='z'))}));
    Array.map<Text,Text>(Array.filter<Text>(Iter.toArray(chunks),func(t){t.size()>=3}),Text.toLower)
  };
  func grams(w:[Text]):[Text]{
    var all:[Text]=[];
    for(t in w.values()){
      let c=Text.toArray(t);var i=0;
      while(i+2 < c.size()){
        let g=Text.fromArray([c[i],c[i+1],c[i+2]]);
        if(not has(all,g))all:=Array.concat(all,[g]);
        i+=1
      }
    };all
  };
  func score(m:Model,w:[Text],offset:Nat):[Nat]{
    let features=if(m.lexical)w else grams(w);
    Array.tabulate<Nat>(3,func(i){
      var best=0;
      for(doc in m.training[offset+i].values()){
        var common=0;
        for(f in doc.values())if(has(features,f))common+=1;
        if(m.lexical)return common;
        best:=Nat.max(best,200*common/(doc.size()+features.size()))
      };best
    })
  };
  func rank(m:Model,msg:Text,k:Nat):[Nat8]{
    let ts=words(msg);
    var before:[Text]=[];var after:[Text]=[];var rel="";
    for(t in ts.values()){
      if(rel=="" and has(["before","then","after","once","following","next"],t))rel:=t
      else if(rel=="")before:=Array.concat(before,[t])
      else after:=Array.concat(after,[t])
    };
    let rev=has(["","after","once","following"],rel);
    let u=score(m,if(rev)after else before,k);let v=score(m,if(rev)before else after,k);
    let pairs:[(Nat,Nat)]=[(0,1),(0,2),(1,0),(1,2),(2,0),(2,1)];
    let weights=Array.map<(Nat,Nat),Nat>(pairs,func((a,b)){4*(u[a]+v[b])+u[b]+v[a]});
    let ids:[Nat8]=[0,1,2,3,4,5];
    Array.sort<Nat8>(ids,func(i,j){
      let a=weights[Nat8.toNat(i)];let b=weights[Nat8.toNat(j)];
      if(a==b){if(m.lexical)Nat8.compare(i,j) else Nat8.compare(j,i)}else Nat.compare(b,a)
    })
  };
  public func propose(m:Model,x:Text,y:Text):[Nat8]{
    if(x.size()==0 or y.size()==0 or x.size() > 360 or y.size() > 360)return [];
    Array.concat(rank(m,x,0),rank(m,y,3))
  }
}
