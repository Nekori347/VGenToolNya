export type ChatKey = {account:string; cid:string; id:string};
export type ChatMessage = ChatKey & {
 senderId:string; sender:string; peerId:string; conversation:string; peerHandle?:string; senderHandle?:string;
 time:number; revision:number; text:string; language:string; deleted:boolean;
};
export type ChatBoundary = {id:string; time:number; live?:boolean};
export type HiddenChat = {account:string; cid:string; conversation:string; boundary:ChatBoundary; row?:import('./conversation-preview').Conversation};
export const chatKey = (message:ChatKey): [string,string,string] => [message.account,message.cid,message.id];
export function followsBoundary(next:ChatBoundary, previous:ChatBoundary) {
 return next.id!==previous.id && (next.time>previous.time||next.live===true&&next.time===previous.time);
}
const normalize = (text:string) => text.normalize('NFKC').toLowerCase();
export function compileChatQuery(query:string) {
 const needles=normalize(query).trim().split(/\s+/u).filter(Boolean);
 return (text:string)=>{
 const normalized=normalize(text);
 if(!needles.length||!needles.every(needle=>normalized.includes(needle)))return null;
 const hit=normalized.indexOf(needles[0]);
 const start=Math.max(0,hit-35);
 return (start?'…':'')+text.slice(start,start+160)+(text.length>start+160?'…':'');
 };
}
export function matchChatText(query:string,text:string){return compileChatQuery(query)(text)}
