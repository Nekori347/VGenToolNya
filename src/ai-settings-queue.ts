// A single background writer for AI preferences, model settings and data restore.
let pending:Promise<unknown>=Promise.resolve();
let guard:()=>Promise<void>=()=>Promise.resolve();
export function setAiStorageGuard(fn:()=>Promise<void>){guard=fn}
export function writeAiSettings<T>(operation:()=>Promise<T>):Promise<T>{
 const result=pending.then(guard).then(operation);pending=result.catch(()=>{});return result;
}
export function aiSettingsSettled(){return pending.then(guard)}
