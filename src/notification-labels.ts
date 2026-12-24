import {drawerStateLabels} from './drawer-list-state';
export function notificationLabels(ui:(key:string,values?:Record<string,any>)=>string){
 return {state:drawerStateLabels(ui,'notices'),likes:ui('notices.likes'),follows:ui('notices.follows'),count:ui('notices.count',{count:'__count__'})};
}