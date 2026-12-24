/** Native form controls shared across every mounted extension UI. */
export const nativeFormControlsCSS=`
:host{--nc-off:rgb(12 9 13 / .35);--nc-thumb:#fff;--nc-on:#537807;--nc-on-thumb:#272734;--nc-selected:#0c090d;--nc-ink:#fff}
:host([data-dark]){--nc-off:rgb(255 255 255 / .35);--nc-thumb:#272734;--nc-selected:#fff;--nc-ink:#0c090d}
input[type=checkbox][role=switch]{--sw-w:40px;--sw-h:26px}
:is(input[type=checkbox][role=switch],button[role=switch]>i){--sw-inset:2px;appearance:none;box-sizing:border-box;display:inline-block;position:relative;vertical-align:middle;flex:none;inline-size:var(--sw-w);min-inline-size:var(--sw-w);block-size:var(--sw-h);margin:0;padding:0;border:0;border-radius:999px;background:var(--nc-off);cursor:pointer;transition:background-color .2s ease}
button[role=switch]>i{--sw-w:28px;--sw-h:17px;pointer-events:none}
:is(input[type=checkbox][role=switch],button[role=switch]>i)::before{content:"";position:absolute;inset-block-start:var(--sw-inset);inset-inline-start:var(--sw-inset);inline-size:calc(var(--sw-h) - 2 * var(--sw-inset));aspect-ratio:1;border-radius:50%;background:var(--nc-thumb);transition:inset-inline-start .2s ease,background-color .2s ease}
:is(input[type=checkbox][role=switch]:checked,button[role=switch][aria-checked=true]>i){background:var(--nc-on)}
:is(input[type=checkbox][role=switch]:checked,button[role=switch][aria-checked=true]>i)::before{background:var(--nc-on-thumb);inset-inline-start:calc(var(--sw-w) - var(--sw-h) + var(--sw-inset))}
:is(input[type=checkbox]:disabled,button[role=switch]:disabled>i,input[type=radio]:disabled){opacity:.5;cursor:default}
:is(input[type=checkbox]:not([role=switch]),input[type=radio]){appearance:none;display:inline-block;box-sizing:border-box;position:relative;vertical-align:middle;flex:none;inline-size:22px;block-size:22px;margin:0;padding:0;border:1.5px solid var(--nc-off);border-radius:7px;background:transparent;cursor:pointer}
input[type=radio]{border-radius:50%;inline-size:18px;block-size:18px}
:is(input[type=checkbox]:not([role=switch]),input[type=radio]):checked{background:var(--nc-selected);border-color:var(--nc-selected)}
input[type=checkbox]:not([role=switch]):checked::before{content:"";position:absolute;inline-size:5px;block-size:10px;inset:2px auto auto 6px;border:solid var(--nc-ink);border-width:0 1.5px 1.5px 0;rotate:45deg}
input[type=radio]:checked::before{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--nc-ink)}
:is(input[type=checkbox],input[type=radio]):focus-visible{outline:2px solid var(--nya-accent-text);outline-offset:2px}
@media(prefers-reduced-motion:reduce){:is(input[type=checkbox][role=switch],button[role=switch]>i),:is(input[type=checkbox][role=switch],button[role=switch]>i)::before{transition:none}}
`;

/** VGen light/dark palette read from native WHITE, GRAY_LIGHTER, BLACK and SUCCESS tokens.
 * Reproduced on our own surface so manual overrides don't inherit the opposite site theme. */
export const nativeSettingsPaletteCSS=`
:host{--sf-workspace:#f8f7f8;--sf-rail:#fff;--sf-surface:#fff;--sf-text:#0c090d;--sf-muted:#565357;--sf-rule:rgb(12 9 13 / .1);--sf-field:#f8f7f8;--sf-control-border:rgb(12 9 13 / .15);--sf-hover:#f2f1f2;--sf-selected:#eceaec;--sf-active:#e2dfe2;--sf-subtle:#f8f7f8;--sf-scrollthumb:rgb(12 9 13 / .35);--sf-accent:var(--nya-accent-text);--sf-backdrop:rgb(12 9 13 / .5);--bg:var(--sf-workspace);--fg:var(--sf-text);--card:var(--sf-surface);--soft:var(--sf-hover);--hover:var(--sf-selected);--muted:var(--sf-muted);--line:var(--sf-rule);color-scheme:light;color:var(--sf-text)}
:host([data-dark]){--sf-workspace:#21212e;--sf-rail:#272734;--sf-surface:#272734;--sf-text:#fff;--sf-muted:#b7b7c0;--sf-rule:rgb(255 255 255 / .15);--sf-field:#33333e;--sf-control-border:rgb(255 255 255 / .15);--sf-hover:#30303d;--sf-selected:#383843;--sf-active:#444450;--sf-subtle:#21212e;--sf-scrollthumb:rgb(255 255 255 / .35);--sf-backdrop:rgb(12 12 16 / .58);--bg:var(--sf-workspace);--fg:var(--sf-text);--card:var(--sf-surface);--soft:var(--sf-hover);--hover:var(--sf-selected);--muted:var(--sf-muted);--line:var(--sf-rule);color-scheme:dark}
`;
