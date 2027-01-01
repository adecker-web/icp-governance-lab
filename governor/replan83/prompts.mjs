// Select a canonical, public operation description from the typed packet.
export const prompts=[
 'Install a GuestOS revision on all nodes of one subnet.',
 'Begin a Cloud Engine rollout at up to twenty percent.',
 'Advance a Cloud Engine rollout above twenty and up to fifty percent.',
 'Advance a Cloud Engine rollout past fifty percent but below completion.',
 'Finish a Cloud Engine rollout at one hundred percent.',
 'Set a Cloud Engine rollout to zero percent and verify rollback intent.',
 'Add nodes to expand a subnet without removing existing members.',
 'Remove nodes to shrink a subnet without adding new members.',
 'Replace an equal number of incoming and outgoing subnet nodes.',
 'Change subnet membership with unequal incoming and outgoing counts.'
];
export const group=[0,1,1,1,2,2,3,3,3,3];
export function prompt(f){
 if(f[0]===1)return 0;
 if(f[0]===2)return !f[2]?6:!f[1]?7:f[1]===f[2]?8:9;
 return f[3]===0?5:f[3]===10000?4:f[3]<=2000?1:f[3]<=5000?2:3;
}
