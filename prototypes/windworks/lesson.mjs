/** Demonstration only. Never grants mastery, XP or writes learningEvents. */
export const LESSON=Object.freeze({subjectId:'math',topicId:'math@2026/topic/15',skillId:'math@2026/skill/pythagorean_theorem',width:6,height:8,choices:[9,10,14],correct:10});
export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
export const smooth=(n)=>{const x=clamp(n);return x*x*(3-2*x);};
export function judgeRope(value){
 if(typeof value!=='number'||!LESSON.choices.includes(value))return {correct:false,reason:'invalid'};
 return {correct:value===Math.hypot(LESSON.width,LESSON.height),reason:value===10?'pythagoras':value<10?'short':'long'};
}
/** Physical width/height ratio is preserved: this is a 6/8/10 right triangle. */
export function rigPoints(scale=.6){return [[-1.8,0,0],[-1.8,8*scale,0],[-1.8+6*scale,0,0]];}
export function cameraPose(progress,mobile=false){
 const t=smooth(progress);
 return {position:[(mobile?12:14)+(mobile?-1:-4)*t,6.8-1.1*t,17-3*t],target:[.2,2.1+.45*t,0],fov:mobile?43:37};
}
export const APP_ORIGIN='https://squad-225532553967.asia-southeast1.run.app';
export const MATH_LINK=APP_ORIGIN+'/learn/math';
