// Native VGen action palette (SUCCESS family, not the purple ACCENT_4).
// The standalone settings origin cannot inherit VGen's CSS variables, so
// the same tokens fall back to the matching native light/dark palette.
export const nativeAccent={
 fill:'var(--theme-SUCCESS-LIGHT,#d3f887)',
 vivid:'var(--theme-SUCCESS,#a6f00f)',
 neon:'var(--theme-SUCCESS-NEON,#b8ff26)',
 deep:'var(--theme-SUCCESS-DARKER,#537807)',
 ink:'#0c090d',
};
export const extensionAccentCSS=`
 :host{
  --nya-accent-fill:${nativeAccent.fill};--nya-accent-strong:${nativeAccent.vivid};
  --nya-accent-text:${nativeAccent.deep};--nya-accent-ink:${nativeAccent.ink};
  --nya-accent-soft:color-mix(in srgb,var(--nya-accent-fill) 32%,transparent);
  --nya-accent-gradient:var(--theme-GRADIENT-HIGHLIGHTER,linear-gradient(90deg,var(--nya-accent-fill),${nativeAccent.neon},var(--nya-accent-strong)));
 }
 :host([data-nya]){accent-color:var(--nya-accent-text)}
 :host([data-dark]){
  --nya-accent-text:var(--nya-accent-fill);
  --nya-accent-soft:color-mix(in srgb,var(--nya-accent-strong) 16%,transparent)
 }
`;
