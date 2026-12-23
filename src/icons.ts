const completeIcons:Record<string,string>={};
export function registerIconMarkup(definitions:Record<string,string>){Object.assign(completeIcons,definitions)}
const undoGeometry="<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M9 14l-4 -4l4 -4\" /><path d=\"M5 10h11a4 4 0 1 1 0 8h-1\" />";
// Base outline paths from Tabler Icons; extension-specific semantics are defined alongside them. See LICENSE-Tabler.txt.
const icons: Record<string,string> = {
  "information": "<circle cx='12' cy='12' r='9'/><path d='M12 11v5m0-8h.01'/>",
  "inbox": "<path d='M4 4h16l2 12v4H2v-4zM2 16h6l2 2h4l2-2h6'/>",
  "back": "<path d='m12 5-7 7 7 7M5 12h15'/>",
  "download": "<path d='M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5'/>",
  "upload": "<path d='M12 15V3m-4 4 4-4 4 4M5 16v5h14v-5'/>",
  "folder": "<path d='M5 5h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z'/>",
  "file": "<path d='M6 3h8l5 5v13H6zM14 3v6h5m-9 5h5m-5 3h5'/>",
  "image": "<rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='8.5' cy='8.5' r='1'/><path d='m3 17 5-5 4 4 3-3 6 6'/>",
  "search": "<circle cx='10.5' cy='10.5' r='6.5'/><path d='m16 16 4 4'/>",
  "filter": "<path d='M4 6h16M7 12h10m-7 6h4'/><circle cx='8' cy='6' r='1.5' fill='currentColor'/><circle cx='15' cy='12' r='1.5' fill='currentColor'/>",
  "thumb-up": "<path d='M5 11v8h3m0-7 4-8c2 0 2.5 2 2 4l-.6 2h5.1c1.4 0 1.9 1.1 1.6 2.2l-1.7 5.6c-.2.7-.8 1.2-1.6 1.2H8z'/>",
  "eye-off": "<path d='m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.3a11 11 0 0 1 2.1-.3c5 0 8.5 4.7 9 7-.35 1.26-1.3 2.75-2.65 4.1M6.1 6.1C4.5 7.4 3.4 9.2 3 12c.5 2.3 4 7 9 7 1.65 0 3.2-.55 4.55-1.45'/>",
  "bell": "<path d='M7 9a5 5 0 0 1 10 0c0 6 2.5 6 2.5 8h-15C4.5 15 7 15 7 9Zm3 11a2 2 0 0 0 4 0'/>",
  "coins": "<ellipse cx='9' cy='7' rx='5.5' ry='3'/><path d='M3.5 7v6c0 1.7 2.5 3 5.5 3m5.5-9v3'/><ellipse cx='15.5' cy='13' rx='5' ry='3'/><path d='M10.5 13v4c0 1.7 2.2 3 5 3s5-1.3 5-3v-4'/>",
  "archive": "<path d='M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM3 4h18v4H3zm7 8h4'/>",
  "pin": "<path d='M16 3l5 5-4 2-2 5-3 1-4-4 1-3 5-2zM4 20l6-6'/>",
  "pin-off": "<path d='m3 3 18 18M11.5 7.5 14 7l2-4 5 5-4 2-1.3 3.7M8.7 10.3 8 12l4 4 1.7-.6M4 20l6-6'/>",
  "person": "<circle cx='12' cy='7' r='3'/><path d='M5 21v-2a7 7 0 0 1 14 0v2'/>",
  "flag": "<path d='M5 21V4c4-4 8 4 14 0v12c-6 4-10-4-14 0'/>",
  "copy": "<rect x='8' y='8' width='12' height='12' rx='2'/><path d='M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2'/>",
  "remove": "<path d='M5 12h14'/>",
  "list-plus": "<path d='M11 12H3m13-6H3m8 12H3m15-9v6m-3-3h6'/>",
  "list-minus": "<path d='M11 12H3m13-6H3m8 12H3m12-6h6'/>",
  "enter": "<path d='M20 5v6a4 4 0 0 1-4 4H4m5-5-5 5 5 5'/>",
  "copyConfirmed": "<path d='m5 12 4 4L19 6'/>",
  "link": "<path d='M10 13a4 4 0 0 0 6 .4l4-4a4 4 0 0 0-5.7-5.7L12 6m2 5a4 4 0 0 0-6-.4l-4 4a4 4 0 0 0 5.7 5.7L12 18'/>",
  "refresh-cw": "<path d='M20 7A9 9 0 0 0 5 6L3 9m0-5v5h5m-4 8a9 9 0 0 0 15 1l2-3m0 5v-5h-5'/>",
  "refresh": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4\" /><path d=\"M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4\" />",
  "more": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /><path d=\"M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /><path d=\"M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" />",
  "collapse": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M6 9l6 6l6 -6\" />",
  "use-preset": "<path d='M4 12h15m-6-6 6 6-6 6'/>",
  "chevron-up": "<path d='m6 15 6-6 6 6'/>",
  "world": "<circle cx=\"12\" cy=\"12\" r=\"9\" /><path d=\"M3.6 9h16.8m-16.8 6h16.8M11.5 3a17 17 0 0 0 0 18m1 -18a17 17 0 0 1 0 18\" />",
  "settings": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065\" /><path d=\"M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />",
  "add": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M12 5l0 14\" /><path d=\"M5 12l14 0\" />",
  "note": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -14\" /><path d=\"M9 7l6 0\" /><path d=\"M9 11l6 0\" /><path d=\"M9 15l4 0\" />",
  "undo": undoGeometry,
  "redo": "<g transform='translate(24 0) scale(-1 1)'>"+undoGeometry+"</g>",
  "language-conversion": "<path d='M20 15a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2v5l5-5zM7 7h10m-2-2 2 2-2 2M17 11H7m2-2-2 2 2 2'/>",
  // IconPark Outline “translation”, Copyright 2019-present Bytedance Inc.
  // Apache-2.0; adapted only by scaling 48 to 24 units and inheriting color.
  "content-translation": "<g transform='scale(0.5)' fill='none' stroke='currentColor' stroke-linecap='round' stroke-linejoin='round' stroke-width='4'><path d='m17 32l2.188-5M31 32l-2.187-5m-9.625 0L24 16l4.813 11m-9.625 0h9.625'/><path d='M43.2 20c-1.853-9.129-9.924-16-19.6-16S5.853 10.871 4 20l6-2M4 28c1.853 9.129 9.924 16 19.6 16s17.747-6.871 19.6-16L38 30'/></g>",
  "copy-translation": "<path d='M8 17H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10M10 6h6l4 4v9a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm6 0v4h4m-9 3h6m-1.5-1.5 1.5 1.5-1.5 1.5M17 17h-6m1.5-1.5L11 17l1.5 1.5'/>",
  "sparkles": "<path d='M11 3l1.7 5.3L18 10l-5.3 1.7L11 17l-1.7-5.3L4 10l5.3-1.7L11 3zm8 11 1 2.5 2.5 1L20 18.6l-1 2.4-1-2.4-2.5-1.1 2.5-1L19 14z'/>",
  "clipboard-order": "<path d='M8 6H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2M8 4h2a2 2 0 0 1 4 0h2v4H8zM8 13h8m-8 4h5'/>",
  "chat": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M3 20l1.3 -3.9c-2.324 -3.437 -1.426 -7.872 2.1 -10.374c3.526 -2.501 8.59 -2.296 11.845 .48c3.255 2.777 3.695 7.266 1.029 10.501c-2.666 3.235 -7.615 4.215 -11.574 2.293l-4.7 1\" />",
  "close": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M18 6l-12 12\" /><path d=\"M6 6l12 12\" />",
  "edit": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4\" /><path d=\"M13.5 6.5l4 4\" />",
  "delete": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M4 7l16 0\" /><path d=\"M10 11l0 6\" /><path d=\"M14 11l0 6\" /><path d=\"M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12\" /><path d=\"M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3\" />",
  "up": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M12 5l0 14\" /><path d=\"M18 11l-6 -6\" /><path d=\"M6 11l6 -6\" />",
  "down": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M12 5l0 14\" /><path d=\"M18 13l-6 6\" /><path d=\"M6 13l6 6\" />",
  "drag": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /><path d=\"M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /><path d=\"M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /><path d=\"M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /><path d=\"M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /><path d=\"M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" />",
  "external": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6\" /><path d=\"M11 13l9 -9\" /><path d=\"M15 4h5v5\" />",
  "menu": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" /><path d=\"M4 6l16 0\" /><path d=\"M4 12l16 0\" /><path d=\"M4 18l16 0\" />"
};

export function createActionIcon(document:Document,name:string):SVGElement {
 const icon=icons[name],complete=completeIcons[name];
 if(!icon&&!complete)throw Error('Unknown action icon: '+name);
 const markup=complete||'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>';
 const parsed=new DOMParser().parseFromString(markup,'image/svg+xml');
 const svg=document.importNode(parsed.documentElement,true) as unknown as SVGElement;
 if(!complete){svg.setAttribute('width','16');svg.setAttribute('height','16');svg.setAttribute('stroke-width','1.75')}
 svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.style.display='block';svg.style.flexShrink='0';
 return svg;
}
export function setIcon(button:HTMLElement,name:string,label:string){
 button.replaceChildren(createActionIcon(button.ownerDocument,name));button.setAttribute('aria-label',label);button.title=label;return button;
}
export function labelIcon(button:HTMLElement,name:string,label:string){setIcon(button,name,label);const text=document.createElement('span');text.textContent=label;button.append(text);button.classList.add('nya-labeled-action');return button}
