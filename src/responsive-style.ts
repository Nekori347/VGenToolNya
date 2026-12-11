export const responsiveCSS=`
:host{min-inline-size:0;max-inline-size:100%;container-type:inline-size}
:host([data-nya-main]){container-type:normal}
.panel,.card,.vtq-copy-strip,.vtq-tags-panel{min-inline-size:0;max-inline-size:100%;box-sizing:border-box}
.bar{flex-wrap:wrap;min-inline-size:0}.bar>*{min-inline-size:0}.bar select{flex:1 1 10em;max-inline-size:100%}
.vtq-copy-strip-row{flex-wrap:wrap;min-inline-size:0}.vtq-preset-select{min-inline-size:0;max-inline-size:100%}
.vtq-copy-strip-actions,.vtq-form-actions,.vgt-row-actions{flex-wrap:wrap;min-inline-size:0;gap:4px}
.nya-labeled-action{display:inline-flex;align-items:center;gap:4px;white-space:normal}
@container(max-width:480px){.vtq-copy-strip-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px}.vtq-copy-label{grid-column:1}.vtq-copy-strip-actions{grid-column:2;grid-row:1;display:flex;justify-content:flex-end}.vtq-preset-select{grid-row:2;grid-column:1/-1;width:100%;order:initial}.vtq-global-brand{flex-wrap:wrap;gap:4px}.vtq-global-plugin-meta{white-space:normal}.bar{gap:4px}.vtq-unified-presets .vtq-settings-two-column,.vtq-unified-presets .vtq-global-grid,.vtq-unified-presets .vtq-title-editor{grid-template-columns:minmax(0,1fr)}.vtq-row-actions{flex-wrap:wrap}}
@container(max-width:300px){.bar button{padding:4px 5px;font-size:11px}.vtq-copy-strip-actions{gap:2px}.vtq-copy-label{font-size:11px}.vgt-manage-row{grid-template-columns:20px 28px minmax(0,1fr)}.vgt-row-actions{grid-column:2/-1}}

`;
