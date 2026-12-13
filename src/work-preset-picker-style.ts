export const workPickerCSS=`
.work-picker{position:relative;min-width:0;max-width:100%;color:var(--wp-ink,var(--theme-BLACK,inherit));font:inherit}
.work-picker *, .work-picker *::before, .work-picker *::after{box-sizing:border-box}
.work-picker [hidden]{display:none!important}
.work-picker button.wpk-trigger{position:relative;display:grid;place-items:center;width:100%;height:30px;min-height:30px;padding:2px 28px;border:1px solid var(--wp-line,transparent);border-radius:999px;background:var(--wp-field,var(--theme-BLACK-LIGHTEST-0,#e7e5eb));color:inherit;font:inherit;font-size:12px;font-weight:400;line-height:1.25;cursor:pointer}
.work-picker[data-match-anchor] button.wpk-trigger{height:42px;font-size:14px}
.work-picker .wpk-trigger:hover{background:var(--wp-picked,var(--theme-BLACK-LIGHTEST-1,#e1e0e4))}
.work-picker .wpk-caption{display:block;width:100%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}
.work-picker button.wpk-trigger[data-empty]{height:auto;padding-block:5px;grid-template-columns:minmax(0,1fr)}
.work-picker[data-match-anchor] button.wpk-trigger[data-empty]{min-height:42px}
.work-picker .wpk-trigger[data-empty] .wpk-caption{white-space:normal;overflow-wrap:anywhere;text-wrap:balance}
.work-picker .wpk-chevron{position:absolute;inset-inline-end:9px;display:grid;place-items:center;pointer-events:none}
.work-picker .wpk-chevron svg{width:14px;height:14px}
.work-picker .wpk-trigger[aria-expanded=true] .wpk-chevron{rotate:180deg}
.work-picker button:focus-visible,.work-picker a:focus-visible{outline:2px solid var(--nya-accent-text,#547a09);outline-offset:-2px}
.work-picker .wpk-popover{position:fixed;inset:auto;margin:0;padding:0;border-radius:17px;border:1px solid var(--wp-line,#d9d6dd);background:var(--wp-panel,var(--theme-WHITE,#fff));color:inherit;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;max-width:calc(100vw - 16px);max-height:60dvh;box-shadow:0 8px 28px #07061040;text-align:start;font:inherit;line-height:1.45;scrollbar-width:thin}
.work-picker .wpk-inline{position:static;max-width:none;max-height:none;box-shadow:none}
.work-picker .wpk-popover:popover-open:not([data-placement]){visibility:hidden}
.work-picker .wpk-top{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 10px 6px 13px;min-height:41px;background:var(--wp-panel,var(--theme-WHITE,#fff));border-bottom:1px solid var(--wp-line,#ddd9df)}
.work-picker .wpk-title{font-size:13px;font-weight:700}
.work-picker .wpk-error{display:block;color:var(--sf-error,#9b263d);font-size:12px;padding:6px 10px 0}
.work-picker .wpk-stack{display:grid;gap:4px;padding:7px;min-width:0}
.work-picker .wpk-row{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:4px;min-width:0;padding:4px 4px 4px 7px;border-radius:9px;border:1px solid transparent;overflow-wrap:anywhere}
.work-picker .wpk-row+.wpk-row{border-top-color:var(--wp-line,transparent)}
.work-picker .wpk-row:hover{background:var(--wp-hover,#eeedf1)}
.work-picker .wpk-row[data-selected=true]::before{content:"";position:absolute;inset:5px auto 5px 0;width:2px;border-radius:3px;background:var(--nya-accent-fill,#a6f00f);pointer-events:none}
.work-picker .wpk-row-main{display:grid;min-width:0;align-self:stretch;cursor:pointer}
.work-picker .wpk-row[data-global-preview]{grid-template-columns:minmax(0,1fr)}
.work-picker .wpk-row[data-global-preview] .wpk-pick{padding-inline-end:var(--wpk-actions,8px)}
.work-picker .wpk-row[data-global-preview]>.wpk-row-commands{position:absolute;inset-block-start:4px;inset-inline-end:4px;max-width:none}
.work-picker .wpk-row:has(.wpk-pick:focus-visible){outline:2px solid var(--nya-accent-text,#547a09);outline-offset:-2px}
.work-picker .wpk-row[data-content-first] .wpk-pick{position:absolute;inset:0;border:0;z-index:0;width:100%;height:100%;opacity:0}
.work-picker .wpk-row[data-content-first] .wpk-content{position:relative;cursor:pointer;padding-block:4px}
.work-picker .wpk-row-commands{position:relative;display:flex;align-items:center;justify-content:flex-end;gap:2px;flex-wrap:wrap;max-width:110px}
.work-picker .wpk-row[data-drop=before]{border-top-color:var(--nya-accent-text,#547a09);box-shadow:inset 0 1px var(--nya-accent-text,#547a09)}
.work-picker .wpk-row[data-drop=after]{border-bottom-color:var(--nya-accent-text,#547a09);box-shadow:inset 0 -1px var(--nya-accent-text,#547a09)}
.work-picker .wpk-row[data-dragging]{opacity:.55}
.work-picker button.wpk-icon{display:grid;place-items:center;min-height:26px;width:26px;height:26px;padding:0;border:0;border-radius:8px;flex:none;background:none;color:inherit;cursor:pointer;opacity:.76}
.work-picker .wpk-icon:hover{opacity:1;background:var(--wp-picked,var(--theme-BLACK-LIGHTEST-1,#ddd9df))}
.work-picker .wpk-icon svg{width:15px;height:15px}
.work-picker .wpk-icon[data-wpk-action=drag]{cursor:grab}
.work-picker .wpk-icon[data-wpk-action=delete]:hover{color:var(--sf-error,#bd435b)}
.work-picker button.wpk-pick{display:block;flex:1;min-width:0;min-height:26px;padding:3px 6px;border:0;border-radius:8px;background:none;text-align:start;color:inherit;font:inherit;font-size:13px;font-weight:650;cursor:pointer;white-space:normal;overflow-wrap:anywhere}
.work-picker .wpk-pick:hover,.work-picker .wpk-pick:focus-visible{background:none;outline:none}
.work-picker .wpk-section-label{margin:2px 6px 1px;color:var(--wp-muted,#73707a);font-size:11px;font-weight:650}
.work-picker .wpk-content{display:grid;min-width:0;gap:5px;padding:0 6px 5px;font-size:12px;line-height:1.45}
.work-picker .wpk-content .wpk-name{display:none}
.work-picker .wpk-rich,.work-picker .wpk-summary-rich{overflow-wrap:anywhere;white-space:pre-wrap;width:100%;min-width:0}
.work-picker .wpk-rich[data-clamp]{max-height:calc(1.42em * 3);overflow:hidden}
.work-picker .wpk-rich[data-clipped]{mask-image:linear-gradient(black 78%,transparent)}
.work-picker .wpk-rich:not([data-clamp]){overflow:visible}
.work-picker .wpk-rich p,.work-picker .wpk-summary-rich p{margin:0;white-space:pre-wrap}
.work-picker .wpk-rich h3,.work-picker .wpk-summary-rich h3,.work-picker .wpk-rich h4,.work-picker .wpk-summary-rich h4{font-size:1.2em;font-weight:750;margin:0 0 .2em;line-height:1.2}
.work-picker .wpk-rich ul,.work-picker .wpk-rich ol,.work-picker .wpk-summary-rich ul,.work-picker .wpk-summary-rich ol{margin:0;padding-inline-start:1.35em}
.work-picker .wpk-rich a,.work-picker .wpk-summary-rich a{text-decoration:underline;color:var(--nya-accent-text,#547a09)}
.work-picker .wpk-note{color:var(--wp-muted,#73707a);font-size:11px;font-weight:400}
.work-picker .wpk-empty{padding:6px}
.work-picker button.wpk-more{justify-self:start;min-height:22px;padding:2px 6px;border:0;border-radius:6px;color:var(--wp-muted,#67656e);background:none;font:inherit;font-size:11px;text-align:start;cursor:pointer}
.work-picker .wpk-more:hover{background:var(--wp-picked,#eeeaf3)}
.work-picker .wpk-summary{display:grid;gap:4px;min-width:0}
.work-picker .wpk-summary-line{display:grid;grid-template-columns:minmax(62px,31%) minmax(0,1fr);gap:6px;align-items:start;min-width:0}
.work-picker .wpk-summary-line[data-setting=unset]{color:var(--wp-muted,#73707a)}
.work-picker .wpk-summary-line[data-setting=off] .wpk-val{font-style:italic}
.work-picker .wpk-key{font-weight:600;color:var(--wp-muted,#73707a)}
.work-picker .wpk-val{min-width:0;overflow-wrap:anywhere}
.work-picker .wpk-chips{display:flex;align-items:flex-start;flex-wrap:wrap;gap:3px;min-width:0}
.work-picker .wpk-chip{max-width:100%;padding:1px 6px;border-radius:999px;color:inherit;background:var(--wp-field,var(--theme-BLACK-LIGHTEST-1,#e5e0ec));font-size:11px;line-height:1.5;overflow-wrap:anywhere}
.work-picker .wpk-disc-group{display:flex;align-items:baseline;gap:5px;flex-wrap:wrap;min-width:0}
.work-picker .wpk-summary-discovery{display:grid;gap:4px;min-width:0}
.work-picker .wpk-confirm{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:flex-end;gap:4px;padding:2px 4px;background:var(--wp-panel,var(--theme-WHITE,#fff));border:1px solid var(--wp-line,#d9d6dd);border-radius:10px;text-align:start}
.work-picker .wpk-confirm-copy{margin-inline-end:auto;font-size:11px;padding-inline:2px;min-width:0;overflow-wrap:anywhere}
.work-picker .wpk-confirm button{border:0;border-radius:8px;min-height:25px;padding:3px 6px;font:inherit;font-size:11px;white-space:nowrap;cursor:pointer;background:var(--wp-field,#e7e5eb);color:inherit}
.work-picker button.wpk-confirm-delete{background:#a9324c;color:white}
.work-picker button.wpk-confirm-delete:hover{background:#c04059;color:white}
@media(max-width:420px){.work-picker .wpk-popover{border-radius:13px}.work-picker .wpk-popover:popover-open:not([data-placement]){visibility:hidden}
.work-picker .wpk-top{padding-inline:8px}}
`;