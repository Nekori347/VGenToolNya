import {committedOwnerPath,committedOwnerPaths} from './react-committed';
export type NoticeKind='likes'|'follows';
/** Independent of translated text, member names, and client language. */
function noticeIn(path:readonly any[]){
 for(const fiber of path.slice(0,32)){const value=fiber.memoizedProps?.notification;
  if(value&&Number.isInteger(value.activityCode))return value;
 }
 return null;
}
export const notificationOf=(card:Element)=>noticeIn(committedOwnerPath(card));
export const notificationsOf=(cards:readonly Element[])=>committedOwnerPaths(cards).map(noticeIn);
export function pureNoticeKind(record:any):NoticeKind|null{
 const code=record?.activityCode,kind=code===76?'likes':code===107?'follows':null;if(!kind)return null;
 // A code-less ID or a malformed member is not proof of a homogeneous batch.
 const pending=[record],seen=new Set<any>();
 while(pending.length){const v=pending.pop();if(!v||typeof v!=='object'||v.activityCode!==code||seen.has(v))return null;
  seen.add(v);if(v.batchedNotifications!=null){if(!Array.isArray(v.batchedNotifications))return null;
   for(const item of v.batchedNotifications)pending.push(item);
  }
 }
 return kind;
}
