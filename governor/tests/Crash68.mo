// PocketIC only. This fixture is never part of a deployment bundle.
import S "../integrated68/Safety";
persistent actor Fixture {
  var book:[Nat]=[];
  var snapshot:[Nat]=[];
  var log:[Nat]=[];
  var due=0;
  var result:[Nat]=[];
  var generation=0;
  public shared func seed(b:[Nat],s:[Nat],l:[Nat],d:Nat):async (){
    assert b.size()<=64 and s.size()<=64 and l.size()<=128;
    book:=b;snapshot:=s;log:=l;due:=d;result:=[]
  };
  system func postupgrade(){
    generation+=1;
    result:=S.recover(book,snapshot,log,due)
  };
  public query func state():async (Nat,[Nat],[Nat],[Nat],[Nat]){
    (generation,book,snapshot,log,result)
  }
};
