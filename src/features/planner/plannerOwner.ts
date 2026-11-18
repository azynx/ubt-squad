/** Reject stale profile/context identities during an auth account switch. */
export function plannerOwnerUid(authUid:string|undefined, contextUid:string|undefined, profileId:string, authenticated:boolean, guest:boolean|undefined):string|undefined {
  return authenticated && !guest && authUid && contextUid===authUid && profileId===authUid ? authUid : undefined;
}
