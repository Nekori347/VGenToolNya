import {ui,uiLabel} from '../../src/locale/ui-language';

export function settingsError(error:unknown):string {
 const text=error instanceof Error?error.message:String(error);
 // MV3 worker error messages may predate this UI pack. Keep their known
 // legacy readings at this boundary; arbitrary provider messages are not keys.
 const status=/^获取模型列表失败（HTTP (\d{3})）$/.exec(text);
 return status?ui('optError.catalogHttp',{status:Number(status[1])}):uiLabel(text);
}
