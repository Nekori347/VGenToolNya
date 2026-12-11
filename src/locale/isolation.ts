// Only UI owned by VGenToolNya is isolated. Unknown/user text is never adopted.
export const foreignTranslation='[class*="immersive-translate-target-wrapper"],[class*="immersive-translate-loading-spinner"],[class*="immersive-translate-target-translation-"],[data-immersive-translate-translation-element],font[data-immersive-translate-translation-element-mark],font[class*="immersive-translate-target-inner"],.immersive-translate-target-inner';
const privateDescendants='[class*="ProductBundlesSectionBundle__Container"] .bundleInfo>:first-child,[class*="CategoryHeadingContents"] .sectionTitleText,[class*="AddDiscountsSection"] .discountInfo>:first-child,[class*="AddDiscountsModal"] .discountText,[class*="ReferenceUploader__Container"] .uploadedItem .descriptors,.fileName,.tagName,input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable],[data-user-content],[data-customer-content],.str-chat__message-text,.questionText,.questionDescription,.formName,.phaseName,.workflowName,.policyName,.serviceName,.titleContainer,.username,.displayName,.userDetails,[class*="UserDetails"],[class*="DisplayName"],[class*="UserName"]';
type Lease={nodes:Set<Text>;translate:string|null;hadClass:boolean;marker:string|null};
const leases=new Map<HTMLElement,Lease>(),owners=new WeakMap<Text,HTMLElement>();
export function protectOwnUI<T extends HTMLElement>(e:T){if(e.getAttribute('translate')!=='no')e.setAttribute('translate','no');if(!e.classList.contains('notranslate'))e.classList.add('notranslate');return e}
/**
 * A private surface is wholly extension-owned, including popovers rendered inside it.
 * Keep native business text outside it. Standard markers assist ordinary translation,
 * while a closed tree keeps dynamic preset contents out of third-party DOM walkers.
 */
export function protectSurface<T extends HTMLElement>(host:T){
 protectOwnUI(host);
 return host.attachShadow({mode:'closed'});
}
export function foreignText(e:Element){return !!e.closest(foreignTranslation)}
export function protectNativeText(node:Text){return protectAt(node.parentElement,node)}
function protectAt(e:HTMLElement,node:Text){
 if(!e||foreignText(e))return null;
 if(e.matches(privateDescendants)||e.querySelector(privateDescendants))return null;
 const previous=owners.get(node);if(previous&&previous!==e)releaseNativeText(node);
 let state=leases.get(e);if(!state){state={nodes:new Set(),translate:e.getAttribute('translate'),hadClass:e.classList.contains('notranslate'),marker:e.getAttribute('data-nya-localized')};leases.set(e,state)}state.nodes.add(node);owners.set(node,e);
 protectOwnUI(e);if(!e.hasAttribute('data-nya-localized'))e.setAttribute('data-nya-localized','');
 // Remove only third-party output inside a verified native UI leaf. Never touch user containers.
 e.querySelectorAll(foreignTranslation).forEach(n=>n.remove());
 return e;
}
export function releaseNativeText(node:Text){const e=owners.get(node);if(!e)return;owners.delete(node);const state=leases.get(e);if(!state)return;state.nodes.delete(node);if(state.nodes.size)return;
 if(e.getAttribute('translate')==='no'){if(state.translate===null)e.removeAttribute('translate');else e.setAttribute('translate',state.translate)}if(!state.hadClass)e.classList.remove('notranslate');if(state.marker===null)e.removeAttribute('data-nya-localized');else e.setAttribute('data-nya-localized',state.marker);leases.delete(e)
}
const attributeTokens=new WeakMap<Element,Map<string,Text>>();
export function protectNativeAttribute(e:Element,name:string){if(!(e instanceof HTMLElement)||!e.matches('button,a,[role=button]'))return;let tokens=attributeTokens.get(e);if(!tokens){tokens=new Map();attributeTokens.set(e,tokens)}let token=tokens.get(name);if(!token){token=document.createTextNode('');tokens.set(name,token)}protectAt(e,token)}
export function releaseNativeAttribute(e:Element,name:string){const tokens=attributeTokens.get(e),token=tokens?.get(name);if(token){releaseNativeText(token);tokens.delete(name)}}
/** Third-party output can gain its marker after insertion. Only clean an existing component UI lease. */
export function cleanNativeForeignUI(element:Element){if(!(element instanceof HTMLElement)||!leases.has(element)||element.matches(privateDescendants)||element.querySelector(privateDescendants))return;protectOwnUI(element);element.querySelectorAll(foreignTranslation).forEach(n=>n.remove())}
