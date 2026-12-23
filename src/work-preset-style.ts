import {nativeFormControlsCSS,nativeSettingsPaletteCSS} from './native-controls';
import {nativeAccent} from './native-accent';
export const workPresetCSS=nativeSettingsPaletteCSS+nativeFormControlsCSS+`
:host{--wp-main:var(--sf-workspace);--wp-panel:var(--sf-rail);--wp-field:#eeedf1;--wp-ink:var(--sf-text);--wp-muted:var(--sf-muted);--wp-line:var(--sf-rule);--wp-hover:var(--sf-hover);--wp-picked:var(--sf-selected)}
:host([data-dark]){--wp-main:#21212e;--wp-panel:#272734;--wp-field:#3a3a47;--wp-hover:#333341;--wp-picked:#464653}
.wp{box-sizing:border-box;color:var(--wp-ink);font:inherit;font-size:14px;line-height:1.45;min-width:0}
.wp *,.wp *::before,.wp *::after{box-sizing:border-box}
.wp [hidden]{display:none!important}
.wp p,.wp h1,.wp h2,.wp h3{margin:0}
.wp button:not([role=switch], .work-picker *),.wp select{font:inherit;cursor:pointer;color:inherit}
.wp button:not([role=switch], .work-picker *),.wp select{border:1px solid transparent;border-radius:999px;background:var(--wp-hover);padding:6px 12px;min-height:32px}
.wp button:hover:not(:disabled,.work-picker *),.wp select:hover:not(:disabled){background:var(--wp-picked)}
.wp button:focus-visible:not(.work-picker *),.wp select:focus-visible,.wp input:focus-visible,.wp textarea:focus-visible,.wp [contenteditable]:focus-visible{outline:2px solid var(--nya-accent-text,#547a09);outline-offset:2px}
.wp button:disabled,.wp select:disabled{opacity:.48;cursor:default}
.wp button.wp-icon{display:inline-grid;place-items:center;min-height:32px;block-size:32px;inline-size:32px;padding:0;flex:none}
.wp button.wp-icon svg{width:17px;height:17px}
.wp button.wp-action,.wp .wp-action{display:inline-flex;align-items:center;justify-content:center;gap:7px}
.wp button.wp-primary{background:${nativeAccent.fill};color:${nativeAccent.ink};padding-inline:18px;font-weight:700;min-block-size:42px}
.wp button.wp-primary:hover:not(:disabled){background:#beff39}
.wp button.wp-secondary{background:var(--wp-field);font-weight:650}
.wp button.wp-danger{color:#ad324a}
:host([data-dark]) .wp button.wp-danger{color:#ffa0b1}
.wp .wp-commands{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.wp .wp-message{color:var(--wp-muted);font-size:12px;line-height:1.4;overflow-wrap:anywhere}
.wp .wp-message:empty{display:none}
.wp .wp-message[data-error=true]{color:#b42e4a}
:host([data-dark]) .wp .wp-message[data-error=true]{color:#ff9cab}
.wp input:not([type=checkbox]):not([type=radio]),.wp textarea,.wp .wp-select-full{width:100%;min-width:0;font:inherit;color:inherit;border:1px solid transparent;border-radius:12px;background:var(--wp-field);min-height:44px;padding:9px 15px}
.wp textarea{resize:vertical;min-block-size:72px}
.wp select{max-width:100%;text-overflow:ellipsis}
.wp .wp-field{display:grid;gap:7px;min-width:0}
.wp .wp-field>span:first-child,.wp .wp-label{font-size:15px;font-weight:650;display:block}
.wp .wp-muted{color:var(--wp-muted);font-size:12px}
.wp .wp-toolbar{display:flex;align-items:center;justify-content:flex-end;gap:5px;min-width:0}
.wp .wp-toolbar>.work-picker{flex:1;min-width:0}
.wp .wp-global-toolbar{display:grid;min-width:0;gap:9px;margin-top:18px;padding-top:15px;border-top:1px solid var(--wp-line)}
.wp .wp-global-toolbar .wp-label{font-size:16px}
.wp .wp-global-toolbar .wp-toolbar{display:block;width:100%}
.wp .wp-global-toolbar button.wp-icon{background:transparent}
.wp .wp-global-toolbar button.wp-icon:hover{background:var(--wp-hover)}
.wp [data-kind=tags]>.work-picker{flex:0 1 45%;max-width:50%}
.wp .wp-toolbar button.wp-icon{inline-size:30px;block-size:30px;min-block-size:30px;background:transparent}
.wp .wp-toolbar button.wp-icon:hover{background:var(--wp-picked)}
.wp .wp-summary-status{margin-top:5px;text-align:end}
.wp .wp-summary-status[data-error=false]{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
dialog.wp-dialog{inset:0;margin:auto;padding:0;width:min(1280px,calc(100vw - 64px));max-width:none;max-height:min(91dvh,1220px);overflow:hidden;border:1px solid var(--wp-line);background:var(--wp-main);color:var(--wp-ink);border-radius:24px;box-shadow:0 20px 70px #08071045}
dialog.wp-dialog::backdrop{background:#101017a6}
.wp-dialog[open]{display:flex;flex-direction:column;min-height:0}
.wp-dialog .wp-top{display:grid;grid-template-columns:42px minmax(0,1fr) auto;align-items:center;gap:12px;min-height:64px;padding:10px 20px;border-bottom:1px solid var(--wp-line);flex:none}
.wp-dialog .wp-top-actions{display:flex;flex-wrap:wrap;min-width:0;align-items:center;justify-content:flex-end;gap:8px}
.wp-dialog .wp-top-actions button.wp-action{font-size:13px;white-space:nowrap;padding-inline:10px}
.wp-dialog .wp-top-actions button.wp-action svg{flex:none;width:16px;height:16px}
.wp-dialog .wp-top h2{font-size:16px;text-align:center;line-height:1.2;min-width:0;overflow-wrap:anywhere}
.wp-dialog>.wp-editor-message{margin:8px 20px;flex:none}
.wp-dialog .wp-scroll{min-height:0;overflow:auto;scrollbar-gutter:stable}
.wp-dialog .wp-grid{display:grid;grid-template-columns:minmax(200px,20.625rem) minmax(0,1fr);align-items:start;gap:clamp(21px,3.2vw,48px);padding:24px 32px 42px}
.wp-dialog .wp-grid[data-single=true]{display:block;max-width:850px;margin-inline:auto;padding-inline:clamp(14px,5vw,46px)}
.wp-dialog .wp-side{min-width:0;padding-top:10px;display:grid;gap:0}
.wp-dialog .wp-preview-label{font-size:12px;color:var(--wp-muted);margin-bottom:5px}
.wp-dialog .wp-side>.wp-preview[data-placeholder]{color:var(--wp-muted);font-size:clamp(21px,2vw,28px)}
.wp-dialog .wp-side>.wp-preview{font-size:clamp(22px,2.4vw,32px);line-height:1.18;font-weight:760;padding-bottom:14px;overflow-wrap:anywhere}
.wp-dialog .wp-prop{display:grid;gap:8px;padding:15px 0;border-top:1px solid var(--wp-line)}
.wp-dialog .wp-global-note{padding-bottom:19px}
.wp-dialog .wp-prop:first-child{border-top:0;padding-top:0}
.wp-dialog .wp-content{display:grid;gap:0;padding:clamp(18px,3.1vw,46px);min-width:0;background:var(--wp-panel);border-radius:38px}
.wp-dialog .wp-content>.wp-message{min-width:0}
.wp-dialog .wp-content .wp-control-section{display:grid;gap:10px;min-width:0}
.wp-dialog .wp-grid[data-single=false] .wp-control-section+.wp-control-section{margin-top:22px;padding-top:22px;border-top:1px solid var(--wp-line)}
.wp-dialog .wp-grid[data-single=true] .wp-content{gap:15px}
.wp .wp-field-area{min-width:0;display:grid;gap:10px}
.wp .wp-field-resource{width:clamp(min(100%,17rem),45%,100%);max-width:100%;justify-self:end;margin-top:2px;min-width:0}
.wp .wp-section-head,.wp .wp-prop-head{display:flex;align-items:center;justify-content:space-between;min-width:0;gap:10px;flex-wrap:wrap}
.wp .wp-field-controls{flex-wrap:nowrap;min-width:0;width:clamp(min(100%,17rem),45%,100%);max-width:100%;justify-content:flex-end;margin-inline-start:auto}
.wp .wp-field-controls:not(:has(>.work-picker)){width:auto;max-width:none}
.wp .wp-field-controls>.work-picker{flex:1 1 10rem;min-width:min(100%,10rem)}
.wp .wp-field-controls:has(>.work-picker){flex-wrap:wrap}

.wp .wp-field-switch{font-size:12px;color:var(--wp-muted);display:flex;align-items:center;gap:8px;white-space:nowrap}
.wp .wp-field-switch input[type=checkbox][role=switch]{--sw-w:36px;--sw-h:21px;--sw-inset:3px}
.wp .wp-field-switch input[type=checkbox][role=switch]:focus-visible{outline:2px solid var(--nya-accent-text,#547a09);outline-offset:2px}
.wp .wp-field-inactive{opacity:.56}
.wp .wp-prop label:has(>input[role=switch]){display:flex;justify-content:space-between;align-items:center;gap:12px}
.wp .wp-group{min-width:0;background:var(--wp-panel);border:1px solid var(--wp-line);border-radius:16px;overflow:hidden}
.wp .wp-group details{margin:0}
.wp .wp-group summary{padding:11px 14px;cursor:pointer;font-weight:650;list-style-position:inside;overflow-wrap:anywhere}
.wp .wp-group .wp-chips{padding:2px 14px 13px}
.wp .wp-chips{display:flex;align-items:center;flex-wrap:wrap;gap:7px}
.wp button.wp-chip{padding-inline:13px;max-width:100%;overflow-wrap:anywhere;text-align:start;text-wrap:wrap;border:1px solid var(--wp-line)}
.wp button.wp-chip[aria-pressed=true]{background:var(--wp-ink);color:var(--wp-main);border-color:transparent}
.wp button.wp-chip[aria-pressed=true]:hover{opacity:.87}
.wp .wp-group-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px 6px 13px}
.wp .wp-group-bar .wp-group-toggle{flex:1;min-width:0;text-align:start;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:none;border-radius:9px;padding-inline:0}
.wp .wp-group-bar .wp-count{white-space:nowrap;margin-inline-start:auto;font-variant-numeric:tabular-nums;color:var(--wp-muted)}
.wp .wp-progress{block-size:2px;background:var(--wp-line);margin:0 13px 9px;border-radius:4px;overflow:hidden}
.wp .wp-progress span{display:block;height:100%;background:var(--nya-accent-text,#547a09)}
.wp .wp-tag-panel{padding-top:12px;margin-top:6px;border-top:1px solid var(--wp-line);display:grid;gap:10px}
.wp .wp-tag-panel>header{display:grid;gap:5px}
.wp .wp-group-bar button.wp-icon,.wp button.wp-tag-icon{background:transparent;border:0}
.wp .wp-group-bar button.wp-icon:hover:not(:disabled),.wp button.wp-tag-icon:hover:not(:disabled){background:var(--wp-hover)}
.wp .wp-group-bar button.wp-icon{inline-size:28px;min-block-size:28px;block-size:28px}
.wp .wp-group-bar button.wp-tag-bulk svg{width:18px;height:18px}
.wp .wp-group-set{display:grid;gap:9px;max-height:385px;overflow:auto;scrollbar-gutter:stable;padding:1px 2px}
.wp .wp-tag-input,.wp .wp-linked-row{display:flex;gap:8px;align-items:center}
.wp .wp-tag-input{position:relative}
.wp .wp-tag-input input{padding-inline-end:42px!important}
.wp .wp-tag-input>button{position:absolute;inset-inline-end:5px}
.wp .wp-tag-current{margin-top:3px}
.wp .wp-tag-current .wp-label{font-size:13px}
.wp .wp-tag-current .wp-muted{font-variant-numeric:tabular-nums}
.wp .wp-tag-current button.wp-tag-clear{background:transparent;min-height:25px;padding:1px 8px;font-size:12px;color:var(--wp-muted)}
.wp .wp-tag-current button.wp-tag-clear:hover:not(:disabled){background:var(--wp-hover)}
.wp .wp-tag-current button.wp-tag-clear:disabled{opacity:.52}
.wp .wp-tag-note{position:relative;display:flex;align-items:center;min-width:0}
.wp .wp-tag-note input{border:1px dashed var(--wp-line)!important;background:transparent!important;text-overflow:ellipsis;font-size:12px!important;color:var(--wp-muted);padding-inline:10px!important}
.wp .wp-tag-note[data-editing] input{border-style:solid!important;border-color:var(--nya-accent-text,#547a09)!important;background:var(--wp-field)!important;color:var(--wp-ink);padding-inline-end:36px!important;outline:none}
.wp .wp-tag-note input::placeholder{color:var(--wp-muted);opacity:.7}
.wp .wp-tag-note button.wp-icon{position:absolute;inset-inline-end:4px;inline-size:26px;block-size:26px;min-block-size:26px;color:var(--nya-accent-text,#547a09)}
.wp .wp-tag-name{font-size:13px;font-weight:620}
.wp .wp-tag-input input,.wp .wp-linked-row select{min-width:0;flex:1}
.wp .wp-tag-item{display:grid;grid-template-columns:minmax(64px,.65fr) minmax(80px,1fr) auto;align-items:center;gap:8px;border-bottom:1px solid var(--wp-line);padding:3px 0;overflow-wrap:anywhere}
.wp .wp-tag-item input{min-height:32px!important;padding:4px 9px!important}
.wp .wp-tag-item:last-child{border-bottom-color:transparent}
.wp .wp-tag-panel{border-color:color-mix(in srgb,var(--wp-line) 75%,transparent)}
.wp .wp-rich-surface{min-height:112px;max-height:380px;overflow:auto;overflow-wrap:anywhere;padding:12px 15px;outline-offset:-2px;line-height:1.5}
.wp .wp-rich-toolbar{display:flex;flex-wrap:wrap;gap:3px;align-items:center;border-top:1px solid var(--wp-line);padding:6px 10px}
.wp .wp-rich-toolbar button{background:transparent;min-height:30px;min-width:30px;padding:0 7px}
.wp .wp-rich-toolbar button[aria-pressed=true]{background:var(--wp-picked)}
.wp .rich-preset-field{background:var(--wp-field);border-radius:12px;min-width:0;overflow:hidden}
.wp .wp-rich-link{padding:6px 10px 10px;min-width:0}
.wp .wp-rich-surface p,.wp .wp-rich-surface li,.wp .wp-rich-surface blockquote{margin:.25em 0}
.wp .wp-rich-surface a{color:var(--nya-accent-text,#547a09);text-decoration:underline}
.wp-inline-editor{background:var(--wp-main);border:1px solid var(--wp-line);border-radius:20px;overflow:hidden}
.wp-inline-editor .wp-top h2{text-align:start}
.wp-dialog:has(.wp-grid[data-single=true]){width:min(880px,calc(100vw - 48px))}
.wp .wp-quick-heading{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:0 0 6px}
.wp-inline-shell{inline-size:fit-content;max-inline-size:100%}
@media(max-width:700px){
 dialog.wp-dialog,dialog.wp-dialog:has(.wp-grid[data-single=true]){width:calc(100vw - 20px);max-height:calc(100dvh - 20px);border-radius:18px}
 .wp-dialog .wp-grid{grid-template-columns:minmax(0,1fr);gap:18px;padding:12px 14px 22px}
 .wp-dialog .wp-content{border-radius:24px}
 .wp-dialog .wp-top{min-height:54px;padding:8px 10px;gap:5px;grid-template-columns:31px minmax(0,1fr) auto}
 .wp-dialog .wp-top-actions{gap:4px}.wp-dialog .wp-top-actions button.wp-action{padding-inline:5px}.wp-dialog .wp-top-actions button.wp-primary{min-block-size:34px;padding-inline:8px}

 .wp .wp-workspace-padding{padding:12px}
}
.wp-settings-editor{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--wp-main);overflow:hidden}
.wp-settings-editor .wp-scroll{flex:1}
.wp-dialog.wp-settings-editor:has(.wp-grid[data-single=true]){width:auto}
.wp-dialog.wp-settings-editor button.wp-settings-back{justify-self:start;min-width:max-content;white-space:nowrap}
@media(max-width:700px){
 .wp-dialog.wp-settings-editor button.wp-settings-back{padding-inline:6px}
 .wp-settings-editor .wp-settings-back svg{width:14px;height:14px;flex:none}
}
.wp-dialog[data-work-preset-editor]:not([data-work-preset-editor=global]) .wp-top:has(>button[hidden]){grid-template-columns:minmax(0,1fr) auto}
/* Size against the editor, including when embedded in a narrow settings pane. */
.wp-dialog[data-work-preset-editor]{container:work-editor / inline-size}
.wp-dialog[data-work-preset-editor] .wp-top{grid-template-columns:auto minmax(11em,1fr) auto;max-block-size:42dvh;overflow:auto}
.wp-dialog[data-work-preset-editor=global] .wp-top{grid-template-columns:auto minmax(12rem,16rem) minmax(11em,1fr) minmax(min-content,max-content)}
.wp-dialog[data-work-preset-editor] .wp-top h2{text-wrap:balance}
.wp-dialog[data-work-preset-editor] .wp-top-actions{max-inline-size:100%}
.wp-dialog[data-work-preset-editor] .wp-top-actions button.wp-action{white-space:normal;overflow-wrap:anywhere;max-inline-size:100%}
.wp-dialog[data-work-preset-editor] .wp-top-resource{min-width:0;width:100%}
@container work-editor (max-width:62rem){
 .wp-dialog[data-work-preset-editor=global] .wp-top{grid-template-columns:minmax(12rem,1fr) minmax(0,1.5fr);gap:8px}
 .wp-dialog[data-work-preset-editor=global] .wp-top h2{grid-column:2;grid-row:1;text-align:start}
 .wp-dialog[data-work-preset-editor=global] .wp-top-resource{grid-column:1;grid-row:2}
 .wp-dialog[data-work-preset-editor=global] .wp-top-actions{grid-column:2;grid-row:2}
 .wp-dialog[data-work-preset-editor] .wp-grid:not([data-single=true]){grid-template-columns:minmax(0,1fr);gap:18px}
}
@container work-editor (max-width:44rem){
 .wp-dialog[data-work-preset-editor] .wp-top{grid-template-columns:auto minmax(0,1fr);padding:8px 10px;gap:6px}
 .wp-dialog[data-work-preset-editor] .wp-top h2{grid-column:2;grid-row:1;text-align:start}
 .wp-dialog[data-work-preset-editor] .wp-top-resource{grid-column:1/-1;grid-row:2}
 .wp-dialog[data-work-preset-editor] .wp-top-actions{grid-column:1/-1;grid-row:auto;gap:4px}
 .wp-dialog[data-work-preset-editor] .wp-top-actions button.wp-action{padding-inline:6px}
 .wp-dialog[data-work-preset-editor] .wp-top:has(>button[hidden]) h2{grid-column:1/-1}
 .wp-dialog[data-work-preset-editor] .wp-top button.wp-settings-back{min-width:0;max-width:43cqi;white-space:normal;overflow-wrap:anywhere}
}
`;
