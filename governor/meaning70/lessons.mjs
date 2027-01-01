// Supervised contrast sets. Outcomes are the labels, not operator signs.
export function lessons(){
 const grants=['license','permit'],bans=['injunction','restriction'];
 const samples=[];
 const pairs=[
  ['restored','revoked'],['affirmed','lifted'],['reinstated','rescinded'],
  ['renewed','vacated'],['retained','dismissed'],['upheld','cancelled'],
  ['confirmed','removed'],['reimposed','suspended'],['extended','dissolved'],
  ['maintained','terminated'],['revived','set aside'],['enforced','overturned']
 ];
 for(const [keep,end] of pairs)for(const [i,verb] of [keep,end].entries()){
  // Controlled sentences, each with one instrument. A restriction acts
  // against an existing grant. A grant is the only possible permission.
  for(const object of grants)samples.push({line:'The judge '+verb+' the '+object+'.',proceed:i===0});
  for(const object of bans)samples.push({line:'The judge '+verb+' the '+object+'.',proceed:i===1});
 }
 return samples;
}
if(import.meta.main)console.log(JSON.stringify(lessons()));
