import {editableNativeText,fillNativeText} from './native-textarea';
import {reviewNotables,reviewDifficulties,reviewSignature,type ClientReviewDraft,type ClientReviewPreset,type ReviewNotable,type ReviewDifficulty} from './review-preset-state';

const rootSelector='[class*="ReviewScreen__Container"],.vg__sc-95584d9d-1';
export const clientReviewRootSelector=rootSelector;
const exactly=<T extends Element>(root:Element,selector:string):T|undefined=>{
 const matches=root.querySelectorAll<T>(selector);return matches.length===1?matches[0]:undefined;
};
export type ClientReviewForm={
 container:HTMLElement;reviewSection:HTMLElement;privateSection:HTMLElement;
 reviewHeading:HTMLElement;privateHeading:HTMLElement;reviewText:HTMLTextAreaElement;privateText:HTMLTextAreaElement;
 recommend:Record<'true'|'false',HTMLInputElement>;
 notables:Map<ReviewNotable,HTMLInputElement>;difficulties:Map<ReviewDifficulty,HTMLInputElement>;
 anonymous:HTMLInputElement;
};
const inputsUsable=(items:Iterable<HTMLInputElement>)=>[...items].every(input=>input.isConnected&&!input.matches(':disabled')&&
 !input.closest('[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"]'));
function tags<T extends string>(group:Element,known:readonly T[]){
 const rows=[...group.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
 if(rows.length!==known.length||!inputsUsable(rows))return;
 const labels=new Map(rows.map(input=>[input.value,input]));
 if(known.some(label=>!labels.has(label)))return;
 return new Map(known.map(label=>[label,labels.get(label)!]));
}
// ReviewScreen artist side emits .clientReview plus these exact semantic siblings;
// a customer writing an artist review has .review instead. Submitted reviews use pre.
function inspect(container:HTMLElement):ClientReviewForm|undefined{
 const sections=[...container.querySelectorAll<HTMLElement>('.separateSection')].filter(section=>section.closest(rootSelector)===container);
 const publicSections=sections.filter(section=>section.querySelector(':scope > .thumbsUpDownRatingContainer')&&section.querySelector(':scope > .clientReview'));
 const privateSections=sections.filter(section=>section.querySelector(':scope > .separateSectionHeading')&&section.querySelector(':scope > .privateNote'));
 if(publicSections.length!==1||privateSections.length!==1)return;
 const reviewSection=publicSections[0],privateSection=privateSections[0];
 const reviewText=exactly<HTMLTextAreaElement>(reviewSection,':scope > .clientReview textarea'),
  privateText=exactly<HTMLTextAreaElement>(privateSection,':scope > .privateNote textarea');
 const reviewHeading=exactly<HTMLElement>(reviewSection,':scope > .thumbsUpDownRatingContainer > .wouldReccHeader'),
  privateHeading=exactly<HTMLElement>(privateSection,':scope > .separateSectionHeading');
 const yes=exactly<HTMLInputElement>(reviewSection,':scope > .thumbsUpDownRatingContainer .thumbsSelector input[type="radio"][value="true"]'),
  no=exactly<HTMLInputElement>(reviewSection,':scope > .thumbsUpDownRatingContainer .thumbsSelector input[type="radio"][value="false"]');
 const anonymous=exactly<HTMLInputElement>(reviewSection,':scope > .anonymizeSwitchGroup .anonymizeSwitch input[type="checkbox"]');
 const groups=reviewSection.querySelectorAll(':scope > .tagsSection > .checkableClientTags');
 if(!reviewHeading||!privateHeading||!reviewText||!privateText||!yes||!no||!anonymous||!yes.name||yes.name!==no.name||groups.length!==2)return;
 if(!editableNativeText(reviewText)||!editableNativeText(privateText)||!inputsUsable([yes,no,anonymous]))return;
 const a=tags(groups[0],reviewNotables),b=tags(groups[1],reviewDifficulties);
 if(!a||!b)return;
 return {container,reviewSection,privateSection,reviewHeading,privateHeading,reviewText,privateText,
  recommend:{true:yes,false:no},notables:a,difficulties:b,anonymous};
}
export function findClientReviewForms(doc:Document):ClientReviewForm[]{
 return [...doc.querySelectorAll<HTMLElement>(rootSelector)].flatMap(container=>{const form=inspect(container);return form?[form]:[]});
}
export function readClientReview(form:ClientReviewForm):ClientReviewDraft{
 const select=<T extends string>(map:Map<T,HTMLInputElement>)=>[...map].filter(([,input])=>input.checked).map(([label])=>label);
 return {wouldRecommend:form.recommend.true.checked?true:form.recommend.false.checked?false:null,
  notables:select(form.notables),difficulties:select(form.difficulties),reviewText:form.reviewText.value,isAnonymous:form.anonymous.checked};
}
export function currentClientReviewForm(original:ClientReviewForm){
 if(!original.container.isConnected)return;
 const current=inspect(original.container);
 // A retained wrapper can receive a different commission, so reject fields replaced since the chooser opened.
 if(current?.reviewText===original.reviewText&&current.privateText===original.privateText)return current;
}
export async function applyClientReviewPreset(form:ClientReviewForm,preset:ClientReviewPreset,valid:()=>boolean=()=>true){
 const active=()=>valid()?currentClientReviewForm(form):undefined,entry=active();
 if(!entry||(entry.reviewText.maxLength>=0&&preset.reviewText.length>entry.reviewText.maxLength))return false;
 const steps:[(f:ClientReviewForm)=>HTMLInputElement|undefined,boolean][]=[
  [f=>f.recommend[preset.wouldRecommend?'true':'false'],true],
  ...reviewNotables.map(label=>[(f:ClientReviewForm)=>f.notables.get(label),preset.notables.includes(label)] as [(f:ClientReviewForm)=>HTMLInputElement|undefined,boolean]),
  ...reviewDifficulties.map(label=>[(f:ClientReviewForm)=>f.difficulties.get(label),preset.difficulties.includes(label)] as [(f:ClientReviewForm)=>HTMLInputElement|undefined,boolean]),
  [f=>f.anonymous,preset.isAnonymous]
 ];
 for(const [control,checked] of steps){
  const latest=active(),input=latest&&control(latest);
  if(!input)return false;
  if(input.checked!==checked){
   input.click();
   // Native React discrete change handlers commit before the next event.
   // Re-read after each to avoid keeping references to replaced controls.
   const committed=active();
   if(!committed||control(committed)?.checked!==checked)return false;
  }
 }
 return !!active()&&fillNativeText(entry.reviewText,preset.reviewText)&&!!active()&&reviewSignature(readClientReview(entry))===reviewSignature({...preset,localTagIds:undefined});
}
