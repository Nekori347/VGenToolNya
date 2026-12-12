import {checkedTags,discoveryFromKeys,discoveryKeys,normalizeSchema} from './work-presets';
import {safeWorkDocument} from './work-safe-link';
const initiallyCollapsedDisclosures = new WeakSet();
const MODAL_SELECTOR = '.ReactModal__Content[role="dialog"], .ReactModal__Content, [role="dialog"][aria-modal="true"], [role="dialog"]';
const TAG_INPUT_SELECTOR = 'input[placeholder*="tag" i], input[placeholder*="标签"], input[aria-label*="tag" i], input[aria-label*="标签"]';
const TITLE_INPUT_SELECTOR = 'input[placeholder*="showcase" i], input[data-nya-original="New Showcase"], input[aria-label*="title" i], input[placeholder*="标题"]';
const DESCRIPTION_EDITOR_SELECTOR = '.descriptionEditor, [data-slate-editor="true"], [data-slate-editor], [contenteditable="true"]';
const DISCOVERY_GROUP_SELECTOR = '[class*="ShowcaseOptionsForm__StyledExpandableSection"], .vg__sc-ebf9c758-1';
const DISCOVERY_INPUT_SELECTOR = 'input[type="radio"],input[type="checkbox"]';
const DISCOVERY_SECTION_SELECTOR = '[class*="ShowcaseModal__StyledShowcaseOptionsForm"], .vg__sc-ab8eb32f-2, [class*="ShowcaseOptionsForm__OptionsContainer"]';

function ownReactValue(element, prefix) {
    if (!element) return null;
    const key = Object.getOwnPropertyNames(element).find((name) => name.startsWith(prefix));
    return key ? element[key] : null;
}

function fiberCandidates(fiber) {
    return fiber?.alternate ? [fiber, fiber.alternate] : fiber ? [fiber] : [];
}

export function reactProps(element) {
    return ownReactValue(element, '__reactProps$');
}

function expandableDisclosure(control, surface) {
    const content = control.closest?.('[aria-hidden]');
    const root = content?.parentElement;
    if (!root || !surface.contains(root)) return null;
    let node = control;
    for (let nodeDepth = 0; node && nodeDepth < 8; nodeDepth += 1,
        node = node.parentElement || node.getRootNode?.()?.host || null) {
        let fiber = ownReactValue(node, '__reactFiber$') || ownReactValue(node, '__reactInternalInstance$');
        for (let depth = 0; fiber && depth < 45; depth += 1, fiber = fiber.return) {
            for (const candidate of fiberCandidates(fiber)) {
                const props = candidate.memoizedProps || candidate.pendingProps;
                if (!Object.hasOwn(props || {}, 'isDefaultHidden') || typeof props?.onClickExpand !== 'function') continue;
                let openHook = candidate.memoizedState;
                while (openHook && !(typeof openHook.memoizedState === 'boolean' && typeof openHook.queue?.dispatch === 'function')) openHook = openHook.next;
                if (!openHook) continue;
                return {
                    root,
                    collapse() {
                        if (openHook.memoizedState !== true && ![...root.children].some((child) => child.getAttribute?.('aria-hidden') === 'false')) return;
                        const onClick = reactProps(root)?.onClick;
                        if (typeof onClick === 'function') onClick();
                        else { openHook.queue.dispatch(false); props.onClickExpand(false); }
                    },
                };
            }
        }
    }
    return null;
}

export function deepQueryAll(root, selector) {
    const matches = [];
    const queue = [root].filter(Boolean);
    const visited = new Set();
    while (queue.length) {
        const current = queue.shift();
        if (!current || visited.has(current)) continue;
        visited.add(current);
        matches.push(...current.querySelectorAll(selector));
        const documentObject = current.ownerDocument || current.host?.ownerDocument;
        if (!documentObject?.createTreeWalker) continue;
        const walker = documentObject.createTreeWalker(current, globalThis.NodeFilter?.SHOW_ELEMENT || 1);
        for (let element = walker.nextNode(); element; element = walker.nextNode()) {
            if (element.shadowRoot) queue.push(element.shadowRoot);
        }
    }
    return [...new Set(matches)];
}

export function tagBridgeFromInput(input) {
    let node = input;
    for (let nodeDepth = 0; node && nodeDepth < 8; nodeDepth += 1, node = node.parentElement) {
        let fiber = ownReactValue(node, '__reactFiber$') || ownReactValue(node, '__reactInternalInstance$');
        for (let depth = 0; fiber && depth < 45; depth += 1, fiber = fiber.return) {
            for (const candidate of fiberCandidates(fiber)) {
                for (const props of [candidate.memoizedProps, candidate.pendingProps]) {
                    if (Array.isArray(props?.initialTags) && typeof props?.onChange === 'function') {
                        const tagLimit = Number.isInteger(props.tagLimit) && props.tagLimit > 0 ? props.tagLimit : 20;
                        if (tagLimit === 5 || props.isDisplayOnly === true || props.showSelectedTags === false) continue;
                        return { props, onChange: props.onChange, tags: [...props.initialTags], tagLimit, fiber: candidate };
                    }
                }
            }
        }
    }
    return null;
}

function findStore(bridge) {
    let fiber = bridge?.fiber;
    for (let depth = 0; fiber && depth < 80; depth += 1, fiber = fiber.return) {
        for (const candidate of fiberCandidates(fiber)) {
            const values = [candidate.memoizedProps, candidate.pendingProps, candidate.memoizedState, candidate.stateNode];
            let dependency = candidate.dependencies?.firstContext;
            for (let index = 0; dependency && index < 20; index += 1, dependency = dependency.next) values.push(dependency.memoizedValue);
            for (const value of values) {
                for (const store of [value, value?.store, value?.value, value?.value?.store, value?.contextValue, value?.contextValue?.store]) {
                    if (store && typeof store.getState === 'function' && typeof store.dispatch === 'function' && showcaseBody(store)) return store;
                }
            }
        }
    }
    return null;
}

function showcaseBody(store) {
    const state = store?.getState?.();
    const slices = [state?.showcase, state?.showcaseReducer, state?.showcaseModal, state?.showcaseForm, ...Object.values(state || {})];
    const candidates = [state?.body, ...slices.map((slice) => slice?.body)];
    return candidates.find((value) => value && typeof value === 'object' && ('tags' in value || 'title' in value)) || null;
}

export function walkAncestorProps(element, visitor) {
    let node = element;
    for (let nodeDepth = 0; node && nodeDepth < 12; nodeDepth += 1,
        node = node.parentElement || node.getRootNode?.()?.host || null) {
        let fiber = ownReactValue(node, '__reactFiber$') || ownReactValue(node, '__reactInternalInstance$');
        for (let depth = 0; fiber && depth < 35; depth += 1, fiber = fiber.return) {
            for (const candidate of fiberCandidates(fiber)) {
                for (const props of [candidate.memoizedProps, candidate.pendingProps]) {
                    const result = visitor(props, candidate);
                    if (result) return result;
                }
            }
        }
    }
    return null;
}

// Host DOM retains the first Fiber it was associated with; React reuses its
// other tree too. Read only the discovery props actually linked to HostRoot.current
// (including a shared child list after React bails out), never speculative pendingProps.
export function committedDiscoveryProps(fiber) {
    // Commission editors sit under portals and can be deeper than the portfolio
    // editor. Verify actual parent membership all the way to the current root.
    function mounted(start) {
        const pending = [start], seen = new Set();
        while (pending.length) {
            const node = pending.pop();
            if (seen.has(node)) continue;
            seen.add(node);
            if (node.tag === 3) {
                if (node.stateNode?.current === node) return true;
                continue;
            }
            for (const parent of fiberCandidates(node.return)) {
                if (seen.has(parent)) continue;
                for (let child = parent.child; child; child = child.sibling) {
                    if (child === node) { pending.push(parent); break; }
                }
            }
        }
        return false;
    }
    const active = fiber.alternate ? fiberCandidates(fiber).find(candidate => mounted(candidate)) : fiber;
    return active?.memoizedProps;
}

function findDiscoveryBridge(surface) {
    const section = surface.querySelector(DISCOVERY_SECTION_SELECTOR);
    if (!section) return null;
    const controls = [section,...section.querySelectorAll(DISCOVERY_GROUP_SELECTOR),section.querySelector(DISCOVERY_INPUT_SELECTOR)].filter(Boolean);
    for (const control of controls) {
        const bridge = walkAncestorProps(control, (candidate, fiber) => {
            if (!candidate?.formValues || typeof candidate.onFormValueChange !== 'function') return null;
            const props = committedDiscoveryProps(fiber);
            if (props?.formValues && typeof props.formValues === 'object' && typeof props.onFormValueChange === 'function') {
                return { values: props.formValues, commit: props.onFormValueChange };
            }
            return null;
        });
        if (bridge) return bridge;
    }
    return null;
}

function findDiscoverySchema(surface) {
    const section = surface.querySelector(DISCOVERY_SECTION_SELECTOR);
    if (!section) return [];
    const options = new Map();
    for (const input of discoveryInputs(section)) {
        const option = input.option;
        if (option && !options.has(option.optionID)) options.set(option.optionID,structuredClone(option));
    }
    return [...options.values()];
}


function discoveryOption(control,requireInput=false) {
    return walkAncestorProps(control,props=>{
        const option=props?.option;
        if (typeof option?.optionID!=='string'||!option.optionID||!Array.isArray(option.variants)) return null;
        if (requireInput && (Boolean(option.allowMultipleSelections)!==(control.type==='checkbox')||
            !option.variants.some(v=>v.variantID===control.value))) return null;
        return option;
    });
}

// Each native expandable section represents one option. Resolve its Fiber once,
// then validate native inputs with the option's IDs instead of walking each variant.
function* discoveryInputs(section) {
    const groups = new Map([...section.querySelectorAll(DISCOVERY_GROUP_SELECTOR)].map(group=>[group,discoveryOption(group)]));
    for (const control of section.querySelectorAll(DISCOVERY_INPUT_SELECTOR)) {
        const group=control.closest(DISCOVERY_GROUP_SELECTOR);
        let option=groups.get(group);
        if (!option) {
            option=discoveryOption(control,true);
            if (option && group) groups.set(group,option);
        }
        yield {control,option};
    }
    // A closed native section may have no inputs. Its header props still carry schema.
    for (const option of groups.values()) if (option) yield {control:null,option};
}

/** Read the checked values that also drive the site's original visual selection.
 * 827745/80497 render one native input per variant. Only replace a group's
 * React-local value when all its variant IDs have actually rendered. */
export function readDiscoveryValues(surface, storedKeys, form=findDiscoveryBridge(surface)) {
    const section=surface.querySelector(DISCOVERY_SECTION_SELECTOR);
    const groups=new Map();
    for (const {control,option} of section?discoveryInputs(section):[]) {
        if (!option||typeof control?.checked!=='boolean') continue;
        const multiple=control.type==='checkbox', variantID=control.value;
        if (Boolean(option.allowMultipleSelections)!==multiple) continue;
        let group=groups.get(option.optionID);
        if (!group) {
            group={ids:new Set(option.variants.map(v=>v.variantID)), seen:new Set(), selected:[], multiple, duplicate:false};
            groups.set(option.optionID,group);
        }
        if (group.seen.has(variantID)||!group.ids.has(variantID)) {group.duplicate=true;continue;}
        group.seen.add(variantID);
        if (control.checked) group.selected.push(variantID);
    }
    const complete=[...groups].filter(([,g])=>!g.duplicate&&g.ids.size===g.seen.size&&
        [...g.seen].every(id=>g.ids.has(id))&&(g.multiple||g.selected.length<=1));
    if (!complete.length) return form?.values ? structuredClone(form.values) : [...storedKeys];
    if (form?.values) {
        return {...structuredClone(form.values),...Object.fromEntries(complete.map(([id,g])=>[id,g.multiple?g.selected:g.selected[0]??'']))};
    }
    // If the local component is temporarily unmounted, preserve every other
    // Redux key without guessing which option it belongs to from its text.
    const superseded=new Set(complete.flatMap(([id,g])=>[...g.ids].map(key=>id+'_'+key)));
    return [...new Set([...storedKeys.filter(key=>!superseded.has(key)),...complete.flatMap(([id,g])=>g.selected.map(key=>id+'_'+key))])];
}

/** First task after native label activation and React's discrete commit.
 * Do not tie data readiness to drawing: background tabs can throttle frames. */
export function observeNativeWorkValues(surface, discovery, changed) {
    const channel=new surface.ownerDocument.defaultView.MessageChannel();
    let queued=false,disposed=false;
    channel.port1.onmessage=()=>{
        queued=false;
        if (!disposed&&surface.isConnected) changed();
    };
    const schedule=()=>{
        if (queued||disposed) return;
        queued=true;channel.port2.postMessage(null);
    };
    const siteEvent=event=>{
        const path=event.composedPath();
        if (path.some(node=>node instanceof Element&&node.hasAttribute('data-nya'))) return;
        if (event.type==='click') {
            const origin=path[0];
            if (!discovery||!path.includes(discovery)||!(origin instanceof Element)||
                !origin.closest('label,input[type="radio"],input[type="checkbox"]')) return;
        }
        schedule();
    };
    for (const type of ['input','change','click']) surface.addEventListener(type,siteEvent,true);
    // A native group can collapse/remount without emitting a form event. Do
    // not react to injected controls, tooltip or translated label text.
    const observer=new MutationObserver(records=>{
        const relevant=node=>node instanceof Element&&!node.closest('[data-nya]')&&
            (node.matches('input[type="radio"],input[type="checkbox"]')||node.querySelector('input[type="radio"],input[type="checkbox"]'));
        if (records.some(record=>record.type==='attributes' ? relevant(record.target) :
            [...record.addedNodes,...record.removedNodes].some(relevant))) schedule();
    });
    if (discovery) observer.observe(discovery,{subtree:true,childList:true,attributes:true,attributeFilter:['checked','aria-hidden']});
    return ()=>{
        disposed=true;observer.disconnect();channel.port1.close();channel.port2.close();
        for (const type of ['input','change','click']) surface.removeEventListener(type,siteEvent,true);
    };
}

function findSlateEditor(surface) {
    const controls = deepQueryAll(surface, '.descriptionEditor, [contenteditable="true"], [data-slate-editor="true"]');
    for (const control of controls) {
        const editor = walkAncestorProps(control, (_props, fiber) => {
            for (const candidate of fiberCandidates(fiber)) {
                let hook = candidate.memoizedState;
                for (let index = 0; hook && index < 40; index += 1, hook = hook.next) {
                    const value = hook.memoizedState;
                    if (Array.isArray(value?.children) && typeof value.apply === 'function') return value;
                }
            }
            return null;
        });
        if (editor) return editor;
    }
    return null;
}

function replaceSlateValue(editor, serialized) {
    const nodes = JSON.parse(String(serialized || '[]'));
    if (!Array.isArray(nodes)) throw new TypeError('Description preset must contain Slate JSON');
    const apply = () => {
        for (let index = editor.children.length - 1; index >= 0; index -= 1) editor.apply({ type: 'remove_node', path: [index], node: editor.children[index] });
        nodes.forEach((node, index) => editor.apply({ type: 'insert_node', path: [index], node }));
    };
    if (typeof editor.withoutNormalizing === 'function') editor.withoutNormalizing(apply);
    else apply();
}

function findTextCommit(surface, kind) {
    const selector = kind === 'title'
        ? 'input:not([type]), input[type="text"]'
        : '.descriptionEditor, [contenteditable="true"], [data-slate-editor="true"], textarea';
    for (const control of deepQueryAll(surface, selector)) {
        const commit = walkAncestorProps(control, (props) => {
            if (kind === 'title' && typeof props?.onChange === 'function' && typeof props?.value === 'string') return props.onChange;
            if (kind === 'description') return props?.onEditCallback || props?.onValueChange || (typeof props?.onChange === 'function' ? props.onChange : null);
            return null;
        });
        if (commit) return commit;
    }
    return null;
}

function tagKey(value) {
    return String(typeof value === 'string' ? value : value?.tag || '').trim().toLocaleLowerCase();
}

export class VGenUploadAdapter {
    constructor(surface) {
        this.surface = surface;
    }

    static modalSelector = MODAL_SELECTOR;

    isOpen() {
        return Boolean(this.surface?.isConnected && !this.surface.hidden && this.surface.getAttribute?.('aria-hidden') !== 'true');
    }

    findTagInput() {
        const candidates = [
            ...(this.surface.querySelectorAll(TAG_INPUT_SELECTOR) || []),
            ...(this.surface.querySelectorAll('input:not([type]), input[type="text"], input[type="search"]') || []),
        ];
        for (const input of new Set(candidates)) {
            if (tagBridgeFromInput(input)) return input;
        }
        return null;
    }

    // DOM anchors for the per-region preset strips (verified against the live
    // ShowcaseModal: title = input[placeholder="New Showcase"], search tags =
    // input[placeholder="Add tags..."], discovery = ShowcaseOptionsForm radios).
    findTitleInput() {
        for (const input of this.surface.querySelectorAll(TITLE_INPUT_SELECTOR)) return input;
        return null;
    }

    findDescriptionEditor() {
        // Showcase's mounted Slate slot is the field contract. Its ancestor
        // callbacks can arrive after the first native commit; writes already
        // resolve the live Slate editor and Redux bridge at invocation time.
        const native = deepQueryAll(this.surface, '.descriptionEditor [data-slate-editor="true"], .descriptionEditor[data-slate-editor="true"]')[0];
        if (native) return native;
        for (const editor of deepQueryAll(this.surface, DESCRIPTION_EDITOR_SELECTOR)) {
            if (walkAncestorProps(editor, (props) => props?.onEditCallback || props?.onValueChange || (typeof props?.onChange === 'function' ? props.onChange : null))) return editor;
        }
        return null;
    }

    findDiscoverySection() {
        return this.surface.querySelector(DISCOVERY_SECTION_SELECTOR) || null;
    }

    bridge() {
        const input = this.findTagInput();
        return input ? tagBridgeFromInput(input) : null;
    }

    store() { return findStore(this.bridge()); }

    read({ includeDiscovery = false, includeDiscoverySchema = false } = {}) {
        const bridge = this.bridge();
        const store = findStore(bridge);
        const body = showcaseBody(store);
        const discoveryValues=includeDiscovery?readDiscoveryValues(this.surface,body?.searchCategoryVariantKeys||[]):[...(body?.searchCategoryVariantKeys||[])];
        return {
            title: String(body?.title || ''),
            description: String(body?.description || ''),
            discoveryValues,
            discoverySchema: includeDiscoverySchema ? findDiscoverySchema(this.surface) : [],
            tags: [...(body?.tags || bridge?.tags || [])],
            tagLimit: bridge?.tagLimit || 20,
        };
    }

    async setTags(tags) {
        const bridge = this.bridge();
        if (!bridge) throw new Error('VGen Search Tags component is not ready');
        const unique = checkedTags(tags, bridge.tagLimit);
        await bridge.onChange(unique);
        return unique;
    }

    async applyText(kind, value) {
        const bridge = this.bridge();
        const store = findStore(bridge);
        if (kind === 'title') {
            const text = String(value ?? '');
            if (text.length > 250) throw new Error('limitTitle');
            const controlled = reactProps(this.findTitleInput())?.onChange;
            if(typeof controlled==='function') await controlled({target:{value:text},currentTarget:{value:text}});
            else if(store) store.dispatch({type:'SHOWCASE/UPDATE-TITLE',title:text});
            else {
                const commit=findTextCommit(this.surface,kind);
                if(!commit) throw Error('unavailable');
                await commit({target:{value:text},currentTarget:{value:text}});
            }
        }
        else {
            let serialized = String(value || '');
            if(serialized.length>100000)throw Error('limitDescription');
            try { const nodes=JSON.parse(serialized);if(!Array.isArray(nodes))throw Error();const safe=safeWorkDocument(nodes);serialized=JSON.stringify(safe.length?safe:[{type:'paragraph',children:[{text:''}]}]); }
            catch { serialized = JSON.stringify(serialized.split('\n').map(text => ({ type: 'paragraph', children: [{ text }] }))); }
            if(serialized.length>100000)throw Error('limitDescription');
            const editor = findSlateEditor(this.surface);
            if (editor) {
             replaceSlateValue(editor, serialized);
             // Slate's native onChange persists the normalized node tree. A bare
             // Slate instance without that callback still needs the Redux update.
             serialized=JSON.stringify(editor.children);
            }
            if (store) store.dispatch({ type: 'SHOWCASE/UPDATE-DESCRIPTION', description: serialized });
            else {
                const commit = findTextCommit(this.surface, kind);
                if (!commit) throw new Error('VGen Description field is not ready');
                await commit(serialized);
            }
        }
    }

    async applyDiscovery(preset) {
        let values = preset?.values || {};
        const schema=normalizeSchema(findDiscoverySchema(this.surface));
        if(schema.length){
            const supported=new Set(schema.flatMap(o=>o.variants.map(v=>o.optionID+'_'+v.variantID)));
            if(discoveryKeys(values).some(key=>!supported.has(key)))throw Error('invalidDiscovery');
            if(Array.isArray(values))values=discoveryFromKeys(values,schema);
        }
        const form = findDiscoveryBridge(this.surface);
        if (form) {
            if (Array.isArray(values)) throw new Error('发现标签需要 optionID 与 variantID，不能猜测选项归属');
            const keys = new Set([...Object.keys(form.values), ...schema.map(option => option.optionID), ...Object.keys(values)]);
            for (const optionId of keys) {
                const multiple = schema.find(option => option.optionID === optionId)?.allowMultipleSelections || Array.isArray(form.values[optionId]);
                const value = Object.hasOwn(values, optionId) ? values[optionId] : multiple ? [] : '';
                form.commit(optionId, structuredClone(value));
            }
            // React can defer a whole batch beyond one task. Read back from the
            // mounted form; never retry writes or use its initial Redux snapshot.
            const expected = discoveryKeys(values).sort();
            for (const delay of [0, 16, 32, 64, 128, 192]) {
                await new Promise(resolve => setTimeout(resolve, delay));
                const current = findDiscoveryBridge(this.surface);
                if (!current) throw Error('unavailable');
                const actual = discoveryKeys(readDiscoveryValues(this.surface, [], current)).sort();
                if (actual.length === expected.length && actual.every((v,i) => v === expected[i])) return;
            }
            throw Error('unavailable');
        }
        if (this.findDiscoverySection()) throw Error('unavailable');
        const bridge = this.bridge();
        const store = findStore(bridge);
        if (!store) throw new Error('VGen Discovery form is not ready');
        const keys = Array.isArray(values) ? values : Object.entries(values).flatMap(([optionID, value]) => (Array.isArray(value) ? value : [value]).filter(Boolean).map(variantID => `${optionID}_${variantID}`));
        store.dispatch({
            type: 'SHOWCASE/SET-SEARCH-CATEGORY-VARIANT-KEYS',
            payload: { searchCategoryVariantKeys: keys },
        });
    }

    collapseDiscovery() {
        const section=this.findDiscoverySection();
        if (!section) return;
        for (const group of section.querySelectorAll(DISCOVERY_GROUP_SELECTOR)) {
            if (initiallyCollapsedDisclosures.has(group)) continue;
            const control=group.querySelector(DISCOVERY_INPUT_SELECTOR);
            const disclosure=control&&expandableDisclosure(control,section);
            if (!disclosure) continue;
            initiallyCollapsedDisclosures.add(group);
            disclosure.collapse();
        }
    }

}
