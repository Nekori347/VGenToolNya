/** Shared list-only typography/accessory tokens for the native list and drawer. */
const bell='url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'1.75\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6M9 17v1a3 3 0 0 0 6 0v-1\'/%3E%3C/svg%3E")';
// Both surfaces identify notices from native system-message metadata, never their string.
export const bellCSS=(scope:string)=>
 scope+"{color:var(--chat-meta,var(--theme-BLACK-LIGHTEST-2,color-mix(in srgb,currentColor 74%,transparent)))!important;font-weight:350!important}"+
 scope+" :is(span,p,b,strong):not([data-nya-i18n]){color:inherit!important;font-weight:inherit!important}"+
 scope+"::before{content:'';display:inline-block;width:14px;height:14px;vertical-align:-2px;margin-inline-end:4px;background:currentColor;mask:"+bell+" center/contain no-repeat;pointer-events:none}";
type ScrollThumb={normal:string;hover:string;active:string;noButtons?:boolean};
export const chatScrollCSS=(scope:string,thumb?:ScrollThumb)=>
 scope+"{scrollbar-width:auto;scrollbar-color:auto}"+
 scope+"::-webkit-scrollbar{width:8px;background:transparent}"+
 scope+"::-webkit-scrollbar-thumb{border:2px solid transparent;background:"+(thumb?.normal??'var(--theme-GRAY-LIGHT,#b1aebe)')+" padding-box;border-radius:8px}"+
 scope+"::-webkit-scrollbar-thumb:hover{background-color:"+(thumb?.hover??'var(--theme-GRAY-DARK,#8d8a98)')+"}"+
 (thumb?scope+"::-webkit-scrollbar-thumb:active{background-color:"+thumb.active+"}":'')+
 (thumb?.noButtons?scope+"::-webkit-scrollbar-button{display:none}":'');
