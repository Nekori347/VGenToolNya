const shell='[class*="challenge__Container"] .headingContent';
const detail='[class*="contestSlug-__Container"] .tiltedChallengeLogoContainer';
const picture=':is('+shell+','+detail+')'+' > img.tiltedChallengeLogo:is([src="/img/vgen-challenge-logo.webp"],[src="/img/vgen-challenge-logo-mobile.webp"])';
const mounted=new Map<HTMLImageElement,()=>void>();
const roundedURL=typeof chrome!=='undefined'&&typeof chrome.runtime?.getURL==='function'?chrome.runtime.getURL('fonts/NyaChallengeRoundSC-Bold.woff2'):'';
export const challengeTypographyCSS=(roundedURL?'@font-face{font-family:NyaChallengeRounded;src:url("'+roundedURL+'") format("woff2");font-style:normal;font-weight:900;font-display:swap}':'')+`
 [data-nya-language="zh"] [class*="challenge__Container"] [class*="ContestStatusBadge__Container"] .contestRowIcon{inline-size:max-content}
 [data-nya-language="zh"] [class*="challenge__Container"] [class*="ContestStatusBadge__Container"] .contestRowIcon > span.text{flex:0 0 auto}
 [data-nya-language="zh"] [class*="challenge__Container"] [class*="ContestStatusBadge__Container"] .contestRowIcon > span.text > p[lang|="zh"]{white-space:nowrap;overflow-wrap:normal;word-break:normal;line-height:1.05}
 [class*="challenge__Container"] [class*="ContestStatusBadge__Container"] .contestRowIcon:has(>span.text>p[data-nya-locale-component="public-challenge-status"]){inline-size:max-content}
 [class*="challenge__Container"] [class*="ContestStatusBadge__Container"] .contestRowIcon > span.text:has(>p[data-nya-locale-component="public-challenge-status"]){flex:0 0 auto}
 [class*="challenge__Container"] [class*="ContestStatusBadge__Container"] .contestRowIcon > span.text > p[data-nya-locale-component="public-challenge-status"]{align-items:center!important;white-space:nowrap!important;overflow-wrap:normal}
 :root[data-nya-challenge-stock-type] [class*="challenge__Container"] :is(.prompt,.subPrompt,.contestMessage,.heading-title)[lang|="zh"]{font-family:NyaChallengeRounded,"Sarasa UI SC", "Noto Sans SC",sans-serif!important; font-weight:900}
 [class*="challenge__Container"] span.prompt[lang|="zh"]{letter-spacing:.025em;white-space:nowrap}
 [class*="challenge__Container"] [class*="challenge__AllChallengesContainer"] .allChallengesHeader .heading-title[lang|="zh"]{font-size:clamp(2rem,5.3vw,4.3rem);line-height:1.2;background:none!important;color:#b8ff26!important;-webkit-text-fill-color:currentColor!important;-webkit-text-stroke:.18em #0c090d!important;paint-order:stroke fill!important}
 [class*="challenge__Container"] [class*="challenge__AllChallengesContainer"] .allChallengesHeader .heading-title[lang|="zh"]::before,[class*="challenge__Container"] [class*="challenge__AllChallengesContainer"] .allChallengesHeader .heading-title[lang|="zh"]::after{content:none!important}
 [class*="challenge__HallofFameContainer"] .heading-title[lang|="zh"]{font-size:clamp(1.95rem,4.25vw,3.35rem);line-height:1.02;height:1.06em;overflow:visible;letter-spacing:.09em}
 [class*="challenge__HallofFameContainer"] .heading-title[lang|="zh"]{background:none!important; color:#b8ff26!important; -webkit-text-fill-color:currentColor!important; -webkit-text-stroke:.21em #0c090d!important; paint-order:stroke fill!important; filter:drop-shadow(.03em .055em #0c090d)}
 [class*="challenge__HallofFameContainer"] .heading-title.fame[lang|="zh"]{top:-.07em!important;color:#fff!important}
 [class*="challenge__HallofFameContainer"] .heading-title[lang|="zh"]::after{content:none!important}
 @media(max-width:479px){[class*="challenge__AllChallengesContainer"] [class*="ContestSubmissionRow__Container"]:has(.winningBadgeContainer) .leftHandDetails .prompt[lang|="zh"]{padding-inline-start:2.9rem}}
 [class*="challenge__Container"] .headingContent[data-nya-challenge-brand]{position:relative}
 [class*="challenge__Container"] img[data-nya-challenge-brand-src]{clip-path:inset(-35% 48% -35% -4%)}
 [class*="challenge__Container"] img[data-nya-challenge-brand-src][src$="-mobile.webp"]{clip-path:polygon(0 0,100% 0,100% 52%,25% 52%,25% 100%,0 100%)}

 :root[data-nya-challenge-stock-type] [class*="contestSlug-__Container"] :is(.heroPrompt > .promptText,.subPrompt,.heading-title,.myBallotsHeading)[lang|="zh"]{font-family:NyaChallengeRounded,"Sarasa UI SC","Noto Sans SC",sans-serif!important;font-weight:900;line-height:1.15}
 [class*="contestSlug-__Container"] .heroPrompt > .promptText[lang|="zh"]{font-size:clamp(2.4rem,8vw,8rem);white-space:nowrap}
 [class*="contestSlug-__Container"] .subPrompt[lang|="zh"]{font-size:clamp(1.3rem,3.2vw,2.8rem);letter-spacing:.05em}
 [class*="contestSlug-__Container"] [class*="ContestSubmissionsScreen__Container"] .heading-title[lang|="zh"]{background:none!important;color:#b8ff26!important;-webkit-text-fill-color:currentColor!important;-webkit-text-stroke:.18em #0c090d!important;paint-order:stroke fill!important;overflow:visible;line-height:1.06;height:auto;font-size:clamp(2.1rem,5.3vw,4.25rem)}
 [class*="contestSlug-__Container"] [class*="ContestSubmissionsScreen__Container"] .heading-title.mentions[lang|="zh"]{color:#fff!important}
 [class*="contestSlug-__Container"] [class*="ContestSubmissionsScreen__Container"] .heading-title[lang|="zh"]::after{content:none!important}
 [class*="contestSlug-__Container"] .tiltedChallengeLogoContainer[data-nya-challenge-brand]{position:relative}
 [class*="contestSlug-__Container"] img[data-nya-challenge-brand-src]{clip-path:inset(-35% 48% -35% -4%)}
 [class*="contestSlug-__Container"] img[data-nya-challenge-brand-src][src$="-mobile.webp"]{clip-path:polygon(0 0,100% 0,100% 52%,25% 52%,25% 100%,0 100%)}
 :is([class*="challenge__Container"],[class*="contestSlug-__Container"]) [data-nya-challenge-brand-copy]{position:absolute;display:block;white-space:nowrap;line-height:1;pointer-events:none;
 font-family:var(--nya-challenge-family,inherit);font-weight:900;color:#fff;-webkit-text-stroke:.23em #0c090d;paint-order:stroke fill;
 transform:rotate(-2deg) translateY(-50%);transform-origin:left top;letter-spacing:.045em;z-index:1}
`;
export function syncChallengeBrand(localized:boolean,word?:string,alt?:string,type?:{stock:boolean;family:string;locale:string}){
 const active=localized&&Boolean(word)&&/^\/challenge(?:\/[a-z]{3}-\d{4})?\/?$/i.test(location.pathname);
 const html=document.documentElement;if(html)html.toggleAttribute('data-nya-challenge-stock-type',active&&!!type?.stock);
 const family=type?.stock?'NyaChallengeRounded,"Sarasa UI SC","Noto Sans SC",sans-serif':type?.family||'inherit';
 for(const [img,unmount] of mounted)if(!active||!img.isConnected){unmount();mounted.delete(img);}
 if(!active||!word)return;
 for(const img of document.querySelectorAll<HTMLImageElement>(picture)){
  const old=img.parentElement?.querySelector<HTMLElement>(':scope > [data-nya-challenge-brand-copy]');
  if(old){if(old.style.getPropertyValue('--nya-challenge-family')!==family)old.style.setProperty('--nya-challenge-family',family);if(old.lang!==(type?.locale||'zh-CN'))old.lang=type?.locale||'zh-CN';if(old.textContent!==word)old.textContent=word;if(alt&&img.alt!==alt)img.alt=alt;continue;}
  const parent=img.parentElement;if(!parent)continue;
  const copy=document.createElement('span');copy.dataset.nya='';copy.dataset.nyaChallengeBrandCopy='';copy.translate=false;
  copy.lang=type?.locale||'zh-CN';copy.style.setProperty('--nya-challenge-family',family);copy.textContent=word;copy.setAttribute('aria-hidden','true');
  const previousAlt=img.getAttribute('alt');if(alt)img.alt=alt;
  parent.dataset.nyaChallengeBrand='';img.dataset.nyaChallengeBrandSrc='';img.after(copy);
  const measure=()=>{
   const width=img.offsetWidth,height=img.offsetHeight;
   const mobile=img.getAttribute('src')?.endsWith('-mobile.webp');
   copy.style.left=img.offsetLeft+width*(mobile?.29:.535)+'px';
   copy.style.top=img.offsetTop+height*(mobile?.77:.54)+'px';
   copy.style.fontSize=String(Math.min(height*(mobile?.385:.77),width*(mobile?.16:.105)))+'px';
  };
  const geometry=new ResizeObserver(measure);geometry.observe(img);geometry.observe(parent);img.addEventListener('load',measure);measure();
  mounted.set(img,()=>{geometry.disconnect();img.removeEventListener('load',measure);copy.remove();delete parent.dataset.nyaChallengeBrand;delete img.dataset.nyaChallengeBrandSrc;if(previousAlt===null)img.removeAttribute('alt');else img.setAttribute('alt',previousAlt);});
 }
}
