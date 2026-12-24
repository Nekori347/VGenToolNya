import {chatScrollCSS} from './chat-list-style';

export const clientManagerCSS='        .vgt-client-manager .vgt-dialog {\n            width: min(560px, calc(100vw - 28px));\n            max-height: min(720px, calc(100vh - 36px));\n            display: flex;\n            flex-direction: column;\n            border: 1px solid var(--vgt-border);\n            border-radius: 14px;\n            background: var(--vgt-bg);\n            box-shadow: 0 24px 80px rgba(0, 0, 0, 0.42);\n            overflow: hidden;\n        }\n\n        .vgt-client-manager .vgt-dialog-header,\n        .vgt-client-manager .vgt-dialog-footer {\n            display: flex;\n            align-items: center;\n            justify-content: space-between;\n            gap: 10px;\n            padding: 10px 12px;\n            border-bottom: 1px solid var(--vgt-border);\n            background: var(--vgt-soft);\n        }\n\n        .vgt-client-manager .vgt-dialog-footer {\n            border-top: 1px solid var(--vgt-border);\n            border-bottom: 0;\n        }\n\n        .vgt-client-manager h2 { margin: 0; font-size: 14px; }\n        .vgt-client-manager button,\n        .vgt-client-manager input { font: inherit; }\n        .vgt-client-manager button { cursor: pointer; }\n\n        .vgt-client-manager .vgt-close,\n        .vgt-client-manager .vgt-delete,\n        .vgt-client-manager .vgt-row-refresh {\n            border: 0;\n            border-radius: 7px;\n            color: var(--vgt-muted);\n            background: transparent;\n        }\n\n        .vgt-client-manager .vgt-close { width: 28px; height: 28px; font-size: 18px; }\n        .vgt-client-manager .vgt-close:hover { background: var(--vgt-soft); color: var(--vgt-text); }\n\n        .vgt-client-manager .vgt-dialog-body {\n            min-height: 0;\n            padding: 12px;\n            overflow-y: auto;\n        }\n\n        .vgt-client-manager .vgt-add-form {\n            display: grid;\n            grid-template-columns: minmax(0, 1fr) minmax(110px, .42fr) auto;\n            gap: 7px;\n            margin-bottom: 12px;\n        }\n\n        .vgt-client-manager input {\n            width: 100%;\n            height: 32px;\n            min-width: 0;\n            padding: 0 9px;\n            border: 1px solid var(--vgt-border);\n            border-radius: 8px;\n            outline: none;\n            color: var(--vgt-text);\n            background: var(--vgt-bg);\n        }\n\n        .vgt-client-manager input:focus {\n            border-color: var(--vgt-blue);\n            box-shadow: 0 0 0 2px color-mix(in srgb, var(--vgt-blue) 20%, transparent);\n        }\n\n        .vgt-client-manager .vgt-primary,\n        .vgt-client-manager .vgt-secondary {\n            min-height: 32px;\n            padding: 0 12px;\n            border: 1px solid var(--vgt-border);\n            border-radius: 8px;\n            color: var(--vgt-text);\n            background: var(--vgt-soft);\n            font-weight: 700;\n        }\n\n        .vgt-client-manager .vgt-primary {\n            border: 0;\n            color: #fff;\n            background: var(--nya-accent-gradient);\n        }\n\n        .vgt-client-manager .vgt-manage-list { display: grid; gap: 6px; }\n\n        .vgt-client-manager .vgt-manage-row {\n            display: grid;\n            grid-template-columns: 22px 34px minmax(0, 1fr) 30px 30px;\n            align-items: center;\n            gap: 7px;\n            padding: 6px;\n            border: 1px solid var(--vgt-border);\n            border-radius: 9px;\n            background: var(--vgt-soft);\n        }\n\n        .vgt-client-manager .vgt-manage-row.is-dragging { opacity: .45; }\n        .vgt-client-manager .vgt-drag {\n            border: 0;\n            color: var(--vgt-muted);\n            background: transparent;\n            cursor: grab;\n            font-size: 15px;\n            touch-action: none;\n        }\n        .vgt-client-manager .vgt-drag:active { cursor: grabbing; }\n\n        .vgt-client-manager .vgt-manage-avatar {\n            width: 34px;\n            height: 34px;\n            border: 1px solid var(--vgt-border);\n            border-radius: 8px;\n            object-fit: cover;\n            background: var(--vgt-bg);\n        }\n\n        .vgt-client-manager .vgt-note-wrap { min-width: 0; }\n        .vgt-client-manager .vgt-note-input { height: 29px; font-size: 11px; }\n        .vgt-client-manager .vgt-original-id {\n            margin: 2px 2px 0;\n            overflow: hidden;\n            color: var(--vgt-muted);\n            font-size: 9px;\n            text-overflow: ellipsis;\n            white-space: nowrap;\n        }\n\n        .vgt-client-manager .vgt-delete { width: 28px; height: 28px; font-size: 17px; }\n        .vgt-client-manager .vgt-delete:hover { color: var(--vgt-danger); background: color-mix(in srgb, var(--vgt-danger) 10%, transparent); }\n        .vgt-client-manager .vgt-row-refresh { width: 28px; height: 28px; font-size: 14px; }\n        .vgt-client-manager .vgt-row-refresh:hover { color: var(--vgt-green); background: color-mix(in srgb, var(--vgt-green) 10%, transparent); }\n\n        .vgt-client-manager .vgt-settings {\n            display: grid;\n            gap: 8px;\n            margin-top: 12px;\n            padding-top: 12px;\n            border-top: 1px solid var(--vgt-border);\n        }\n\n        .vgt-client-manager .vgt-setting {\n            display: grid;\n            grid-template-columns: auto minmax(130px, 1fr) 48px;\n            align-items: center;\n            gap: 10px;\n            color: var(--vgt-muted);\n        }\n\n        .vgt-client-manager .vgt-height-range,\n        .vgt-client-manager .vgt-row-height-range { height: auto; padding: 0; accent-color: var(--vgt-green); }\n        .vgt-client-manager .vgt-height-value,\n        .vgt-client-manager .vgt-row-height-value { text-align: right; }\n        .vgt-client-manager .vgt-empty-manage { padding: 16px; color: var(--vgt-muted); text-align: center; }\n\n        @media (max-width: 600px) {\n            .vgt-client-manager .vgt-add-form { grid-template-columns: 1fr; }\n        }\n\n        #${TOAST_ID} {\n            position: fixed;\n            right: 22px;\n            bottom: 22px;\n            z-index: 2147483646;\n            max-width: min(360px, calc(100vw - 32px));\n            padding: 10px 13px;\n            border: 1px solid rgba(255, 255, 255, 0.14);\n            border-radius: 10px;\n            color: #f6f8fb;\n            background: #30313f;\n            box-shadow: 0 12px 34px rgba(0, 0, 0, 0.32);\n            font: 12px/1.45 system-ui, sans-serif;\n            opacity: 0;\n            transform: translateY(8px);\n            transition: opacity 160ms ease, transform 160ms ease;\n            pointer-events: none;\n        }\n\n        #${TOAST_ID}.is-visible {\n            opacity: 1;\n            transform: translateY(0);\n        }\n\n        @media (max-width: 1023px) {\n            #${PANEL_ID} {\n                display: none !important;\n            }\n        }\n\n        [class*="DesktopSidebar__Sidebar"][data-collapsed="true"] #${PANEL_ID} {\n            display: none !important;\n        }\n\n        #${PANEL_ID} [class*="immersive-translate"],\n        #${PANEL_ID} .immersive-translate-target-wrapper {\n            display: none !important;\n        }\n    \n.vgt-client-manager{--vgt-bg:var(--card);--vgt-text:var(--fg);--vgt-muted:var(--muted);--vgt-border:var(--line);--vgt-soft:var(--soft);--vgt-accent:var(--nya-accent-text);--vgt-green:var(--nya-accent-text)}.vgt-client-manager .vgt-dialog-body{padding:12px}.vgt-client-manager .vgt-add-form input{min-width:0}.vgt-client-manager svg{width:15px;height:15px}.vgt-client-manager .vgt-row-actions{display:flex;gap:4px;align-items:center}.vgt-client-manager .vgt-row-actions button{padding:4px;min-height:26px}.vgt-client-manager input.vgt-note-input{margin:0;width:100%}\n'+'\n.vgt-client-manager .vgt-manage-row{grid-template-columns:22px 34px minmax(0,1fr) auto}.vgt-client-manager .vgt-row-actions{grid-column:4}.vgt-client-manager{--vgt-blue:var(--nya-accent-text);--vgt-danger:#c64f60}@media(max-width:600px){.vgt-client-manager .vgt-manage-row{grid-template-columns:22px 34px minmax(0,1fr)}.vgt-client-manager .vgt-row-actions{grid-column:3}}';

export const clientActionCSS=`.vgt-client-manager .vgt-row-actions .nya-labeled-action{display:inline-flex;align-items:center;gap:4px;width:auto;white-space:nowrap;padding:4px 6px}`;

export const clientPanelActionsCSS=`
.vgt-panel .vgt-icon-button:focus-visible{outline:2px solid var(--nya-accent-text);outline-offset:-2px}
.vgt-panel .vgt-refresh[aria-busy=true] svg{animation:nya-client-refresh .85s linear infinite}
@keyframes nya-client-refresh{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.vgt-panel .vgt-refresh[aria-busy=true] svg{animation:none}}
.vgt-access-menu,.vgt-quick-add{max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);overflow:auto}
.vgt-panel .vgt-access-menu button{display:flex;align-items:center;gap:8px;min-height:32px;width:100%;text-align:start}
.vgt-access-menu button svg{width:16px;height:16px}
.vgt-panel .vgt-quick-add{box-sizing:border-box;width:min(304px,calc(100vw - 16px));padding:14px}
.vgt-quick-add h3{margin:0 0 10px;font-size:14px}
.vgt-quick-add input{box-sizing:border-box;width:100%;min-height:34px}
.vgt-quick-add input[aria-invalid=true]{border-color:var(--vgt-danger)}
.vgt-quick-add p{margin:6px 0 0;color:var(--vgt-danger);font-size:12px}
.vgt-quick-actions{display:flex;justify-content:flex-end;gap:6px;margin-top:10px}
.vgt-quick-actions button{min-height:30px}
.vgt-quick-actions button[type=submit]{background:var(--fg);color:var(--bg)}
`;

export const clientSidebarCSS=`
[class*="CreatorSidebar__Container"]:has(> [data-nya-clients]){overflow-y:auto}
[class*="CreatorSidebar__Container"]:has(> [data-nya-clients]) > .sidebarLinks{min-height:96px;flex-shrink:1;overflow-y:auto}
[class*="CreatorSidebar__Container"]:has(> [data-nya-clients]) > :is(.upper,[class*="CreatorSidebar__SidebarFooter"]){flex-shrink:0}
[class*="CreatorSidebar__Container"] > [data-nya-clients]{flex:0 0 auto;min-height:0}
`;

export const clientPanelLayoutCSS=`
:host{display:block;min-width:0}
.vgt-panel,.vgt-panel[data-theme=dark]{
 --vgt-text:var(--theme-BLACK,var(--fg));
 --vgt-muted:var(--theme-BLACK-LIGHTER,var(--muted));
 --nya-cover-tint:var(--theme-WHITE,var(--bg));
 --nya-sidebar-surface:var(--theme-BLACK-LIGHTEST-0,var(--soft));
 --nya-sidebar-hover:var(--theme-BLACK-LIGHTEST-1,var(--hover));
 display:block;height:auto;min-height:0;margin:2px 8px;background:transparent;overflow:visible
}
.vgt-panel .vgt-shell,.vgt-panel[data-collapsed=true] .vgt-shell{
 display:block;height:auto;min-height:0;border:0;background:transparent;overflow:visible
}
.vgt-panel .vgt-header{
 box-sizing:border-box;min-height:20px;height:20px;flex:none;
 padding:1px 0;border:0;background:transparent
}
.vgt-panel .vgt-title{font-size:12px;line-height:16px}
.vgt-panel .vgt-title > span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vgt-panel .vgt-header-actions{gap:4px}
.vgt-panel .vgt-header-actions .vgt-icon-button{
 box-sizing:border-box;width:18px;min-width:18px;height:18px;min-height:18px;
 flex:0 0 18px;padding:0;border:0;line-height:1;color:inherit
}
.vgt-panel .vgt-header-actions .vgt-icon-button svg{width:12px;height:12px}
.vgt-panel .vgt-icon-button:is(:hover,:focus-visible){background:var(--nya-sidebar-surface)}
.vgt-panel .vgt-icon-button:active{background:var(--nya-sidebar-hover)}
.vgt-panel .vgt-list{
 display:flex;flex-direction:column;gap:4px;padding:0 2px;margin:0;
 max-height:min(var(--nya-clients-list-max),var(--nya-sidebar-list-space,100dvh));
 min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior-y:contain;scrollbar-gutter:stable
}
.vgt-panel .vgt-row{
 flex:none;height:max(46px,var(--vgt-row-height));min-height:0;margin:0;border:0;border-radius:10px;
 background-color:var(--nya-sidebar-surface);background-clip:padding-box;overflow:hidden
}
.vgt-panel .vgt-row::before{content:none}
.vgt-panel .vgt-row[data-cover]{
 --vgt-cover-state:transparent;
 background-image:linear-gradient(90deg,color-mix(in srgb,var(--nya-cover-tint) 64%,transparent),color-mix(in srgb,var(--nya-cover-tint) 89%,transparent) 34%),
  linear-gradient(var(--vgt-cover-state),var(--vgt-cover-state)),var(--vgt-cover-image)
}
.vgt-panel .vgt-row:is(:hover,:focus-within){background-color:var(--nya-sidebar-hover)}
.vgt-panel .vgt-row:active{background-color:color-mix(in srgb,var(--vgt-text) 18%,var(--nya-sidebar-surface))}
.vgt-panel .vgt-row[data-cover]:is(:hover,:focus-within){--vgt-cover-state:var(--nya-sidebar-surface)}
.vgt-panel .vgt-row[data-cover]:active{--vgt-cover-state:var(--nya-sidebar-hover)}
.vgt-panel .vgt-client-link{padding:4px 7px 4px 0}
.vgt-panel .vgt-avatar-chat,.vgt-panel .vgt-avatar-chat:is(:hover,:active,:focus-visible),.vgt-panel .vgt-avatar-chat img{background:transparent}
.vgt-panel .vgt-avatar-placeholder{
 display:grid;place-items:center;inline-size:100%;block-size:100%;border-radius:inherit;
 background:var(--nya-sidebar-hover);color:var(--vgt-muted)
}
.vgt-panel .vgt-avatar-chat-marker{background:var(--nya-cover-tint);color:var(--vgt-text)}
.vgt-panel .vgt-client-link:focus-visible,.vgt-panel .vgt-avatar-chat:focus-visible{outline:2px solid var(--nya-accent-text);outline-offset:-2px}
.vgt-panel .vgt-client-identity{align-items:baseline;gap:4px;line-height:14px}
.vgt-panel .vgt-client-name{
 flex:0 1 auto;min-width:0;max-width:100%;font-size:12px;font-weight:600;line-height:14px
}
.vgt-panel .vgt-client-handle{
 flex:1 1 0;min-width:0;text-align:right;color:var(--vgt-muted);font-size:10px;font-weight:400;
 line-height:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:ltr
}
.vgt-panel .vgt-client-hint{display:block;height:12px;line-height:12px;font-size:11px}
.vgt-panel .vgt-client-updates{margin:0;line-height:12px;font-size:10px}
`+chatScrollCSS('.vgt-panel .vgt-list',{
 normal:'color-mix(in srgb,var(--vgt-text) 35%,transparent)',hover:'color-mix(in srgb,var(--vgt-text) 47%,transparent)',
 active:'color-mix(in srgb,var(--vgt-text) 59%,transparent)',noButtons:true,
});

export const clientChatCSS=`
.vgt-panel .vgt-avatar-chat[aria-busy=true]{cursor:progress}
.vgt-avatar-chat[aria-busy=true] .vgt-avatar-chat-marker svg{visibility:hidden}
.vgt-avatar-chat[aria-busy=true] .vgt-avatar-chat-marker::after{
 content:'';position:absolute;inset:3px;border:1px solid currentColor;border-right-color:transparent;
 border-radius:50%;animation:nya-client-refresh .85s linear infinite
}
@media(prefers-reduced-motion:reduce){.vgt-avatar-chat[aria-busy=true] .vgt-avatar-chat-marker::after{animation:none}}
.vgt-chat-feedback{
 position:fixed;left:16px;bottom:16px;z-index:2147483646;margin:0;padding:8px 12px;
 max-width:min(320px,calc(100vw - 32px));border-radius:8px;
 background:var(--theme-WHITE,var(--card));color:var(--theme-BLACK,var(--fg));box-shadow:0 4px 16px #0003
}
`;
