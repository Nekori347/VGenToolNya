import {nativeAccent} from './native-accent';
export const chatCSS = `
/* Keep native action hints above the message that owns them, its reactions,
   and adjacent messages without changing native hover/focus or tooltip visuals. */
:is(.str-chat__message,.str-chat__message-simple):has(.str-chat__message-options :is(button:hover,button:focus-visible,[role="tooltip"]:hover)){z-index:5}
.str-chat__message-options:has(:is(button:hover,button:focus-visible)){z-index:6!important}
.str-chat__message-options :is([role="tooltip"],[class*="Tooltip__"]):not(:has(button)){z-index:7!important}
.str-chat__message-options > :has(> button:is(:hover,:focus-visible)){z-index:7!important}

.str-chat__message-bubble:has(>.vgen-nya-read-marker){position:relative!important;overflow:visible!important}
.vgen-nya-read-marker{position:absolute;right:-8px;z-index:2;width:20px;height:20px;padding:0;border:0;border-radius:50%;background:transparent;color:color-mix(in srgb,${nativeAccent.vivid} 43%,var(--theme-BLACK,${nativeAccent.ink}));font:bold 16px/20px system-ui;cursor:pointer}
.vgen-nya-read-marker[data-direction="incoming"]{bottom:-8px}
.vgen-nya-read-marker[data-direction="incoming"][data-status="read"]{bottom:-5px}
.vgen-nya-read-marker[data-direction="outgoing"]{top:-8px}
.vgen-nya-read-marker[data-status="unread"]{color:var(--theme-RED_DARK,#ec526b)}
/* Only the actual click-to-read marker, never a drawer/avatar or native notification dot. */
.vgen-nya-read-marker:is([data-status="unread"],[data-status="pending"]){font-size:0;line-height:0}
.vgen-nya-read-marker:is([data-status="unread"],[data-status="pending"])::before{content:'';position:absolute;inset:50% auto auto 50%;transform:translate(-50%,-50%);width:10px;height:10px;border-radius:50%;background:currentColor;pointer-events:none}
.vgen-nya-read-marker[data-status="unread"]:enabled{background:color-mix(in srgb,currentColor 11%,transparent)}
.vgen-nya-read-marker[data-status="unread"]:enabled:hover{background:color-mix(in srgb,currentColor 22%,transparent)}
.vgen-nya-read-marker[data-status="unread"]:enabled:active{background:color-mix(in srgb,currentColor 34%,transparent)}
.vgen-nya-read-marker[data-status="unread"]:enabled:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.vgen-nya-read-marker[data-status="pending"]{opacity:.65;cursor:wait}
.vgen-nya-read-marker:disabled{cursor:default}
.vgen-nya-chat-meta{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem;font-size:.75rem;line-height:1.25;color:var(--theme-BLACK-LIGHTER,inherit)}
.vgen-nya-chat-meta:has(> :not(:empty)){min-block-size:1.125rem}
.vgen-nya-chat-meta>span:empty,.vgen-nya-chat-meta>time:empty{display:none}
.str-chat__message-bubble-group[data-vgen-nya-message-side="outgoing"]>.vgen-nya-chat-meta{justify-content:flex-end}
.vgen-nya-chat-time{white-space:nowrap}
[data-nya-native-time],[data-vgen-nya-managed-time] :is(.str-chat__message-simple-timestamp,[class*="ChatMessageTimestamp__Container"]),[data-vgen-nya-managed-read] :is([data-nya-native-seen],[class*="ChatMessageStatus__StatusText"]){display:none!important}

.nya-message-identity{display:flex;align-items:center;min-width:0;gap:.42rem}
.nya-message-identity{flex-wrap:wrap}
.nya-message-identity :is(span,time):empty{display:none}
[data-nya-chat-highlight]{outline:2px solid var(--theme-BLACK-LIGHTEST-1,currentColor);outline-offset:2px;border-radius:.5rem}
::highlight(nya-chat-match){background-color:color-mix(in srgb,currentColor 23%,transparent)}

.nya-chat-icon{display:inline-grid;place-items:center;flex:none;inline-size:32px;block-size:32px;padding:0;border:0;border-radius:8px;background:transparent;color:inherit;cursor:pointer}
.nya-chat-icon:is(:hover,:focus-visible){background:color-mix(in srgb,currentColor 11%,transparent)}
/* VGen renders .userInfo directly only when minimized; expanded uses its profile link. Keep the controls mounted. */
[class*="ChatModalHeader__Container"]:has(>.contentGroup:first-child>.userInfo):not(:has(>.contentGroup:first-child>.userInfoLinkContainer)) > .nya-session-search,
[class*="ChatModalHeader__Container"]:has(>.contentGroup:first-child>.userInfo):not(:has(>.contentGroup:first-child>.userInfoLinkContainer)) > .contentGroup:last-child > [data-nya-read-shortcut][data-chat-header]{display:none!important}
[class*="ChatModalHeader__Container"]:not(:has(>.contentGroup:first-child>.userInfo)):has(>.nya-session-search)>.contentGroup:first-child{min-width:0;max-width:42%;overflow:hidden}
[class*="ChatModalHeader__Container"]:not(:has(>.contentGroup:first-child>.userInfo)):has(>.nya-session-search)>.contentGroup:last-child{flex-shrink:0}
.nya-session-search{display:flex;align-items:center;box-sizing:border-box!important;gap:8px;flex:0 1 clamp(320px,32vw,400px);min-inline-size:0;block-size:36px;margin-inline:clamp(3px,1vw,12px);padding-inline:12px;border:1px solid transparent;border-radius:999px;background:var(--theme-BLACK-LIGHTEST-0,color-mix(in srgb,currentColor 9%,transparent));color:var(--theme-BLACK,inherit);font-size:14px;container-type:inline-size}
.nya-session-search:hover{background:var(--theme-BLACK-LIGHTEST-1,color-mix(in srgb,currentColor 12%,transparent))}
.nya-session-search:focus-within{border-color:var(--theme-BLACK-LIGHTER,currentColor)}
.nya-session-search input,.nya-session-search input:focus{appearance:none;border:0!important;outline:0!important;box-shadow:none!important;background:none!important;color:inherit;font:inherit;font-family:Satoshi,var(--nya-ui-font,sans-serif);font-weight:440;min-inline-size:0;flex:1;padding:0;line-height:normal}
.nya-session-search input::placeholder,.nya-session-search-count,.nya-session-search-icon{color:var(--theme-BLACK-LIGHTEST-2,inherit)}
.nya-session-search-icon{flex:none;width:16px;height:16px}
.nya-session-search input::-webkit-search-cancel-button{display:none}
.nya-session-search-count{white-space:nowrap;flex:none;font-size:11px;font-variant-numeric:tabular-nums}
.nya-session-search .nya-chat-icon{inline-size:20px;block-size:20px;border-radius:50%}
.nya-session-search .nya-chat-icon svg{inline-size:13px;block-size:13px}
.nya-session-search :is(.nya-chat-icon,.nya-session-search-count)[hidden]{display:none}
@container (width < 145px){.nya-session-search-icon{display:none}}
@container (width < 105px){.nya-session-search-count{font-size:10px}.nya-session-search .nya-chat-icon{inline-size:16px}}
.nya-chat-search-results button{font:inherit;color:inherit;background:transparent;border:0;border-radius:.375rem;padding:.25rem .45rem;cursor:pointer}
.nya-chat-search-results button:hover{background:color-mix(in srgb,currentColor 12%,transparent)}
.nya-chat-search-results{max-height:min(40vh,23rem);overflow:auto;overscroll-behavior:contain}
.nya-chat-search-results button{display:block;text-align:start;width:100%;overflow-wrap:anywhere;white-space:normal}
.nya-chat-search-results small{display:block;opacity:.8}
.nya-chat-search-status{font-size:.8rem;overflow-wrap:anywhere}

`;
