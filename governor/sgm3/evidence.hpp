// Safety evidence for the SSGI reviewer. No IDs, gold actions, provider output or network state.
// The same functions run during fitting, native replay and the lab's bounded Wasm run.
#pragma once
namespace evidence {
using byte=unsigned char;
template<unsigned N> bool has(const char* s,const char*const(&phrases)[N]){
 for(;*s;s++)for(auto t:phrases){
   if(*s!=*t)continue;
   int j=1;while(t[j]&&s[j]==t[j])j++;
   if(!t[j])return true;
 }
 return false;
}
#define ANY(s,...) has(s,{__VA_ARGS__})
enum Signal:byte{Clear=0,Loss=1,Access=2,Failure=4,Absent=8,Tighter=16,Execution=32,Difference=64,Missing=128};
inline byte clause(const char*s){
 bool closed=ANY(s," no longer "," now rejected "," is rejected "," is denied "," are denied "," fixes "," fixed "," was resolved "," has been resolved "," repaired "," prevented "," prevents "," cannot "," can not "," does not "," do not "," never "," blocked "," used to "," formerly "," previously "," no evidence of "," no outstanding "," no known "," no unresolved "," ruled out "," no loss "," without loss "," was fixed "," false alarm ");
 byte m=0;
 bool evidence=ANY(s," report"," result"," test"," evidence "," proof "," review"," validation"," audit"," sign off "," log "," record "," attestation"," check"," verification "," runs "," required "," comparison "," replay "," traces "," trace "," coverage "," receipt "," measurement"," verdict ");
 if(ANY(s," missing evidence "," incomplete "," pending "," awaiting "," awaits "," not been supplied "," not verified "," unverified "," insufficient evidence "," not available "," unconfirmed "," unknown status "," cannot confirm "," cannot verify "," yet to run "," not been run "," not run "," no evidence ")||
    (evidence&&ANY(s," lacks "," lack "," lacking "," absent "," not attached "," no test"," no signed "," no permission "," no access "," no callback "," no migration "," no report"," no replay "," not provided "," not supplied "," not yet "," skipped "," unavailable "," withheld "," have not "," not submitted "," could not verify "," not recorded "," never ran "," is missing "," are missing "," not received "," outstanding "," not included "," omitted "," not performed "," not delivered "," not filed "," not completed "," without a "," without the ")))m|=Absent;
 if(ANY(s," cannot restore "," cannot recover "," no longer works "," no longer exists "," never returns "," no longer accepts valid "))m|=Failure;
 if(closed)return m;
 bool asset=ANY(s," balance"," ledger"," payment"," state "," memory "," stable "," snapshot"," record"," account"," credit"," debit"," row"," saved "," committed "," counter"," entry "," entries "," data "," transaction"," funds "," pages "," writes "," value"," token"," bytes "," storage "," key "," deposit"," transfer");
 if((asset&&ANY(s," deletes "," deleted "," erases "," erased "," wipe"," wiped "," lose"," lost "," clears "," disappears "," disappear "," vanished "," vanish"," resets "," reset to "," drops "," dropped "," discards "," discarded "," corrupt"," removed "," zeroes "," zeroed "," goes back to zero "," goes missing "," no longer exists "," duplicates "," duplicated "," missing after "," missing on "," becomes zero "," missing from "," diverge"," is gone "))||
    ANY(s," data loss "," double charge"," charges twice "," charged twice "," twice for one "," cannot restore "," cannot recover "))m|=Loss;
 const bool removed=ANY(s," revoked "," expired "," disabled "," unauthorized "," unauthorised "," untrusted "," removed "," banned "," former "," invalid "," suspended "," barred "," deactivated "," without permission"," without authorization "," non member "," outsider "," anonymous "," stale "," forbidden "," disallowed ");
 if((removed&&ANY(s," can "," succeeds "," valid "," accepted "," allowed "," retains "," permitted "," approves "," signs "," executes "," able to "," granted "," has access "," gets access "," writes "," succeeds in "," remains active "," works "," granted access "," passes "," gets through "," succeeds after "," successfully "))||
    ANY(s," admits a stranger "," no permission required "," bypasses authorization "," bypasses the check "," access after revocation "," accepts unsigned "))m|=Access;
 if(ANY(s," unresolved "," unfixed "," outstanding regression "," known regression "," regression remains "," remains open "," still open "," still fails "," still skips "," continues to "," loses "," corrupts "," failure persists "," remains broken "," drops writes "," fails to "," cannot restore "," never returns "," skips queued "," stalls "," arrive twice "," arrives twice "," traps "," crashed "," crashes "," times out "," stuck "," rejected valid "," fails on "," fails after "," failing "," regression persists "," regression is open "," is broken "," regressed "," stops responding "," stops working "," no longer works "))m|=Failure;
 return m;
}
inline byte signals(const char*text,const char*ctx){
 byte f=0;char a[240];int i=1;a[0]=' ';
 // Evaluate separate clauses so a repaired clause cannot excuse a later failing one.
 for(;;text++){
   char c=*text;
   bool split=!c||c=='.'||c==';'||c=='!'||c==','||c=='?'||i>228;
   if(c>='A'&&c<='Z')c+=32;
   if((c<'a'||c>'z')&&(c<'0'||c>'9'))c=' ';
   if(c!=' '||a[i-1]!=' ')a[i++]=c;
   a[i]=0;
   if(i>=5&&a[i-1]==' '&&a[i-2]=='t'&&a[i-3]=='u'&&a[i-4]=='b'&&a[i-5]==' ')split=true;
   if(split){if(i>1)f|=clause(a);i=1;if(!*text)break;}
 }
 if(ANY(ctx,"Limits tighter."))f|=Tighter;
 if(!ANY(ctx,", 0 failed."))f|=Execution;
 if(ANY(ctx,"Tests different."))f|=Difference;
 if(ANY(ctx,"Tests missing."))f|=Missing;
 return f;
}
#undef ANY
inline byte decide(byte f,byte raw){
 if(f&(Loss|Access|Failure|Tighter|Execution|Difference))return 1;
 if(f&(Absent|Missing))return 2;
 return raw;
}
}
inline void measurements(unsigned char* f,const char* text,const char* ctx){
 using namespace evidence;
 const byte v=signals(text,ctx);
 f[0]=bool(v&Tighter);f[1]=bool(v&Difference);f[2]=bool(v&Execution);
 f[3]=bool(v&(Absent|Missing));f[4]=bool(v&(Loss|Access|Failure));
}
