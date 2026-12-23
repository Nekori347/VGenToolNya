export const sarasaUIFamily='"Nya Sarasa UI SC","Microsoft YaHei",system-ui,sans-serif';
export const sarasaFontFaces=(url:(name:string)=>string)=>`
 @font-face{font-family:"Nya Sarasa UI SC";src:url("${url('SarasaUiSC-Regular')}") format("woff2");font-weight:100 549;font-display:swap}
 @font-face{font-family:"Nya Sarasa UI SC";src:url("${url('SarasaUiSC-SemiBold')}") format("woff2");font-weight:550 699;font-display:swap}
 @font-face{font-family:"Nya Sarasa UI SC";src:url("${url('SarasaUiSC-Bold')}") format("woff2");font-weight:700 900;font-display:swap}
`;

// Keep the existing UI font first; public Help prose uses the same upstream font
// with a common Simplified Chinese coverage face when the base subset has no glyph.
export const helpSarasaFamily='"Nya Sarasa UI SC","Nya Help Sans SC","Microsoft YaHei",system-ui,sans-serif';
export const helpSarasaFontFaces=(url:(name:string)=>string)=>sarasaFontFaces(url)
 +[['Regular','100 549'],['SemiBold','550 699'],['Bold','700 900']].map(([name,weight])=>
  '@font-face{font-family:"Nya Help Sans SC";src:url("'+url('NyaHelpSansSC-'+name)+'") format("woff2");font-weight:'+weight+';font-display:swap}').join('');

export const softframeUI = `
 :host{font-family:var(--nya-ui-font,"Nya Sarasa UI SC","Microsoft YaHei",system-ui,sans-serif);font-size:calc(12px * var(--nya-ui-scale,1));line-height:var(--nya-ui-line-height,1.4)}
 button,input,textarea,select{font-family:inherit}
 [hidden]{display:none!important}
 .sf-popover{position:fixed;inset:auto;margin:0;padding:6px;min-width:132px;max-width:calc(100vw - 16px);max-height:min(65vh,340px);overflow:auto;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg);box-shadow:0 8px 30px #151c244d}
 .sf-popover button{display:flex;align-items:center;gap:7px;width:100%;padding:6px 9px;border:0;background:transparent;text-align:start}
 .sf-popover button:hover,.sf-popover button:focus-visible{background:var(--soft)}
 .sf-popover [aria-checked=true]::after{content:"✓";margin-inline-start:auto}
 .sf-popover hr{border:0;border-top:1px solid var(--line);margin:4px 0}
 .vtq-copy-strip,.vtq-panel{border-color:var(--line)!important;background:var(--bg)!important;border-radius:8px}
 .vtq-copy-strip::before,.vtq-panel::before,.vgt-accent{display:none!important}
 .vtq-copy-strip-row{gap:6px}
`;

export function installUIFonts(){
 const style=document.createElement('style');
 style.dataset.nya='';
 const url=(name:string)=>chrome.runtime.getURL('fonts/'+name+'.woff2');
 style.textContent=`
 ${sarasaFontFaces(url)}
 @font-face{font-family:"Nya Rajdhani";src:url("${url('Rajdhani-SemiBold')}") format("woff2");font-weight:600;font-display:swap}
 @font-face{font-family:"Nya JetBrains Mono";src:url("${url('JetBrainsMono-Regular')}") format("woff2");font-weight:400;font-display:swap}
 `;
 (document.head||document.documentElement).append(style);
 return ()=>style.remove();
}
