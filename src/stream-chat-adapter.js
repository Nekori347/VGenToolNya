const CHAT_SESSION_SELECTOR = '.str-chat__channel';
const MESSAGE_SELECTOR = '.str-chat__message, .str-chat__message-simple';
const timestampSlots='.str-chat__message-simple-timestamp,.str-chat__message-timestamp,.str-chat__message-metadata time,[data-testid="message-timestamp"],[class*="ChatMessageTimestamp__Container"]';


function ownReactValue(element, prefix) {
    const key = Object.getOwnPropertyNames(element || {}).find((name) => name.startsWith(prefix));
    return key ? element[key] : null;
}

function reactValue(element, wanted) {
    let node = element;
    for (let nodeDepth = 0; node && nodeDepth < 8; nodeDepth += 1, node = node.parentElement) {
        let fiber = ownReactValue(node, '__reactFiber$') || ownReactValue(node, '__reactInternalInstance$');
        const direct = ownReactValue(node, '__reactProps$');
        if (direct?.[wanted] !== undefined) return direct[wanted];
        for (let depth = 0; fiber && depth < 45; depth += 1, fiber = fiber.return) {
            for (const candidate of fiber.alternate ? [fiber, fiber.alternate] : [fiber]) {
                const value = candidate.memoizedProps?.[wanted] ?? candidate.pendingProps?.[wanted];
                if (value !== undefined) return value;
            }
            const provided = fiber.memoizedProps?.value?.[wanted];
            if (provided !== undefined) return provided;
            for (let context = fiber.dependencies?.firstContext; context; context = context.next) {
                if (context.memoizedValue?.[wanted] !== undefined) return context.memoizedValue[wanted];
            }
        }
    }
    return null;
}

export function channelCid(channel) {
    return channel?.cid || (channel?.type && channel?.id ? `${channel.type}:${channel.id}` : null);
}

// Resolves the Stream Chat client from any .str-chat root (messages list /
// modal) without requiring an active channel. Used by global search to
// enumerate conversations.
export function streamClientFromDocument(documentObject) {
    for (const root of documentObject?.querySelectorAll?.('.str-chat, [class*="str-chat"]') || []) {
        const client = reactValue(root, 'client');
        if (client && typeof client.queryChannels === 'function') return client;
    }
    return null;
}

export function streamSelfId(client) {
    return String(client?.userID || client?.user?.id || '').trim();
}

function messageTime(message) {
    const value = message?.created_at || message?.createdAt;
    const time = value ? new Date(value).getTime() : NaN;
    return Number.isFinite(time) ? time : null;
}

export function messageFromElement(element, channel) {
    let message = reactValue(element, 'message');
    if (message?.id) return message;
    const id = element.getAttribute?.('data-message-id') || element.id;
    if (id) message = channel?.state?.messages?.find?.((item) => item.id === id);
    return message?.id ? message : null;
}

export {reactValue, MESSAGE_SELECTOR};

export class StreamChatAdapter {
    static overlaySelector = CHAT_SESSION_SELECTOR;

    constructor(surface, { documentObject = surface?.ownerDocument || globalThis.document, MutationObserverClass = globalThis.MutationObserver } = {}) {
        this.surface = surface;
        this.documentObject = documentObject;
        this.MutationObserverClass = MutationObserverClass;
    }

    findChannel() {
        const roots = [this.surface, ...(this.surface?.querySelectorAll?.('.str-chat__channel, .str-chat, [class*="channelContainer"]') || [])];
        for (const root of roots.slice(0, 60)) {
            const channel = reactValue(root, 'channel');
            if (channel && channelCid(channel)) return channel;
        }
        return null;
    }

    conversationId() {
        return channelCid(this.findChannel());
    }

    refresh({ settings, readGate, onManualRead } = {}) {
        const channel = this.findChannel();
        const cid = channelCid(channel);
        if (!channel || !cid) {
            this.surface.setAttribute('data-nya-channel-fallback','');
            return {cid:null,messages:0};
        }
        this.surface.removeAttribute('data-nya-channel-fallback');
        const rows = [...(this.surface.querySelectorAll?.(MESSAGE_SELECTOR) || [])].slice(-500).map(element=>[element,messageFromElement(element,channel)]);
        const latest = channel.state?.latestMessages || [];
        for (const [,message] of rows) readGate?.rememberMessage(cid, message);
        for (const message of latest.length ? latest : rows.map(([,message])=>message)) readGate?.observeLatest(cid, message);
        const account = streamSelfId(channel.getClient?.());
        let decorated = 0;
        for (const [element,message] of rows) {
            if (!message || message.type==='system' || message.type==='deleted') {element.dataset.nyaRowFallback='';continue}
            const state = readGate?.readStatus(channel, message) || { direction: 'unknown', status: 'unknown' };
            decorateChatMessage(element, message, settings, state, () => {
                const current = this.findChannel();
                if (element.isConnected && this.surface.contains(element) && current === channel && account &&
                    streamSelfId(current.getClient?.()) === account && messageFromElement(element, current)?.id === message.id)
                    onManualRead?.(cid, current);
            }, readGate?.confirmations.has(cid) ?? false, this.documentObject);
            decorated += 1;
        }
        return { cid, messages: decorated };
    }

    cleanup() {
        this.surface?.querySelectorAll('[data-nya-native-time],[data-nya-native-seen]').forEach(node=>{node.removeAttribute('data-nya-native-time');node.removeAttribute('data-nya-native-seen')});
        for (const selector of ['.vgen-nya-chat-meta', '.vgen-nya-read-marker']) {
            for (const node of this.surface?.querySelectorAll?.(selector) || []) node.remove();
        }
        for (const node of this.surface?.querySelectorAll?.('[data-vgen-nya-managed-read],[data-vgen-nya-managed-time],[data-vgen-nya-chat-signature],[data-vgen-nya-message-side]') || []) {
            delete node.dataset.vgenNyaManagedRead;
            delete node.dataset.vgenNyaManagedTime;
            delete node.dataset.vgenNyaChatSignature;
            delete node.dataset.vgenNyaMessageSide;
        }
        for (const node of this.surface?.querySelectorAll?.('[data-nya-native-seen]') || []) delete node.dataset.nyaNativeSeen;
    }
}

export function decorateChatMessage(element, message, settings, state, manualRead = () => {}, confirming = false, documentObject = element.ownerDocument) {
        const bubble = element.querySelector?.('.str-chat__message-bubble');
        if (!bubble) return;
        const group = bubble.closest?.('.str-chat__message-bubble-group') || bubble.parentElement || element;
        const signature = JSON.stringify([message.id,message.created_at,message.updated_at,message.user?.name,state.direction,state.status,settings,confirming]);
        const protectedUnread = settings.keepUnread && state.direction === 'incoming' && state.status === 'unread';
        const decoration = settings.showReadBadge && state.status === 'read';
        let marker = element.querySelector('.vgen-nya-read-marker');
        const hasMeta = group.querySelector(':scope > .vgen-nya-chat-meta');
        for(const native of element.querySelectorAll('.str-chat__message-status')){
            native.toggleAttribute('data-nya-native-seen',settings.showSeen&&/^\[?seen\]?$/i.test(native.textContent.trim()));
        }
        const shell=element.closest('[class*="ChatMessage__Container"]')||element;
        for(const timestamp of shell.querySelectorAll(timestampSlots)){
            if(timestamp.closest('.vgen-nya-chat-meta'))continue;
            if(timestamp.closest(MESSAGE_SELECTOR)&&!element.contains(timestamp))continue;
            timestamp.toggleAttribute('data-nya-native-time',settings.showTimestamps&&messageTime(message)!==null);
        }
        const bindRead = () => {
            marker.onclick = event => {
                event.preventDefault();
                event.stopPropagation();
                if (event.isTrusted && !marker.disabled && marker.parentElement === element.querySelector('.str-chat__message-bubble')) manualRead();
            };
        };
        if (element.dataset.vgenNyaChatSignature === signature &&
            (!protectedUnread&&!decoration||marker?.parentElement===bubble) &&
            (!(settings.showSeen||settings.showTimestamps)||hasMeta)) {
            // An unchanged painted row can now belong to a replacement channel.
            if (marker) bindRead();
            return;
        }
        element.dataset.vgenNyaChatSignature = signature;
        group.dataset.vgenNyaMessageSide = state.direction;
        if (protectedUnread || decoration) {
            if (!marker) {
                marker = documentObject.createElement('button');
                marker.type = 'button';
                marker.className = 'vgen-nya-read-marker notranslate';
                marker.translate = false;
                marker.addEventListener('pointerdown', event => event.stopPropagation());
            }
            if(marker.parentElement!==bubble)bubble.append(marker);
            marker.dataset.direction = state.direction;
            marker.dataset.status = protectedUnread ? (confirming ? 'pending' : 'unread') : 'read';
            marker.disabled = !protectedUnread || confirming;
            marker.textContent = protectedUnread ? '●' : '✓';
            const labels = settings.labels || {};
            marker.title = protectedUnread
                ? (confirming ? labels.confirming || '正在等待已读确认' : settings.readFailed ? labels.readFailed || '标记已读失败，点击重试' : labels.unread || '未读 · 点击标记为已读')
                : (state.direction === 'incoming' ? labels.readByMe || '我已读' : labels.readByOther || '对方已读');
            marker.setAttribute('aria-label', marker.title);
            marker.setAttribute('aria-busy', String(protectedUnread && confirming));
            bindRead();
        } else marker?.remove();
        element.toggleAttribute('data-vgen-nya-managed-read',settings.showSeen);
        element.toggleAttribute('data-vgen-nya-managed-time',settings.showTimestamps&&messageTime(message)!==null);
        let meta = group.querySelector?.(':scope > .vgen-nya-chat-meta');
        if (!settings.showSeen && !settings.showTimestamps) {meta?.remove();return}
        if (!meta) {
            meta = documentObject.createElement('div');
            meta.className = 'vgen-nya-chat-meta notranslate';
            meta.dataset.vgenNyaUi = 'chat-meta';
            meta.translate = false;
            const seen = documentObject.createElement('span');
            seen.className = 'vgen-nya-chat-seen';
            const time = documentObject.createElement('time');
            time.className = 'vgen-nya-chat-time';
            const identity=documentObject.createElement('div');
            identity.className='nya-message-identity';
            identity.append(time,seen);
            meta.append(identity);
            group.append(meta);
        }
        const seen = meta.querySelector('.vgen-nya-chat-seen');
        if (seen) seen.textContent = settings.showSeen && state.status === 'read' ? settings.labels.seen : '';
        const time = meta.querySelector('time');
        const rawTime = messageTime(message);
        if (time) {
            const date=rawTime===null?null:new Date(rawTime),formats=settings.dateFormats;
            const format=(key,fallback)=>{try{return new Intl.DateTimeFormat(formats?.locale,formats?.[key]||fallback).format(date)}catch{return new Intl.DateTimeFormat(formats?.locale,fallback).format(date)}};
            time.textContent = settings.showTimestamps && date ? format('time',{hour:'2-digit',minute:'2-digit'}) : '';
            if (rawTime!==null) {
                time.setAttribute('datetime', new Date(rawTime).toISOString());
                time.title = format('dateTime',{dateStyle:'medium',timeStyle:'short'});
            } else {
                time.removeAttribute('datetime');
                time.removeAttribute('title');
            }
        }
    }
