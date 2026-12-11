import {nativeAccent} from './native-accent';

/** The two native React children stay exactly where React put them. Grid reserves
 * space for our sibling without moving a native node or taking over scrolling. */
export const chatAiLayoutCSS = String.raw`
[data-nya-chat-ai-layout] {display:grid!important;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;min-height:0;}
[data-nya-chat-ai-layout]>[data-nya-chat-ai-main],[data-nya-chat-ai-layout]>[data-nya-chat-ai-native-aside]{grid-area:1/1;min-width:0;min-height:0;width:100%!important;box-sizing:border-box!important}
[data-nya-chat-ai-layout]>[data-nya-chat-ai-dock]{grid-area:2/1;min-width:0;min-height:0;align-self:end}
[data-nya-chat-ai-layout=side]{grid-template-columns:minmax(0,1fr) minmax(0,var(--nya-chat-ai-rail,300px))}
[data-nya-chat-ai-layout=side]>[data-nya-chat-ai-main]{grid-area:1/1/3/2}
[data-nya-chat-ai-layout=side]>[data-nya-chat-ai-native-aside]{grid-area:1/2}
[data-nya-chat-ai-layout=side]>[data-nya-chat-ai-dock]{grid-area:2/2}
[data-nya-chat-ai-layout=compact]{grid-template-columns:minmax(0,1fr) minmax(0,min(300px,44%))}
[data-nya-chat-ai-layout=compact]>[data-nya-chat-ai-native-aside]{grid-area:1/2}
[data-nya-chat-ai-layout=compact]>[data-nya-chat-ai-dock]{grid-area:2/1/3/3}
[data-nya-chat-ai-quote]{display:inline-grid;flex:none;align-self:center;place-items:center;box-sizing:border-box!important;color:#4e7111!important;width:var(--nya-quote-width,26px);height:var(--nya-quote-height,26px);margin:0;padding:0;border:0;border-radius:6px;background:transparent!important;box-shadow:none!important;cursor:pointer;}
:is(html[data-theme=dark],.str-chat__theme-dark) [data-nya-chat-ai-quote]{color:#a3ce5b!important}
[data-nya-chat-ai-quote] svg{display:block;width:var(--nya-quote-icon,16px);height:var(--nya-quote-icon,16px);pointer-events:none}
[data-nya-chat-ai-quote]:is(:hover,[aria-pressed=true]){filter:brightness(1.16)}
[data-nya-chat-ai-quote]:active{filter:brightness(.88)}
[data-nya-chat-ai-quote]:focus-visible{outline:2px solid currentColor;outline-offset:1px}

`;

export const chatAiDockCSS = `
:host{display:block;color:var(--theme-BLACK,#21212a);background:var(--theme-WHITE,#fbfafc);font-family:inherit;}
:host-context(.str-chat__theme-dark),:host-context(html[data-theme=dark]){color:var(--theme-BLACK,#e9e7f0);background:var(--theme-WHITE,#242430)}
*{box-sizing:border-box}
[hidden]{display:none!important}
.dock{--pad:10px;--line:color-mix(in srgb,currentColor 13%,transparent);--dim:color-mix(in srgb,currentColor 74%,transparent);--green:#4e7111;border-block-start:1px solid var(--line);font-size:13px;line-height:1.48;}
:host-context(.str-chat__theme-dark) .dock,:host-context(html[data-theme=dark]) .dock{--green:#a3ce5b}
.dock.open{height:clamp(106px,var(--chat-ai-height,414px),var(--chat-ai-max-height,56dvh));display:flex;flex-direction:column}
.dock.open[data-empty]{height:clamp(106px,var(--chat-ai-height,262px),var(--chat-ai-max-height,56dvh))}
.bar{position:relative;display:flex;align-items:center;gap:3px;padding:3px var(--pad);min-height:41px;flex:none}
.open .bar{border-block-end:1px solid var(--line)}
button,textarea{font:inherit;color:inherit;box-sizing:border-box}
button{min-width:0;padding:0;border:0;border-radius:7px;background:transparent;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
button:enabled:hover{background:color-mix(in srgb,currentColor 9%,transparent)}
button:enabled:active{background:color-mix(in srgb,currentColor 15%,transparent)}
button:disabled{opacity:.39;cursor:default}
:where(button,textarea,.sizer,.transcript):focus-visible{outline:2px solid currentColor;outline-offset:1px}
.icon{width:28px;height:28px;flex:none;display:inline-grid;place-items:center}
.icon.small{width:24px;height:24px}
.fold{flex:1;justify-content:flex-start;gap:7px;padding:4px 5px;min-height:32px;font-weight:700;text-align:start}
.fold :is(.chevron,span:has(>svg)){display:grid;place-items:center}
.fold .caption{overflow-wrap:anywhere}
.fold .chevron{margin-inline-start:auto;margin-inline-end:3px}
.flip svg{transform:scaleX(-1)}
.open .chevron svg{transform:rotate(180deg)}
.sizer{position:absolute;inset:-3px 0 auto;height:7px;cursor:ns-resize;touch-action:none;z-index:1}
.sizer::after{content:'';position:absolute;inset:1px calc(50% - 14px) auto;height:2px;border-radius:1px;background:color-mix(in srgb,currentColor 28%,transparent)}
.guts{flex:1;display:flex;flex-direction:column;min-height:0;min-width:0}
.transcript{min-height:0;min-width:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;flex:1;padding:9px var(--pad);display:flex;flex-direction:column;gap:11px;}
.turn{min-width:0;display:flex;flex-direction:column;align-items:stretch;gap:7px}
.question,.ai{max-width:96%;min-width:0;border-radius:9px;padding:6px 8px;display:flex;flex-direction:column;gap:5px}
.question{align-self:flex-end;background:color-mix(in srgb,${nativeAccent.fill} 15%,transparent)}
.ai{align-self:flex-start;background:color-mix(in srgb,currentColor 6%,transparent)}
.bubble-text{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.answer-text,.reply-text{user-select:text}
.subtle{color:var(--dim);font-size:11px;}
.empty{margin:4px 2px;max-width:28ch}
.reply{min-width:0}
.reply-caption{display:block;font-weight:600;margin-block-end:3px}
.answer-text+.reply{border-block-start:1px solid var(--line);padding-block-start:5px;}
.back{display:flex;align-items:center;justify-content:space-between;border-block-start:1px solid var(--line);margin-block-start:5px;min-height:24px;gap:3px}
.back-text{margin:0;padding:4px 0 0;color:var(--dim);font-size:12px;white-space:pre-wrap;overflow-wrap:anywhere;min-width:0}
.turn-status{margin:0 2px}
.bubble-tools{display:flex;justify-content:space-between;align-items:center;gap:3px;padding-top:2px}
.tool-left{display:flex;align-items:center;gap:1px;flex-wrap:wrap}
.bubble-tools .icon{margin:0;}
button.plane{color:var(--green);background:transparent;border:0;}
button.plane:enabled:hover{background:color-mix(in srgb,currentColor 10%,transparent);}
button.plane:enabled:active{background:color-mix(in srgb,currentColor 17%,transparent);}
.fill-reply{margin-inline-start:auto!important}
.footer{min-width:0;display:flex;flex-direction:column;flex:none;padding:6px var(--pad) 7px;gap:4px;border-block-start:1px solid var(--line);}
.prompt{display:flex;min-width:0;gap:5px;align-items:flex-end;padding:4px 4px 4px 6px;border-radius:10px;border:1px solid color-mix(in srgb,currentColor 20%,transparent);background:color-mix(in srgb,currentColor 4%,transparent);}
button.submit{border-radius:50%;background:var(--submit-surface,${nativeAccent.fill});color:${nativeAccent.ink}}
button.submit:enabled:hover{background:${nativeAccent.neon}}
button.submit:enabled:active{background:${nativeAccent.vivid}}
button.submit:disabled{opacity:.42}

.prompt:focus-within{border-color:var(--green)}
.prompt textarea{min-width:0;min-height:39px;padding:3px 2px;flex:1;resize:none;display:block;border:0;background:transparent;outline:none;}
.prompt textarea:focus-visible{outline:none}
.prompt textarea::placeholder{color:color-mix(in srgb,currentColor 62%,transparent)}
.status{margin:0 1px;font-size:11px;overflow-wrap:anywhere;}
.status:empty{display:none}
.pending-quotes{display:grid;gap:3px;max-height:min(106px,18dvh);overflow:auto;overscroll-behavior:contain}
.quote{margin:0;min-width:0;padding:3px 3px 3px 6px;border-inline-start:2px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:4px;background:color-mix(in srgb,currentColor 5%,transparent);display:flex;align-items:flex-start;gap:3px}
.quote-text{min-width:0;flex:1;display:block;white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px;max-height:3.1em;overflow:auto;overscroll-behavior:contain}
.choices{background:color-mix(in srgb,currentColor 6%,transparent);padding:5px 6px;border-radius:7px}
.choices p{margin:0 0 3px;font-size:12px;}
.actions{display:flex;justify-content:flex-end;align-items:center;gap:4px;flex-wrap:wrap}
.text-action{min-height:27px;padding:3px 7px;}
.choice-append,.choice-new{color:var(--green);font-weight:650}
`;

