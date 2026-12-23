import {reviewAiTagIds} from './review-ai-tag-resource';
export const reviewNotables=['Respectful','Clear requirements','Helpful feedback','Very responsive'] as const;
export const reviewDifficulties=['Miscommunication','Language barrier','Personality mismatch','Slow to respond','Payment issues','Lack of professionalism'] as const;
export type ReviewNotable=typeof reviewNotables[number];
export type ReviewDifficulty=typeof reviewDifficulties[number];
export type ClientReviewDraft={wouldRecommend:boolean|null;notables:ReviewNotable[];difficulties:ReviewDifficulty[];reviewText:string;isAnonymous:boolean;localTagIds?:string[]};
export type ClientReviewPreset=ClientReviewDraft&{wouldRecommend:boolean};
export const blankClientReview=():ClientReviewDraft=>({wouldRecommend:null,notables:[],difficulties:[],reviewText:'',isAnonymous:false});
const ordered=<T extends string>(order:readonly T[],value:unknown):T[]|undefined=>{
 if(!Array.isArray(value)||value.some(option=>!order.includes(option)))return;
 return order.filter(option=>value.includes(option));
};
export const reviewLineEndings=(text:string)=>text.replace(/\r\n?/g,'\n');
export function normalizeClientReview(value:unknown):ClientReviewPreset|undefined{
 if(!value||typeof value!=='object'||Array.isArray(value))return;
 const row=value as Partial<ClientReviewDraft>,notables=ordered(reviewNotables,row.notables),difficulties=ordered(reviewDifficulties,row.difficulties);
 if(typeof row.wouldRecommend!=='boolean'||typeof row.isAnonymous!=='boolean'||typeof row.reviewText!=='string'||!notables||!difficulties)return;
 const localTagIds=reviewAiTagIds(row.localTagIds);
 return {wouldRecommend:row.wouldRecommend,notables,difficulties,reviewText:reviewLineEndings(row.reviewText),isAnonymous:row.isAnonymous,...(localTagIds.length?{localTagIds}:{})};
}
export function decodeClientReview(text:string){
 try{return normalizeClientReview(JSON.parse(text))}catch{return undefined}
}
export function reviewSignature(row:unknown){const normalized=normalizeClientReview(row);return normalized?JSON.stringify(normalized):undefined}
