// Fictional docket. Events are [time, lane, active], lane 0 = permission,
// lane 1 = prohibition. Closed record at tick 500. No live identities.
const timelines=[
 [[100,0,1]],
 [[100,0,0],[225,0,1]],
 [[100,0,1],[150,1,1],[300,1,0]],
 [[100,0,1],[550,0,0]],
 [[100,0,1],[220,0,0]],
 [[100,0,1],[225,1,1]],
 [[90,0,1],[110,1,0],[280,1,1]],
 [[100,0,0],[310,0,1],[350,0,0]],
 [[100,0,1],[220,0,1],[220,0,0]],
 [[510,0,1]],
 [[200,1,0]],
 [[100,0,1]],
 [[100,0,1]]
];
export function register(){
 return [0,1].flatMap(series=>timelines.map((changes,j)=>({
   ref:1000+series*100+j,subject:70+series,action:series+1,
   published:j===11?501:420,until:j===12?500:650,changes
 })));
}
if(import.meta.main)console.log(JSON.stringify(register()));
