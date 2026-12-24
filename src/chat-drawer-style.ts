import {foreignTranslation} from './locale/isolation';
import {bellCSS,chatScrollCSS} from './chat-list-style';
export const drawerCSS=`
:host{
 --drawer-surface:#fff;--drawer-text:#252431;--drawer-muted:#605c70;
 --drawer-field:color-mix(in srgb,var(--drawer-text) 8%,var(--drawer-surface));
 --drawer-line:color-mix(in srgb,var(--drawer-text) 11%,transparent);
 --drawer-hover:color-mix(in srgb,var(--drawer-text) 7%,transparent);
 --drawer-pressed:color-mix(in srgb,var(--drawer-text) 14%,transparent);
 --drawer-focus:var(--nya-accent-text);--drawer-selected:var(--drawer-text);--drawer-selected-text:var(--drawer-surface);
 --drawer-default-shadow:0 8px 30px #1614242b;--chat-meta:var(--drawer-muted);--chat-scroll-track:transparent;
 position:fixed;z-index:1100;inset:var(--drawer-top,64px) 12px 12px auto;display:block;background:none!important;box-shadow:none!important;border:0!important;border-radius:24px;
 inline-size:min(440px,calc(100vw - 24px));color-scheme:light;color:var(--drawer-text);container-type:normal;
}
:host([data-dark]){
 --drawer-surface:#252531;--drawer-text:#faf9ff;--drawer-muted:#b1aeba;
 --drawer-default-shadow:0 8px 34px #0c0b12a0;
 color-scheme:dark;
}
:host([hidden]),.drawer [hidden]{display:none!important}
.drawer{position:relative;height:100%;display:flex;flex-direction:column;min-height:0;overflow:clip;border-radius:inherit;isolation:isolate;background:var(--drawer-surface);color:var(--drawer-text);box-shadow:var(--drawer-nativeShadow,var(--drawer-default-shadow));animation:drawer-in 180ms ease-out both}
@keyframes drawer-in{from{opacity:0;translate:12px 0}to{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:reduce){.drawer{animation:none}}
.drawer button{font:inherit;color:inherit;background:transparent;border:0;box-shadow:none;cursor:pointer;margin:0}
.drawer button:hover,.drawer button[aria-expanded=true]{background:var(--drawer-hover)}
.drawer button:active{background:var(--drawer-pressed)}
.drawer button:focus-visible{outline:2px solid var(--drawer-focus);outline-offset:-2px}
.drawer button:disabled{opacity:.65;cursor:wait}
.drawer .nya-chat-icon{display:inline-grid;place-items:center;inline-size:32px;block-size:32px;padding:0;border-radius:50%;flex:none}
.drawer svg{width:16px;height:16px}
.drawer-header{display:flex;align-items:center;gap:8px;padding:14px 20px 10px;background:inherit;border-start-start-radius:inherit;border-start-end-radius:inherit}
.drawer .drawer-close{background:transparent;outline-offset:-3px}
.drawer .drawer-close:hover{background:var(--drawer-hover)}
.drawer-header h2{flex:1;min-width:0;font-size:20px;font-weight:600;line-height:1.25;margin:0}
.drawer .drawer-hold{display:flex;align-items:center;gap:7px;padding:6px;border-radius:9px;font-size:12px;white-space:nowrap}
.drawer-search{display:flex;align-items:center;gap:4px;height:40px;flex:none;padding:0 4px 0 13px;margin:0 20px 10px;border-radius:999px;background:var(--drawer-field)}
.drawer-search:focus-within{outline:1px solid var(--drawer-focus);outline-offset:1px}
.drawer-search-icon{color:var(--drawer-muted)}
.drawer-search input{min-width:0;flex:1;height:100%;font:inherit;font-size:13px;color:inherit;background:transparent;border:0;outline:0;padding:4px 6px}
.drawer-search input::placeholder{color:var(--drawer-muted)}
.drawer-filters,.drawer-filter-items{display:flex;align-items:center;gap:6px;min-width:0}
.drawer-filters{padding:0 20px 8px}
.drawer-filter-items{overflow-x:auto;scrollbar-width:none}
.drawer-filter-items button{height:32px;min-height:32px;padding:0 9px;white-space:nowrap;border-radius:999px;font-size:12px;color:var(--drawer-muted);border:1px solid var(--drawer-line)}
.drawer-filter-items button[aria-pressed=true]{background:var(--drawer-selected);color:var(--drawer-selected-text);border-color:transparent;font-weight:600}
.drawer-filters>.nya-chat-icon{border:1px solid var(--drawer-line)}
.drawer-help,.drawer-notice{margin:0;padding:5px 20px 10px;color:var(--drawer-muted);font-size:13px}
.drawer-scroll{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;margin-inline-end:4px;margin-block-end:8px}
.drawer-rows{list-style:none;padding:0 7px 0 12px;margin:0}
.conversation{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 28px;min-width:0;padding:0 8px;border-radius:12px;align-items:center}
.conversation+.conversation::before{content:'';position:absolute;inset:0 8px auto 58px;border-block-start:1px solid var(--drawer-line);pointer-events:none}
.conversation:not([data-selected]):is(:hover,:focus-within,:has(.conversation-more[aria-expanded=true])){background:var(--theme-GRAY-LIGHTER,var(--drawer-hover))}
.conversation[data-selected]{background:var(--theme-GRAY-LIGHT,var(--drawer-pressed))}
.conversation[data-pinned]+.conversation:not([data-pinned])::before{inset-inline-start:8px;border-color:color-mix(in srgb,var(--drawer-text) 19%,transparent)}
.conversation:is(:hover,:focus-within,[data-selected],:has(.conversation-more[aria-expanded=true]))::before,
.conversation:is(:hover,:focus-within,[data-selected],:has(.conversation-more[aria-expanded=true]))+.conversation::before{visibility:hidden}
.drawer .conversation-open{display:grid;grid-template-columns:40px minmax(0,1fr);align-items:center;gap:10px;min-width:0;padding:10px 0;border-radius:12px;text-align:start;background:transparent}
.drawer .conversation-open:is(:hover,:active,:focus-visible),
.drawer .conversation-more:not(:hover,:active){background:transparent}
.drawer .conversation>.nya-chat-icon{inline-size:28px;block-size:28px;min-height:28px}
.conversation>.conversation-more{opacity:0}
.conversation:is(:hover,:focus-within)>.conversation-more,.conversation-more[aria-expanded=true]{opacity:1}
@media(hover:none),(pointer:coarse){.conversation>.conversation-more{opacity:1}}
.avatar{position:relative;display:grid;place-items:center;inline-size:40px;block-size:40px;border-radius:50%;overflow:visible;background:var(--drawer-field);font-weight:600}
.avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit}
[data-unread] .avatar::after{content:'';box-sizing:content-box;position:absolute;inset:2px 2px auto auto;border:2px solid var(--drawer-surface);background:var(--nya-accent-text);width:9px;height:9px;border-radius:50%;pointer-events:none}
.conversation-info{display:grid;gap:4px;min-width:0;padding-inline-end:5px}
.name-time{display:grid;grid-template-columns:minmax(0,1fr) fit-content(44%);gap:4px;align-items:center}
.conversation-timing{display:flex;align-items:center;justify-content:flex-end;gap:3px;min-width:0}
.conversation-pin{display:inline-flex;flex:none;color:var(--drawer-muted)}
.conversation-pin svg{width:12px;height:12px}
.identity{display:flex;gap:5px;align-items:baseline;min-width:0;overflow:hidden}
.name,.handle{display:block;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.name{flex:0 1 auto;max-inline-size:100%;font-size:14px;font-weight:600;line-height:20px}
.handle{flex:0 1 auto;min-inline-size:min(3em,35%);font-size:12px;font-weight:400}
time{min-inline-size:0}.time-placeholder,time{white-space:nowrap;text-align:end;font-size:12px;font-weight:400;overflow:hidden;text-overflow:ellipsis}
.handle,time,.drawer-state,.drawer-local small,.nya-chat-search-status{color:var(--drawer-muted)}
.preview{display:block;overflow:visible;overflow-wrap:anywhere;white-space:pre-wrap;font-size:13px;font-weight:400;line-height:18px;color:var(--drawer-text);min-height:18px}
.preview ::slotted([data-nya-drawer-message]){overflow:visible;overflow-wrap:anywhere;white-space:pre-wrap}
.preview ::slotted(:is(${foreignTranslation})){display:block}
${bellCSS('.preview[data-nya-system-preview]')}
${chatScrollCSS('.drawer-scroll')}
.preview-icon{display:inline-block;vertical-align:-3px;margin-inline-end:4px;color:var(--drawer-muted)}
.drawer-state,.drawer-local{padding:8px 14px;font-size:12px}
.drawer-state:empty,.drawer-local:empty{display:none}
.drawer-sentinel{height:1px}
.drawer-skeleton .avatar,.drawer-skeleton :is(.name,.handle,.time-placeholder,.preview,.skeleton-command){background:var(--drawer-field);border-radius:8px;display:block}
.drawer-skeleton .avatar{border-radius:50%}
.drawer-skeleton .name{height:12px;width:35%}
.drawer-skeleton .handle{height:10px;width:24%}
.drawer-skeleton .time-placeholder{height:10px;width:34px;justify-self:end}
.drawer-skeleton .preview{height:12px;min-height:12px;width:72%}
.drawer-skeleton .skeleton-command{height:14px;width:14px;justify-self:center}
.drawer .nya-chat-menu{position:fixed;inset:auto;margin:0;padding:5px;max-width:calc(100vw - 16px);max-height:min(60dvh,320px);min-width:155px;overflow:auto;border:1px solid var(--drawer-line);border-radius:12px;background:var(--drawer-surface);color:var(--drawer-text);box-shadow:var(--drawer-default-shadow)}
.drawer .nya-chat-menu-item{display:flex;align-items:center;gap:9px;min-height:34px;width:100%;text-align:start;white-space:normal;border-radius:7px;padding:5px 8px}
.drawer .nya-chat-menu-item[aria-checked=true]::after{content:'✓';margin-inline-start:auto}
.drawer-confirm{box-sizing:border-box;width:min(408px,calc(100vw - 24px));border:1px solid var(--drawer-line);border-radius:20px;padding:24px;background:var(--drawer-surface);color:var(--drawer-text);box-shadow:var(--drawer-default-shadow)}
.drawer-confirm::backdrop{background:#0008}
.drawer-confirm h3{margin:0;font-size:20px}
.drawer-confirm p{margin:10px 0 20px;color:var(--drawer-muted);line-height:1.5}
.drawer-confirm-actions{display:flex;justify-content:flex-end;gap:8px}
.drawer .drawer-confirm-actions button{border-radius:999px;background:var(--drawer-field);padding:8px 16px}
.drawer .drawer-confirm-actions button:last-child{background:var(--drawer-selected);color:var(--drawer-selected-text)}
.drawer .drawer-confirm-actions button:hover{opacity:.85}
.drawer-state .nya-chat-menu-item{width:auto}
.drawer-local .nya-chat-search-results{display:grid}
.drawer-local .nya-chat-search-results button{width:100%;display:block;text-align:start;border-radius:7px;padding:7px;overflow-wrap:anywhere}
.drawer-local small{display:block}
@media(max-width:400px){.drawer-header{padding-inline:14px}.drawer-search{margin-inline:14px}.drawer-filters{padding-inline:14px}.drawer-filter-items button{padding-inline:7px}.name-time{grid-template-columns:minmax(0,1fr) fit-content(46%)}}
`;
