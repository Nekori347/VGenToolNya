// A single background writer for AI preferences, model settings and data restore.
let pending:Promise<unknown>=Promise.resolve();
export function writeAiSettings<T>(operation:()=>Promise<T>):Promise<T>{
 const result=pending.then(operation);pending=result.catch(()=>{});return result;
}
export function aiSettingsSettled(){return pending}
